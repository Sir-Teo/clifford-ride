import test from 'node:test';
import assert from 'node:assert/strict';
import {estateWalkers} from '../estate-life.js';
import {trackStop} from '../fuyi-track-stop.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';

W.setData(data);
W.prepRoads();
const colour=c=>c;

test('only populated sites receive their own groups',()=>{
  assert.deepEqual(estateWalkers({},colour),[]);
  for(const [flag,area,n] of [['clubKerb','canal',3],['fuyiSchool','stop',3],['estatesSchool','track',6]]){
    const group=estateWalkers({[flag]:true},colour);
    assert.equal(group.length,n);
    assert.ok(group.every(o=>o.path.area===area&&!o.visible));
  }
});

test('the two neighbours and the third passenger keep boarding gaps and the footpath clear',()=>{
  const posts=[],index=roadIndex(W.roads).roadH;
  trackStop({...W,solid:(...p)=>posts.push(p),sign(){},box(){},buf:()=>({quad(){}})});
  const stop=estateWalkers(W.D,colour).filter(o=>o.path.area==='stop');
  assert.equal(stop.length,3);
  for(const {path:p} of stop){
    assert.equal(roadLift(index,p.x,p.z,W.roadY),p.lift);
    assert.ok(p.x> -498.79+.55);
    for(const z of [62.2,67,70])assert.ok(Math.abs(p.z-z)>.55);
    for(const [x,z,w,d] of posts)
      assert.ok(Math.abs(x-p.x)>w/2+.24||Math.abs(z-p.z)>d/2+.24);
  }
  const [a,b]=stop.filter(o=>o.chat).map(o=>o.path);
  assert.ok((a.z-b.z)*Math.cos(a.h)<0&&(b.z-a.z)*Math.cos(b.h)<0);
  assert.ok(Math.abs(a.z-b.z)>.7);
});
