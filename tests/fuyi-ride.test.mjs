import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {fuyiTrip,fuyiSpeed,fuyiLook,fuyiView} from '../fuyi-ride.js';
import data from '../data/world.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const street=W.roads[649];
const route=fuyiTrip(W.roads);

test('the 278 m Fuyi ride follows all four tangents in the one-way direction',()=>{
  assert.ok(W.D.fuyi);
  assert.equal(route.length,278);
  assert.equal(route.segments.length,4);
  for(let d=0;d<=278;d++){
    const [x,z]=route.point(d),[u,v]=W.at(street,d+123);
    assert.ok(Math.hypot(x-u,z-v)<1e-6);
    if(d)assert.ok(z>route.point(d-1)[1]);
  }
  for(const change of [{one:0},{p:street.p.toSpliced(10,1,[-490,-677])},{L:[0,1]}]){
    assert.equal(fuyiTrip({649:{...street,...change}}),null);
  }
  assert.equal(fuyiTrip([]),null);
});

test('the bike looks west at both storefronts without abrupt pan or tilt changes',()=>{
  let prev=fuyiView(0);
  for(let f=1;f<=Math.ceil(route.length/fuyiSpeed*60);f++){
    const q=fuyiView(f*fuyiSpeed/60);
    assert.ok(q.pan<0&&q.pan>-Math.PI/2);
    assert.ok(Math.hypot(q.pan-prev.pan,q.tilt-prev.tilt)*60<.12);
    prev=q;
  }
  for(const [d,name] of [[72,'#baodao'],[223,'#fuyishops']]){
    const [x,z]=route.point(d),target=fuyiLook(name);
    assert.ok(x>target.x&&Math.abs(z-target.z)<6);
    assert.ok(fuyiView(d).pan< -1.3);
    const eyeX=target.x+Math.sin(target.yaw)*Math.cos(target.p)*target.d;
    assert.ok(eyeX>target.x+12);
  }
  assert.equal(fuyiLook('#unknown'),undefined);
});
