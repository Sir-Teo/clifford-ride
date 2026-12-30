import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeFootway} from '../lake-footways.js';
import {lakeDirections,northPaving} from '../lake-north.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(data.estate[0]);

for(const i of [5,620,621,461])test('Both walks on '+i+' stay inside Clifford',()=>{
  const road=W.roads[i];
  for(const side of [-1,1]){
    let last;
    for(let d=5;d<=road.len-5;d+=.07){
      const [x,z,u,v]=W.at(road,d);
      const {offset,mix,turn}=lakeFootway(road,d,side,z);
      const t=5.75+(offset-5.75)*mix;
      assert.ok(t>=3.46&&t<=10.5);
      if(last)assert.ok(Math.abs(last-t)<.09,[i,d,t,last].join());
      last=t;
      for(const k of [-1,1]){
        const X=x-v*(t*side+k*turn)+k*.42*u,Z=z+u*(t*side+k*turn)+k*.42*v;
        assert.ok(W.inside(estate,X,Z),[i,d,X,Z].join());
      }
    }
  }
});

test('North entrance mirror and arrow stay west of the park plan and off the paving',()=>{
  const buffers={},walls=[],mats={};
  lakeDirections({...W,walls,mats,box(){},buf:key=>buffers[key]??=new W.Buf()});
  assert.equal(walls.length,2);
  for(const [x,z] of walls)assert.ok(x<410&&!northPaving(x,z,.75)&&W.inside(estate,x,z));
  assert.equal(buffers.shadeMirror.ni/3,80);
  assert.ok(mats.shadeMirror.metalness>.9);
  assert.equal(buffers.plain.ni/3,28);
});
