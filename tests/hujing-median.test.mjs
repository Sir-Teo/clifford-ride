import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {medianNose} from '../hujing-median.js';
import {southAvenueVerge} from '../south-avenue.js';
import {northboundLift} from '../northbound-bays.js';
import {roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]),{nearRoad}=roadIndex(W.roads);

test('the planted nose stays off both carriageways and leaves the south walk open',()=>{
  const walls=[],meshes={},posts=[];
  let triangles=0;
  medianNose({...W,walls,box(){triangles+=12},
    cyl(m,x,y,z,r,h,c,n){triangles+=4*n;if(h>2)posts.push(x)},
    buf:k=>meshes[k]??=new W.Buf()});
  assert.equal(posts.length,3);
  assert.equal(walls.length,21);
  for(const [x,z] of walls){
    assert.ok(W.inside(estate,x,z));
    assert.ok(nearRoad(x,z).e>1.8);
    assert.ok(z<843.25);
  }
  for(const m of Object.values(meshes)){
    triangles+=m.ni/3;
    assert.ok(m.P.every(Number.isFinite));
  }
  assert.ok(triangles<800,triangles.toString());
});

test('the former end car stands on four supported tyre patches in the vacant bay',()=>{
  const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  const cars=items.filter(t=>t.k===4&&t.x===-134.9&&t.z>=819);
  const end=cars.find(t=>t.z===840.2);
  assert.ok(end);
  southAvenueVerge(items);
  assert.equal(end.z,828.6);
  for(const t of cars)if(t!==end)assert.ok(Math.abs(end.z-t.z)>2.89);
  for(const d of [-1.35,1.35])for(const w of [-.82,.82]){
    const x=end.x+d*Math.sin(end.s)+w*Math.cos(end.s),z=end.z+d*Math.cos(end.s)-w*Math.sin(end.s);
    assert.equal(northboundLift(x,z),.138);
  }
});
