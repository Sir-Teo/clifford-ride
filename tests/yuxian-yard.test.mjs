import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {funingItems,funingLift} from '../funing-verge.js';
import {yardCourts,yardSurface,yuxianYard} from '../yuxian-yard.js';

W.setData(data);W.prepRoads();

test('three smaller courts fit inside the clipped east apron',()=>{
  assert.equal(yardCourts.length,3);
  for(const [x,z,X,Z] of yardCourts){
    assert.ok(x>1113&&z>266.22&&X<1145&&X+Z<1431);
    for(const u of [x,X])for(const v of [z,Z]){
      assert.ok(yardSurface(u,v));
      assert.ok(funingLift(u,v)>0);
    }
  }
  assert.ok(!yardSurface(1140,300));
  assert.ok(!yardSurface(1119,320));
});

test('walk from the gallery to the service bays, keeping the return clear',()=>{
  let count=0;
  const cars=yuxianYard({buf:()=>({quad:(...p)=>{
    count++;assert.ok(p.flat(2).every(Number.isFinite));
  }}),lin:W.lin,ground:W.ground});
  assert.ok(count<=40);
  assert.equal(cars.length,8);
  const path=[[1087.6,275],[1087.6,325],[1074,340.7],[1028,340.7]];
  for(let i=1;i<path.length;i++)for(let j=0;j<=100;j++){
    const [x,z]=path[i-1].map((a,k)=>a+(path[i][k]-a)*j/100);
    assert.ok(funingLift(x,z)>0);
    for(const c of cars)assert.ok(Math.hypot(x-c.x,z-c.z)>3.5);
  }
  for(const {x,z} of cars)assert.ok(yardSurface(x,z)&&Math.abs(W.ground(x,z)-36.16)<.001);
});

test('preserve parked vehicles at the bend outside both travel lines',()=>{
  const items=funingItems().filter(t=>t.k===4||t.k===5);
  assert.equal(items.length,13);
  for(const {x,z} of items)if(x<1180){
    const road=W.roads[705];
    for(let i=0;i<road.len;i+=.5){
      const [u,v]=W.at(road,i);
      assert.ok(Math.hypot(u-x,v-z)>3.8);
    }
  }
});
