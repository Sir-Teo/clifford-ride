import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {academyFront,schoolPlant} from '../academy-front.js';

W.setData(data);
W.prepRoads();
const walls=[],concrete=new W.Buf(),other=new W.Buf(),noop=()=>{};
const cars=academyFront({...W,box:noop,put:noop,beam:noop,at:noop,cyl:noop,ball:noop,
  V:(...v)=>new Vector3(...v),sign:noop,fence:noop,solid:(...p)=>walls.push(p),
  buf:m=>m==='lane'?concrete:other}).filter(c=>c.z>-393&&c.z< -325);
const run=cars.filter(c=>c.z>-381&&c.z< -356),gap=-365.685;

test('five cars face the school with the light van beyond the gap',()=>{
  assert.equal(cars.length,12);
  assert.deepEqual(run.map(c=>c.parkModel),[0,1,0,0,0,0,3,1]);
  assert.ok(run.every(c=>Math.sin(c.s)>.999));
  assert.ok(run[1].c.every(v=>v>.9)&&run[5].c.every(v=>v<.04));
  for(let i=1;i<run.length;i++)
    assert.ok(Math.abs(run[i].z-run[i-1].z-(i===5?4.21:2.86))<.001);
  const trees=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>
    !schoolPlant(t)&&t.k===0&&t.x>246.57&&t.x<251.64&&t.z>-393&&t.z< -325);
  assert.equal(trees.length,10);
  for(const t of trees)assert.ok(t.z< -381||t.z> -356);
});

test('the break in the hedge aligns with the concrete between the two grass-block runs',()=>{
  let join=0;
  for(let i=0;i<concrete.nv;i++){
    const [x,y,z]=concrete.P.subarray(3*i,3*i+3);
    if(x<251.63||x>251.65||Math.abs(z-gap)>.68)continue;
    assert.ok(Math.abs(y-W.ground(x,z)-.143)<.001);
    join++;
  }
  assert.equal(join,2);
  const clear=(x,z)=>{
    for(const [u,v,w,d] of walls)
      assert.ok(Math.abs(x-u)>.36+w/2||Math.abs(z-v)>.36+d/2);
    for(const car of cars)
      assert.ok(Math.abs(x-car.x)>2.92||Math.abs(z-car.z)>1.46);
  };
  for(let x=245.96;x<=252.38;x+=.05)clear(x,gap);
  for(let z=-381;z<=-356;z+=.05){clear(245.96,z);clear(252.38,z)}
});
