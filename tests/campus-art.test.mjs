import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {campusStops} from '../campus-grounds.js';
import {campusStart} from '../campus-guide.js';
import {streetStop,streetStops} from '../campus-street.js';
import {createDeck} from '../campus-deck.js';
import {campusPaths,positionOnPath} from '../campus-life.js';
import {bakeCampus,campusLenses,schoolWeight} from '../campus-light.js';
import {fallingLeaves,drop} from '../campus-breeze.js';
import {litterModels} from '../models.js';
import {Scene} from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();

test('all street starts follow the two pavements of 192 and leave the grounds tab to the campus',()=>{
  const road=W.roads[192];
  assert.equal(road.n,'学院路');
  let last=0;
  for(const s of streetStops){
    const d=s.z-road.p[0][1];
    const [x]=W.at(road,d);
    const offset=Math.abs(x-s.x);
    assert.ok(offset>road.w*.5+.45&&offset<8,s.id+' '+offset);
    assert.ok(d>last&&d-last<130);
    assert.equal(streetStop(s.x,s.z),s);
    assert.equal(campusStart('#xueyuan/'+s.id),s);
    assert.equal(schoolWeight(s.x,s.z),1);
    last=d;
  }
  assert.ok(last>road.len-28);
  for(const s of campusStops){
    assert.equal(streetStop(s.x,s.z),undefined,s.id);
    assert.equal(schoolWeight(s.x,s.z),1);
  }
  assert.equal(schoolWeight(90,-152),0);
  assert.equal(schoolWeight(244,431),0);
});

test('continuous walking speed through both straight and curved portions of each path',()=>{
  const deck=createDeck(W);
  for(const path of campusPaths()){
    const {half,speed}=path;
    const a={},b={};
    for(let t=0;t<2*half/speed;t+=.113){
      positionOnPath(path,t,a);
      positionOnPath(path,t+.01,b);
      const d=Math.hypot(a.x-b.x,a.z-b.z);
      assert.ok(Math.abs(d-.01*speed)<1e-5);
      assert.ok(Math.cos(b.h-a.h)>.998);
      if(path.deck)assert.ok(deck.safe(a.x,a.z));
      else if(path.x===274.17)assert.ok(a.x>273.3&&a.x<275&&a.z< -50&&a.z> -124);
      else assert.ok(Math.hypot(a.x-307.65,a.z+152.45)<7);
    }
  }
});

test('the arcade, plaza and pitch use separate light pools with bounded storage',()=>{
  const lamps=campusLenses(W.ground);
  assert.equal(lamps.filter(p=>p.x===274.17).length,21);
  const {data,width,height}=bakeCampus(W.ground,[{x:231,z:-256,s:1}],lamps);
  const channels=(x,z)=>{
    const k=4*(Math.floor((z+612)*2)*width+Math.floor((x-176)*2));
    return data.subarray(k,k+4);
  };
  assert.equal(data.length,width*height*4);
  assert.ok(data.length<4*1024*1024);
  assert.ok(channels(231,-256)[3]>channels(233,-256)[3]);
  assert.equal(channels(240,-256)[3],0);
  assert.ok(channels(307.65,-131)[0]>128);
  assert.ok(channels(267,-508)[1]>128);
  assert.equal(channels(267,-508)[0],0);
  for(const lamp of lamps){
    const [warm,,altitude]=channels(lamp.x,lamp.z);
    assert.ok(warm>125);
    assert.ok(Math.abs(altitude*.25-W.ground(lamp.x,lamp.z)-lamp.h)<1.6);
  }
});

test('windfall finishes before resetting and follows the camera without growing the scene',()=>{
  const scene=new Scene(),models=litterModels();
  const update=fallingLeaves(scene,models,Array.from({length:120},(_,i)=>({x:230+i*.07,z:-163,s:1})),()=>30);
  assert.equal(scene.children.length,1);
  const [batch]=scene.children;
  assert.equal(batch.material,models.lm);
  for(let i=0;i<150;i++){
    update(231,-162,i*.2,.4,1);
    assert.ok(batch.count>0&&batch.count<=36);
  }
  update(0,0,0,0,0);
  assert.ok(!batch.visible);
  assert.equal(drop(0,.8,0),undefined);
  assert.ok(drop(0,.51,0).size<.3&&drop(0,0,0).size===0);
});
