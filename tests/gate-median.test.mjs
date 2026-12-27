import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {lensPosition} from '../street-lighting.js';
import {gateTrees} from '../gate-approach.js';
import {southIsland,gateFlowers,bannerPostX,clearMedianLamps} from '../gate-median.js';

const data=JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url)));
W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const cars=items.filter(p=>p.k===4&&p.x>-160&&p.x<-125&&p.z>=-510&&p.z<40);

function parked(x,z,radius=0){
  return cars.some(p=>{
    const dx=x-p.x,dz=z-p.z,c=Math.cos(p.s),s=Math.sin(p.s);
    return Math.abs(dx*s+dz*c)<2.6+radius && Math.abs(dx*c-dz*s)<1.2+radius;
  });
}

test('gate median flowers and banner posts clear the angled parking rows',()=>{
  let conflicts=0,flowers=0;
  for(let z=-500;z<=34;z+=45){
    if(parked(-139,z))conflicts++;
    assert(!parked(bannerPostX(z),z,.15));
    assert(nearRoad(bannerPostX(z),z,r=>r.c<=7).e>.8);
  }
  assert.equal(conflicts,9);
  gateFlowers((x,z)=>{
    assert(!parked(x,z,.55),[x,z].join(','));
    assert(nearRoad(x,z,r=>r.c<=7).e>.55);
    flowers++;
  });
  assert.equal(flowers,164);
});

test('the median lamp bases clear the stalls while their lenses stay over asphalt',()=>{
  const lamps=items.filter(p=>p.k===3);
  const before=lamps.map(p=>({...p}));
  clearMedianLamps(items);
  let moved=0;
  lamps.forEach((p,i)=>{
    if(before[i].z===p.z)return;
    moved++;
    assert.equal(p.x,before[i].x);
    assert.equal(p.s,before[i].s);
    assert(Math.abs(p.z-before[i].z)<=1.5);
    assert(parked(before[i].x,before[i].z,.05));
    assert(!parked(p.x,p.z,.05));
    assert(nearRoad(p.x,p.z,r=>r.c<=7).e>.25);
    const {x,z}=lensPosition(p);
    assert(nearRoad(x,z,r=>r.c<=7).e<0);
  });
  assert.equal(moved,11);
});

test('the south gate planting sits inside a separate raised bed clear of both lanes',()=>{
  const walls=[];
  southIsland({ground:W.ground,buf:()=>new W.Buf(),lin:W.lin,walls});
  const ring=walls.map(([x,z])=>[x,z]);
  assert.ok(ring.every(([x,z])=>W.roadGap(x,z)>.4&&!parked(x,z,.5)));
  const palms=gateTrees().filter(t=>t.k===1);
  assert.equal(palms.length,2);
  for(const {x,z} of palms)assert.ok(W.inside(ring,x,z));
  gateFlowers((x,z,outer,lift)=>{
    if(W.inside(ring,x,z))assert.ok(lift>.68&&lift<.86);
    else assert.equal(lift,0);
  });
});
