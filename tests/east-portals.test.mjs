import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {eastPortalBlocked,eastPortals} from '../east-portals.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const boxes=[],walls=[],batch=new W.Buf(),trunks=[];
const site={...W,box:(...a)=>boxes.push(a),cyl:(...a)=>trunks.push(a),
  solid:(...a)=>walls.push(a),buf:()=>batch};
eastPortals(site);

test('the new corner plinth and wing walls remain off all travel lanes',()=>{
  assert(walls.length>=12);
  for(const [x,z,w,d] of walls)for(const s of [-1,1])for(const t of [-1,1]){
    const a=x+s*w/2,b=z+t*d/2;
    assert(nearRoad(a,b,r=>r.c<=8).e>.09,'corner '+[a,b]);
    assert(!data.buildings.some(h=>W.inside(W.pts(h[4]),a,b)));
  }
  const crossing=boxes.filter(([,x,,z,w])=>x<900&&Math.abs(x-858.14)-w/2<4.25);
  assert(crossing.length>3);
  for(const [,,y,z,,,d] of crossing)
    assert(y-W.ground(858.14,z+d/2)>4,'soffit over uphill traffic');
});

test('a stale plan is ignored and the palm verge has no trees through its roof',()=>{
  const fail=()=>assert.fail('stale road');
  eastPortals({...site,roads:[],box:fail,solid:fail});
  assert(!eastPortalBlocked({x:1149.2,z:64.7,k:4}));
  assert(!eastPortalBlocked({x:1140.2,z:76.1,k:3}));
  assert(eastPortalBlocked({x:1149.2,z:64.7,k:0}));
  assert(eastPortalBlocked({x:851.4,z:105.9,k:0}));
  assert(!eastPortalBlocked({x:1162.9,z:44.8,k:0}));
  assert.equal(trunks.filter(([,,,,,h])=>h>1).length,5);
  assert(batch.nv>2000&&batch.nv<3500);
  assert(Array.from(batch.P.subarray(0,3*batch.nv)).every(Number.isFinite));
  assert(boxes.length<400);
});
