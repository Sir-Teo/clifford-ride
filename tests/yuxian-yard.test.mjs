import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {funingItems,funingLift} from '../funing-verge.js';
import {yardCourts,yardSurface,yuxianYard,yuxianDrive} from '../yuxian-yard.js';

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

test('only the three canopy roofs are open at ground level',()=>{
  const {buildings,canopies}=W.D.yuxian;
  assert.equal(canopies.size,3);
  assert.deepEqual(buildings.filter(b=>canopies.has(b)),buildings.slice(-3));
  for(const [x,z] of [[1088,271],[1116,261],[1150,267]])
    assert.equal([...canopies].filter(b=>W.inside(W.pts(b[4]),x,z)).length,1);
});

test('rear drive follows paving to the gate without crossing courts or the bank',()=>{
  const route=[[1028,341],[1074,341],[1088,325],[1088,261],[1139,261],
    [1145,265.8],[1148,266.8],[1163,266.8]];
  for(let i=1;i<route.length;i++)for(let j=0;j<=100;j++){
    const [x,z]=route[i-1].map((a,k)=>a+(route[i][k]-a)*j/100);
    assert.ok(yuxianDrive(x,z)&&funingLift(x,z)>0,[x,z].join());
  }
  for(const [x,z] of [[1056,345],[1081,339],[1102,277],[1085,245],[1145,291],[1116,316]])
    assert.equal(yuxianDrive(x,z),false);
  for(const [x,z,X,Z] of yardCourts)
    for(const u of [x,(x+X)/2,X])for(const v of [z,(z+Z)/2,Z])assert.equal(yuxianDrive(u,v),false);
});
