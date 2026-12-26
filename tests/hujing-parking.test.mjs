import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex} from '../navigation.js';
import {hujingRoads,hujingSites} from '../hujing-site.js';
import {hujingCars,hujingTrees,hujingBays,hujingBlocked} from '../hujing-parking.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads),near=(x,z)=>nearRoad(x,z,r=>r.c<=8);
const cars=hujingCars(),trees=hujingTrees();
const unpack=([x,z,s])=>({x:x/10,z:z/10,s:s/100,k:4});
const bays=hujingBays().map(unpack);
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const local=(s,x,z)=>[x-s.x,(z-s.z-(x-s.x)*s.slope)*s.side];
const corners=({x,z,s},l=2.6,w=1.2)=>{
  const a=Math.sin(s),b=Math.cos(s);
  return [-l,l].flatMap(t=>[-w,w].map(r=>[x+t*a+r*b,z+t*b-r*a]));
};

test('remove the original obstructions without touching the villas, roundabout or avenue median',()=>{
  for(const t of [...props.filter(t=>t.k===4),...data.bays.map(unpack)]){
    const id=near(t.x,t.z)?.r.i;
    const old=(hujingRoads.includes(id)&&t.x> -120)||(id===622&&t.z>99&&t.z<849);
    assert.equal(hujingBlocked(t),old,JSON.stringify(t));
  }
  for(const x of [-134,130])for(const k of [0,1,2,3])assert.ok(!hujingBlocked({x,z:580,k}));
  assert.ok(!hujingBlocked({x:-99,z:117,k:0}));
});

test('unmarked cars hug one side and leave every gate, end path and 4.2 m of lane unobstructed',()=>{
  const faces=hujingSites.filter(s=>s.side<0),used=new Set();
  assert.ok(cars.length>200);
  for(const t of cars){
    assert.ok(t.k===4&&Number.isInteger(t.parkModel)&&t.parkModel>=0&&t.parkModel<8);
    const hit=near(t.x,t.z);
    if(hit.r.i===17)continue;
    used.add(hit.r.i);
    const site=faces.find(s=>s.road===hit.r.i&&Math.abs(t.x-s.x)<s.width/2);
    assert.ok(site);
    for(const [x,z] of corners(t)){
      const [u,v]=local(site,x,z);
      assert.ok(Math.abs(u)>1.6&&Math.abs(u)<site.width/2-.15);
      assert.ok(v>9.7&&v<site.kerb(u)+1.3);
      const {r,d}=near(x,z);
      assert.equal(r.i,site.road);
      assert.ok(d+r.w/2>4.2);
    }
  }
  assert.equal(used.size,22);
});

test('west bays fit the curb between intersections, clearing lamps and leaving a central service gap',()=>{
  assert.equal(bays.length,68);
  const parked=cars.filter(t=>near(t.x,t.z).r.i===17);
  assert.ok(parked.length>35&&parked.length<bays.length);
  for(const t of parked)assert.equal(bays.filter(b=>gap(t,b)<.001).length,1);
  const lamps=props.filter(t=>t.k===3&&!hujingBlocked(t));
  for(const [i,b] of bays.entries()){
    const {r,tx,tz}=near(b.x,b.z);
    assert.equal(r.i,17);
    assert.ok(Math.abs(tx*Math.sin(b.s)+tz*Math.cos(b.s))<1e-6);
    assert.ok(bays.slice(i+1).every(t=>gap(b,t)>3.49));
    for(const lamp of lamps){
      const x=lamp.x-b.x,z=lamp.z-b.z,sn=Math.sin(b.s),cs=Math.cos(b.s);
      assert.ok(Math.abs(x*sn+z*cs)>3.3||Math.abs(x*cs-z*sn)>2.15);
    }
    for(const [x,z] of corners(b,2.9,1.75)){
      const {r,d}=near(x,z);
      assert.ok(d-r.w/2>-.02);
    }
    const row=hujingSites.find(s=>s.first&&s.x< -88&&s.side===1&&Math.abs(s.z-1.75-b.z)<10);
    assert.ok(row&&Math.abs(row.z-1.75-b.z)>3.6);
  }
});

test('shade trees and low hedges clear roads, car boxes and entrance paths',()=>{
  assert.ok(trees.filter(t=>t.k===0).length>500);
  for(const t of trees){
    const {r,d}=near(t.x,t.z);
    assert.ok(d>r.w/2+.6);
    for(const s of hujingSites){
      if(Math.abs(t.x-s.x)>s.width/2||Math.abs(t.z-s.z)>16)continue;
      const [u,v]=local(s,t.x,t.z);
      if(v<0)continue;
      assert.ok(v>10&&Math.abs(u)>2.15);
    }
  }
  const solids=[...trees,...props.filter(t=>t.k<4&&!hujingBlocked(t)&&Math.abs(t.x)<126&&t.z>90&&t.z<860)];
  for(const [i,c] of cars.entries()){
    const sn=Math.sin(c.s),cs=Math.cos(c.s);
    for(const t of solids){
      const x=t.x-c.x,z=t.z-c.z;
      if(Math.abs(x)>5||Math.abs(z)>5)continue;
      const clearance=Math.max(Math.abs(x*sn+z*cs)-2.6,Math.abs(x*cs-z*sn)-1.2);
      assert.ok(clearance>(t.k===2?t.s*.85:.45));
    }
    for(const other of cars.slice(i+1))assert.ok(gap(other,c)>(c.x< -110?3.49:5.73));
  }
});

test('eastern end trees leave the full sidewalk clear and crowns outside the upper windows',()=>{
  const spine=W.roads[622],edge=roadIndex([spine]);
  assert.ok(spine.s);
  const ends=hujingSites.filter(s=>s.last&&s.x+s.width/2>106);
  assert.equal(ends.length,44);
  for(const s of ends){
    const a=s.width/2;
    const matches=trees.filter(t=>{
      const [u,v]=local(s,t.x,t.z);
      return t.k===0&&u>a&&v>0&&v<s.kerb(u);
    });
    assert.equal(matches.length,1,'end tree at strip '+s.n);
    const t=matches[0],[u,v]=local(s,t.x,t.z);
    // Include the half-metre trunk collision envelope on the walk.
    assert.ok(edge.nearRoad(t.x,t.z).d>spine.w/2+2.1+.5);
    assert.ok(Math.hypot(u-a,Math.max(v-9.55,0))>.6);
    // Bound every rotation of the near and mid detail tree meshes.
    const crown=6.4*t.s;
    assert.ok(Math.hypot(u-.88*a,v-7.43)>crown,'bedroom bay');
    assert.ok(Math.hypot(u-.92*a-.565,v-6.685)>crown,'AC shelf');
    assert.ok(Math.hypot(u-.62*a,v-8.22)>crown,'balcony');
  }
});
