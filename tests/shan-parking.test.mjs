import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {shanCars,shanBays,shanReplaced} from '../shan-parking.js';
import {shanSites,shanWalks} from '../shan-site.js';
import {shanBlocked,shanGardens} from '../shan-gardens.js';
import {yuePoint} from '../yue-site.js';

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const road=(x,z)=>nearRoad(x,z,r=>r.c<=8);
const spring=new Set([W.roads[13],W.roads[22]]);
const car=([x,z,s])=>({x:x/10,z:z/10,k:4,s:s/100});
const bays=shanBays().map(car),cars=shanCars();

test('only the two old Spring Garden parking rows are replaced',()=>{
  const original=data.items.filter(t=>t[2]===4).map(([x,z,,s])=>car([x,z,s]));
  for(const t of [...original,...data.bays.map(car)])
    assert.equal(shanReplaced(t),spring.has(road(t.x,t.z)?.r),JSON.stringify(t));
  assert.ok(cars.length>=60&&cars.length<bays.length);
  for(const t of cars){
    const slot=bays.filter(b=>Math.hypot(b.x-t.x,b.z-t.z)<.01);
    assert.equal(slot.length,1);
    assert.ok(Math.abs(Math.sin(slot[0].s-t.s))<1e-6);
    assert.ok(t.k===4&&Number.isInteger(t.parkModel)&&t.parkModel>=0&&t.parkModel<8);
  }
  assert.ok(cars.some(t=>t.x< -1191.5&&t.z>230&&t.z<350));
  for(const side of [-1,1])assert.ok(cars.some(t=>t.x> -1178&&side*(t.z-381.9)>5&&t.z>370));
});

test('perpendicular bays keep the whole drive, entrances and side walks open',()=>{
  for(const [i,t] of bays.entries()){
    const {x,z,s}=t,{r,tx,tz}=road(x,z);
    assert.ok(spring.has(r));
    assert.ok(Math.abs(tx*Math.sin(s)+tz*Math.cos(s))<1e-6);
    // shanBlocked also checks the pool, western court, ancillary roofs,
    // entrance strips and apartment walls using a 3.4 m vehicle radius.
    assert.ok(!shanBlocked(t,shanSites),'obstructed bay '+i);
    for(const u of bays.slice(i+1))assert.ok(Math.hypot(x-u.x,z-u.z)>3.49);
    for(const w of shanWalks)assert.ok(seg(x,z,...w.p)[0]>w.width/2+3.4);
    for(const a of shanSites){
      const A=yuePoint(a,0,a.sill*a.entry),B=yuePoint(a,0,a.reach*a.entry);
      assert.ok(seg(x,z,A,B)[0]>1.48+3.4);
    }
    // The padded bike collision envelope also bounds the vehicle mirrors.
    for(const l of [-2.6,2.6])for(const w of [-1.2,1.2]){
      const X=x+l*Math.sin(s)+w*Math.cos(s),Z=z+l*Math.cos(s)-w*Math.sin(s);
      assert.ok(road(X,Z).e>.25,'corner on road at bay '+i);
    }
  }
  assert.ok(!shanGardens(shanSites,W.roads,W.D.items).some(shanReplaced));
});
