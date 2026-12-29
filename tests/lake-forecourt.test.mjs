import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakePaving,lakeFloor} from '../lake-walk.js';
import {fanPlants,southFan,lakeForecourt} from '../lake-forecourt.js';

W.setData(data);
W.prepRoads();

test('the ring road forecourt keeps the turning space and tree gap clear',()=>{
  const items=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  fanPlants(items);
  for(const {x,z,k} of items)if(k<4)assert.ok(!southFan(x,z,.58),[x,z].join());
  const mesh=new W.Buf(),solids=[],lamps=[],bikes=[];
  lakeForecourt({ground:W.ground,lin:W.lin,mats:{lakePave:{},lakeDownlight:{}},items:bikes,
    buf:()=>mesh,solid:(...q)=>solids.push(q),cyl(){},box(){},at:(...q)=>q,put:(m,g,p)=>lamps.push(p)});
  assert.equal(lamps.length,3);
  assert.equal(bikes.length,3);
  for(const {x,z} of bikes)solids.push([x,z,.95,1.9]);
  function clear(x,z){
    assert.ok(lakePaving(x,z));
    for(const [u,v,w,d] of solids)assert.ok(Math.abs(u-x)>w/2+.6||Math.abs(v-z)>d/2+.6);
  }
  for(let z=846;z<=865;z+=.1)for(const x of [501.3,502.1,503])clear(x,z);
  for(let x=493;x<510;x+=.1)clear(x,862);
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(i*3,i*3+3);
    if(y<W.ground(x,z))continue;
    assert.ok(Math.abs(y-lakeFloor(x,z,W.ground,18.31))<.012,[x,y,z].join());
  }
  assert.ok(mesh.ni<900);
  assert.ok(!lakePaving(502,838));
  assert.equal(W.roads[623].p[0][0],501.3);
});
