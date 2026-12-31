import test from 'node:test';
import assert from 'node:assert/strict';
import {campusMapStart} from '../campus-map-start.js';
import {groundStart} from '../campus-grounds.js';
import {X,Z,gateLanding} from '../academy-entrance-plan.js';
import {path,paving,playFrame,ties} from '../dorm-plan.js';

function lands(x,z,id){
  const stop=groundStart('#campus/'+id);
  assert.ok(stop,id);
  assert.equal(campusMapStart(x,z),stop,`tap at ${x}, ${z} should reach ${id}`);
}

test('main lawn taps distinguish the approaches and the football from the two school wings',()=>{
  lands(gateLanding.end,gateLanding.z,'gate');
  lands(X-17,Z,'courtyard');
  lands(X+18,Z,'admin');
  lands(X-7,Z-10,'kick');
  lands(X,Z-5,'upper');
  lands(X,Z+5,'lower');
});

test('play equipment and the covered kindergarten approach share a clear entrance',()=>{
  for(const [x,z] of playFrame)lands(x,z,'kindergarten');
  for(const [x,z,r,b,kind] of paving)
    lands((x+r)/2,(z+b)/2,['pink','turn'].includes(kind)?'dormpath':'kindergarten');
  lands(272.7,6,'lightwell');
  lands(292,24,'lightwell');
});

test('both dormitory links and the entire curved garden approach are selectable up to the rear gate',()=>{
  lands(...ties[0],'dorms');
  lands(...ties[1],'eastdorm');
  lands(325,71,'gardengate');
  assert.equal(campusMapStart(325,74),undefined);
  // Sample the two cubic curves drawn by dorm-map, including the turn off the pink walk.
  for(const i of [0,3])for(let n=0;n<=20;n++){
    const t=n/20,u=1-t;
    const [x,z]=[0,1].map(k=>u**3*path[i][k]+3*u*u*t*path[i+1][k]+
      3*u*t*t*path[i+2][k]+t**3*path[i+3][k]);
    assert.ok(campusMapStart(x,z),`missed garden path at ${x}, ${z}`);
  }
});
