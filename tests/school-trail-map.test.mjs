import test from 'node:test';
import assert from 'node:assert/strict';
import {drawTrail} from '../school-trail-map.js';

function draw(guide,scale=.95){
  const calls=[];
  const g=new Proxy({},{
    get:(_,key)=>(...args)=>{
      assert.ok(args.flat().every(Number.isFinite));
      calls.push([key,...args]);
    }
  });
  drawTrail(g,{x:10,z:12,h:0},guide,scale);
  if(calls.length){
    assert.deepEqual(calls[0],['save']);
    assert.deepEqual(calls.at(-1),['restore']);
  }
  return key=>calls.filter(c=>c[0]===key).map(c=>c.slice(1));
}

test('an absent trail leaves the map untouched and repeated positions give one target',()=>{
  assert.doesNotThrow(()=>drawTrail(null,null,undefined,.95));
  assert.doesNotThrow(()=>drawTrail(null,null,{line:[]},8.25));
  const events=draw({line:[[10,12],[10,12]],goal:true},8.25);
  assert.deepEqual(events('rotate'),[]);
  assert.deepEqual(events('arc').map(a=>a.slice(0,3)),[[0,0,13],[0,0,4.5]]);
});

test('the turn marker faces down the outgoing leg and is drawn at constant pixel size',()=>{
  for(const scale of [.95,8.25]){
    const events=draw({line:[[10,12],[10,9],[10,9],[120,9]],goal:false},scale);
    assert.deepEqual(events('rotate'),[[Math.PI/2]]);
    assert.deepEqual(events('moveTo').at(-1),[0,-15]);
    assert.deepEqual(events('scale'),[[1/scale,1/scale]]);
  }
});

test('a distant trail gets an in-bounds pointer and a dotted lead back to the route',()=>{
  const events=draw({line:[[10,-300],[110,-300]],goal:false});
  assert.deepEqual(events('translate').at(-1),[0,-79]);
  assert.deepEqual(events('setLineDash'),[[[1,17]],[[]]]);
  assert.deepEqual(events('rotate'),[[0]]);
});
