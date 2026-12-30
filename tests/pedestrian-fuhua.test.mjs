import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import {roadFollower} from '../follower.js';
import {crossingSites} from '../crossing-sites.js';
import {pedestrianCrossings,zebraLimit} from '../pedestrian-crossings.js';
import {spatialHash} from '../navigation.js';
import {inJunction} from '../fuhua-junction.js';

W.setData(data);
W.prepRoads();
const sites=crossingSites(W.roads,()=>false,spatialHash(8));
const roads=[W.roads[333],W.roads[724]],x=656.85;
const line=r=>sites.get(r).find(d=>Math.abs(W.at(r,d)[0]-x)<.001);
const make=(veh,compact=false)=>makeLife({
  W,sites,veh,compact,touch:compact,S:new T.Scene(),advance:roadFollower(W.roads),
  blocked:()=>false,surf:()=>0,dodge:(x,z)=>[x,z],
  scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}
});

test('a missing landing at the office suppresses the entire crossing',()=>{
  for(const r of roads){
    const one=new Map([[r,[line(r)]]]);
    const crossing=pedestrianCrossings(one,W.at,W.fuhuaJunction);
    assert.equal(crossing.place({i:2},620,-904,9,[]),false);
  }
});

for(const r of roads)test('pedestrians from road '+r.i+' wait for both directions and reach the opposite pavement',()=>{
  const far=roads.find(q=>q!==r);
  const [,z,u]=W.at(far,line(far));
  for(const dir of [-1,1]){
    const veh=[{x,z,r:far,h:Math.sign(u)*Math.PI/2,v:0}];
    const life=make(veh),walker=life.people[2];
    life.people.splice(0,life.people.length,walker);
    Object.assign(walker,{r,d:line(r)-.4*dir,dir,side:1,sp:1.25,x:null,out:0});
    const tick=()=>life.update(.05,640,-880,true,26,null);
    for(let i=0;i<45;i++)tick();
    assert.equal(walker.cross?.started,false);
    assert.ok(Math.abs(walker.z-z)>14);
    veh.length=0;
    const visited=new Set();
    for(let i=0;i<400&&walker.cross;i++){
      const px=walker.x,pz=walker.z;
      tick();
      assert.ok(Math.hypot(walker.x-px,walker.z-pz)<.101);
      if(!walker.cross)break;
      assert.ok(walker.cross.started);
      assert.ok(Math.abs(walker.x-x)<.2);
      for(const q of roads){
        const [,Z,h]=W.at(q,line(q));
        if(Math.abs(walker.z-Z)<.1)visited.add(q.i);
        const tx=Math.sign(h),driver={x:x-8*tx,z:Z,v:2};
        assert.ok(Number.isFinite(zebraLimit(life.zebras.active,driver,tx,0,2.5,1,7)));
      }
    }
    assert.equal(visited.size,2);
    assert.equal(life.zebras.active.length,0);
    assert.equal(walker.r.i,far.i);
    assert.equal(walker.dir,-dir);
    assert.equal(walker.side,1);
    assert.ok((walker.z-z)*u>far.w/2);
  }
});

test('walkers and chatting pairs stay out of the cleared road except on the office zebra',()=>{
  for(const compact of [false,true]){
    const life=make([],compact);
    let seen=0;
    for(let i=0;i<700;i++){
      life.update(.05,636,-903,true,compact?26:70,null);
      for(const p of life.people){
        if(p.rider||!p.r||p.x==null||!inJunction(p.x,p.z))continue;
        assert.ok(p.cross?.started&&Math.abs(p.x-x)<1.4,'unmarked crossing at '+[p.x,p.z]);
        seen++;
      }
    }
    assert.ok(seen>10);
  }
});

test('the east pavement turns back before the signal refuge in both profiles',()=>{
  for(const compact of [false,true]){
    const life=make([],compact),walker=life.people[3],r=W.roads[245];
    life.people.splice(0,life.people.length,walker);
    Object.assign(walker,{r,d:107,dir:-1,side:-1,sp:1.25,x:null,out:0});
    let minimum=107;
    for(let n=0;n<120;n++){
      life.update(.05,590,-875,true,99,null);
      assert.equal(walker.r,r);
      minimum=Math.min(minimum,walker.d);
    }
    assert.ok(minimum>104.85&&minimum<105,minimum);
    assert.ok(walker.d>108);
    assert.equal(walker.dir,1);
  }
});

test('学院路 walkers return to the north before the pavement becomes a median',()=>{
  for(const compact of [false,true]){
    const life=make([],compact),walker=life.people[3],r=W.roads[332];
    life.people.splice(0,life.people.length,walker);
    Object.assign(walker,{r,d:69,dir:1,side:-1,sp:1.25,x:null,out:0});
    let peak=69;
    for(let n=0;n<140;n++){
      const {x,z}=walker;
      life.update(.05,218,-873,true,99,null);
      assert.equal(walker.r,r);
      assert.equal(walker.side,-1);
      if(x!=null)assert.ok(Math.hypot(walker.x-x,walker.z-z)<.101);
      peak=Math.max(peak,walker.d);
    }
    assert.ok(peak>=72&&peak<72.1);
    assert.ok(walker.d<68);
    assert.equal(walker.dir,-1);
  }
});
