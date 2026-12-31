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
  lands(248,-155,'portico');
  lands(295,-151,'stool');
  lands(316,-159,'twinpalms');
  lands(301,-159,'gable');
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
  const outside=campusMapStart(325,74);
  assert.equal(outside.start,'#bike/325.000/79.516/0.00000');
  assert.equal(outside.en,'School Gate 2 exterior');
  for(const x of [319.55,330.45])assert.equal(campusMapStart(x,76.53),outside);
  for(const [x,z] of [[319,74],[331,76],[325,83.1],[325,89]])assert.equal(campusMapStart(x,z),undefined);
  // Sample the two cubic curves drawn by dorm-map, including the turn off the pink walk.
  for(const i of [0,3])for(let n=0;n<=20;n++){
    const t=n/20,u=1-t;
    const [x,z]=[0,1].map(k=>u**3*path[i][k]+3*u*u*t*path[i+1][k]+
      3*u*t*t*path[i+2][k]+t**3*path[i+3][k]);
    assert.ok(campusMapStart(x,z),`missed garden path at ${x}, ${z}`);
  }
});

test('the dormitory links stop at the oval and leave its centre selectable',()=>{
  for(const x of [322,325,328])for(const z of [42.5,46])lands(x,z,'garden');
  for(const [i,[x,z]] of ties.entries())lands(x+4.81,z,i?'eastdorm':'dorms');
});

test('the painted gate bars include their outer edges but leave the streets beyond free',()=>{
  // dorm-map draws two dark bars across the path ends, wider than the paving.
  for(const x of [321.76,328.24]){
    lands(x,64.4,'gardengate');
    lands(x,72.7,'gardengate');
    assert.equal(campusMapStart(x,72.72).id,'gate2');
  }
  for(const z of [-16.3,-12.82])lands(260.83,z,'dormpath');
  lands(260.25,-14.56,'dormpath'); // Round cap of the 1.92 m stroke.
  assert.equal(campusMapStart(260,-14.56),undefined);
});
