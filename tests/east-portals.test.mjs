import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {portalParking,eastPortalBlocked,eastPortals} from '../east-portals.js';
import {twentiethGate} from '../east-twentieth-gate.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const boxes=[],walls=[],batch=new W.Buf(),trunks=[];
const site={...W,box:(...a)=>boxes.push(a),cyl:(...a)=>trunks.push(a),
  solid:(...a)=>walls.push(a),buf:()=>batch};
eastPortals(site);

test('the two gateways and wing walls remain off all travel lanes',()=>{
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

test('a stale plan is ignored and the Funing shop is no longer duplicated by the gateways',()=>{
  const fail=()=>assert.fail('stale road');
  eastPortals({...site,roads:[],box:fail,solid:fail});
  assert(!eastPortalBlocked({x:1149.2,z:64.7,k:4}));
  assert(!eastPortalBlocked({x:1140.2,z:76.1,k:3}));
  assert(!eastPortalBlocked({x:1149.2,z:64.7,k:0}));
  assert(eastPortalBlocked({x:851.4,z:105.9,k:0}));
  assert(!eastPortalBlocked({x:1162.9,z:44.8,k:0}));
  assert.equal(trunks.length,0);
  assert(!boxes.some(([,x])=>x>1134&&x<1166));
  assert.equal(batch.nv,8);
  assert(Array.from(batch.P.subarray(0,3*batch.nv)).every(Number.isFinite));
  assert(boxes.filter(([,x])=>x<1200).length<400);
});

test('the open leaves at 第二十街 sit outside the full carriageway, after the rubber strip',()=>{
  const gate=boxes.filter(([,x])=>x>1300);
  const road=W.roads[707],z=road.p.at(-1)[1];
  assert(gate.length>0&&gate.length<125);
  const fail=()=>assert.fail('changed site');
  twentiethGate({...site,roads:W.roads.with(707,{...road,w:7}),box:fail,solid:fail});
  for(const [,x,,Z,w,,d] of gate){
    assert(Math.abs(Z-z)-d/2>road.w/2+.09);
    assert(x-w/2>1301.95);
  }
  const leaves=walls.filter(([x,,w])=>x>1300&&w>2.9);
  assert.equal(leaves.length,2);
  for(const [x,Z,w] of leaves){
    const parts=gate.filter(([,,,k])=>Math.abs(k-Z)<.07);
    const base=parts.find(([,X,,,width])=>X===x&&width===w);
    for(const end of [x-w/2,x+w/2])assert(base[2]>W.ground(end,Z)+.2);
    // Each corner of a brass diamond joins two bars. Mirroring one
    // slope would instead leave an X with four disconnected ends.
    const ends=new Map();
    for(const [,X,y,,width,h,,colour,,,a] of parts)if(colour==='#ca9c4e'){
      for(const side of [-1,1]){
        const run=side*(width-.012)/2;
        const key=[X+run*Math.cos(a),y+h/2+run*Math.sin(a)].map(k=>k.toFixed(4)).join();
        ends.set(key,(ends.get(key)??0)+1);
      }
    }
    assert.deepEqual([...ends.values()],Array(8).fill(2));
  }
});

test('gate parking continues the row south of Twentieth in fleet order',()=>{
  const moved=[],ring=W.pts(W.D.estate[0]);
  for(const [x,z,k] of data.items){
    const t={x:x/10,z:z/10,k};
    portalParking(t);
    if(t.x===x/10&&t.z===z/10)continue;
    assert.equal(t.k,4);
    assert.equal(t.x,855.1);
    assert(W.inside(ring,t.x,t.z));
    moved.push(t.z);
  }
  assert.deepEqual(moved,[155.4,149.2,143]);
});
