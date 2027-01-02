import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {fitEqu} from '../equ-site.js';
import {equPaths} from '../equ-paths.js';
import {equCars,equBlocked} from '../equ-parking.js';

W.setData(data);
W.prepRoads();
const sites=fitEqu(W.ground),paths=equPaths(sites,W.ground,W.roads);
const cars=equCars(sites,W.ground,W.roads,paths),{nearRoad,roadH}=roadIndex(W.roads);
const props=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const bays=data.bays.map(([x,z,s])=>({x:x/10,z:z/10,k:4,s:s/100}));
const retained=props.filter(t=>!equBlocked(t)&&t.x>115&&t.x<558&&t.z>82&&t.z<372);

test('E区 old verge and apron filter preserves lamps, avenues and adjoining districts',()=>{
  assert.deepEqual(props.filter(t=>t.k===4&&equBlocked(t)),[
    ...props.slice(25,35),...props.slice(1923,1929),...props.slice(2248,2364),
    ...props.slice(5264,5282),...props.slice(53003,53023)]);
  assert.deepEqual(bays.filter(equBlocked),[
    ...bays.slice(2,10),...bays.slice(1504,1510),...bays.slice(1539,1548)]);
  assert.ok(!props.some(t=>t.k===3&&equBlocked(t)));
  for(const t of retained.filter(t=>t.k<3)){
    assert.ok(paths.clear(t.x,t.z,.25));
    assert.ok(!sites.some(s=>W.inside(s.p,t.x,t.z)));
  }
});

test('E区 parking pockets preserve the observed verge, spacing and general directions',()=>{
  assert.deepEqual(equCars(sites,W.ground,W.roads),cars);
  const road=id=>cars.filter(t=>nearRoad(t.x,t.z).r.i===id);
  assert.ok(road(681).length>=3&&road(681).every(t=>t.x<397&&Math.abs(Math.sin(t.s))>.98));
  assert.ok(road(4).filter(t=>t.x>250&&t.z>96&&Math.abs(Math.cos(t.s))>.98).length>5);
  // The street views show a retaining wall, not a lawn with cars, along the lake road.
  assert.equal(cars.filter(t=>t.z>335&&t.x>247&&t.x<545).length,0);
  assert.ok(road(651).length>=4&&road(651).every(t=>t.z<309&&Math.sin(2*t.s)<-.7));
  assert.ok(road(675).length>8&&road(675).every(t=>t.z>260&&Math.sin(2*t.s)>0));
  assert.ok(road(679).length>6&&road(679).every(t=>t.z>218&&Math.sin(2*t.s)<0));
});

test('E区 padded parking envelopes clear footways, paths, buildings, cars and retained props',()=>{
  for(const [i,t] of cars.entries()){
    const {x,z,s}=t,c=Math.cos(s),sn=Math.sin(s);
    assert.ok(t.k===4&&Number.isInteger(t.parkModel)&&t.parkModel>=0&&t.parkModel<=7);
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const a of [-1,0,1])for(const b of [-1,0,1]){
      const X=x+1.2*c*a+2.6*sn*b,Z=z-1.2*sn*a+2.6*c*b;
      const {r,d}=nearRoad(X,Z);
      assert.ok(d>=r.w/2+(r.s?2.1:0));
      assert.ok(paths.clear(X,Z,.32));
      assert.ok(!sites.some(s=>W.inside(s.p,X,Z)||s.balconies?.some(p=>W.inside(p,X,Z))));
    }
    for(const p of retained){
      const dx=p.x-x,dz=p.z-z,m=p.k===4?2.6:.45;
      assert.ok(Math.abs(dx*c-dz*sn)>=1.2+m||Math.abs(dx*sn+dz*c)>=2.6+m);
    }
    for(const p of cars.slice(0,i)){
      const dx=p.x-x,dz=p.z-z;
      if(Math.hypot(dx,dz)>6)continue;
      // Consecutive vehicles in these pockets share an axis up to reversal.
      assert.ok(Math.abs(Math.sin(t.s-p.s))<.01);
      assert.ok(Math.abs(dx*c-dz*sn)>2.4||Math.abs(dx*sn+dz*c)>5.2);
    }
  }
});
