import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {segmentDistance} from '../navigation.js';
import {ridgeGarden,gardenClear,gardenLift} from '../ridge-garden.js';
import {gardenGrade} from '../ridge-garden-plan.js';

W.setData(data);
W.prepRoads();
const walls=[],batches={},water=[];
ridgeGarden({...W,walls,buf:m=>batches[m]??=new W.Buf(),
  ball(){},cyl(){},water:(...v)=>water.push(v)});
test('the level strand is local to the sheltered west pond',()=>{
  const H=new Float32Array(data.terrain.h.length),{step,nx}=data.terrain;
  gardenGrade({H,step,nx},data.box);
  let count=0;
  H.forEach((h,i)=>{
    if(!h)return;
    const x=data.box[0]+step*(i%nx),z=data.box[2]+step*Math.floor(i/nx);
    assert.ok(x>=650&&x<=686&&z>=200&&z<=236);
    assert.ok(W.roadGap(x,z)>20);
    count++;
  });
  assert.equal(count,16);
  assert.equal(water.length,1);
  const [[g,x,y,z]]=water,p=g.attributes.position;
  const rim=walls.slice(0,p.count);
  for(let i=0;i<p.count;i++){
    const [a,b,u,v]=rim[i];
    assert.deepEqual([u,v],rim[(i+1)%rim.length].slice(0,2));
    assert.ok(gardenClear(a,b));
    assert.ok(rim.some(([X,Z])=>Math.hypot(p.getX(i)+x-X,p.getZ(i)+z-Z)<.001));
    assert.ok(Math.abs(p.getY(i)+y-W.ground(a,b)-.103)<.001);
  }
  assert.ok(W.inside(rim,665,222));
  assert.ok(!W.inside(rim,675,224));
  assert.equal(gardenLift(665,222),0);
});

test('the formal circuit returns to the wings with a clear walk past both roundels',()=>{
  const route=[[735,245],[735,235],[736.65,233.4],[736.85,232],[736.65,230.6],
    [735,229.25],[735,221.2],[748.3,221.2],[748.3,210.9],[721.7,210.9],
    [721.7,232],[732.8,232],[735,234.8],[735,245]];
  for(let i=1;i<route.length;i++)for(let j=0;j<100;j++){
    const [x,z]=route[i].map((v,k)=>v+(route[i-1][k]-v)*j/100);
    assert.ok(gardenLift(x,z)>.12,x+', '+z);
    assert.ok(z===245||gardenClear(x,z));
    for(const [a,b,u,v] of walls)
      assert.ok(segmentDistance(x,z,[a,b],[u,v])>.43);
  }
  assert.equal(gardenLift(720,245),0);
  assert.ok(Object.values(batches).reduce((n,b)=>n+b.ni/3,0)<2600);
});
