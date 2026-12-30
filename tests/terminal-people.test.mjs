import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWalkers} from '../estate-life.js';
import {stopSections} from '../transport-stop.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';

test('terminal passengers stand behind the third rail, clear of both gaps',()=>{
  W.setData(data);
  W.prepRoads();
  const people=d=>estateWalkers(d,c=>c).filter(o=>o.path.area==='terminalStop');
  assert.deepEqual(people({...W.D,buildings:[]}),[]);
  const queue=people(W.D);
  assert.equal(queue.length,3);
  const [,,[x,z],[X,Z]]=W.pts(data.buildings[38][4]);
  const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length;
  const [a,b]=stopSections[2],roads=roadIndex(W.roads).roadH;
  for(const {path:p} of queue){
    const u=(p.x-x)*c+(p.z-z)*s,v=(p.z-z)*c-(p.x-x)*s;
    assert.ok(u>a+.6&&u<b-.6&&v>20.14-u*.008375+.5&&v<20.8);
    assert.equal(roadLift(roads,p.x,p.z,W.roadY),p.lift);
    assert.ok(p.day&&!p.speed);
    for(const {path:q} of queue)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.8);
  }
  const pair=queue.filter(o=>o.chat).map(o=>o.path);
  assert.equal(pair.length,2);
  for(const [p,q] of [pair,pair.slice().reverse()])
    assert.ok((q.x-p.x)*Math.sin(p.h)+(q.z-p.z)*Math.cos(p.h)>.8);
});
