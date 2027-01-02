import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import {walkFrame} from '../walk.js';
import {crowd} from './folk-kit.mjs';
import {gaitOf} from '../folk-acts.js';

const {folk:everyone,restore:done}=await crowd();
done();

test('distance sampling wraps continuously in every walk of every figure',()=>{
  for(const w of everyone.who)for(const name of Object.keys(w.gaits)){
    const profile=gaitOf(w,name),[start,count]=w.clips[name];
    assert.equal(profile.height.length,count,w.id+' '+name);
    for(let f=0;f<count;f++){
      const a=profile.distance[f],b=profile.distance[f+1];
      const [from,to,t]=walkFrame(profile,7+(a+b)*.5/profile.distance[count],3);
      assert.equal(from,3+f);
      assert.equal(to,4+f);
      assert(Math.abs(t-.5)<1e-11);
    }
    const end=walkFrame(profile,1-1e-10,start),next=walkFrame(profile,1,start);
    assert.equal(end[1],start+count);
    assert.equal(next[0],start);
    assert(Math.abs(end[3]-next[3])<1e-9);
  }
});

test('the crowd uses travelled distance, scales sole height and rests without walking',async()=>{
  const road={c:4,len:250,w:6,s:true};
  const scene=new T.Scene(),geometry=new T.BufferGeometry(),material=new T.MeshBasicMaterial();
  const world={roads:[road],at:(r,d)=>[0,d,0,1]};
  const life=makeLife({S:scene,touch:true,W:world,advance:(o,d)=>{o.d+=d;return true},
    surf:()=>5,blocked:()=>false,veh:[],scoot:{scoot:[geometry],scootM:material}});
  const walker=life.people[2];
  life.people.splice(0,life.people.length,walker);
  Object.assign(walker,{w:0,s:1,r:road,d:20,dir:1,side:1,sp:1.25,am:1});
  const {folk,restore}=await crowd({scene,few:true});
  restore();
  const who=folk.who.find(w=>!w.f&&!w.pupil&&w.age<60);
  life.dress(folk);
  life.recast(walker,who);
  walker.pace='walk';
  const {lod}=who,[start]=who.clips.walk,profile=gaitOf(who,'walk');
  life.update(0,0,0,true,26); // Place without advancing from the 20 m marker.
  // Change speed and step duration mid-stride. Switch detail levels as
  // the observer passes, preserving both phase and height.
  for(const [dt,speed] of [[.05,1.25],[.025,.97],[.033,1.43]]){
    walker.sp=speed;
    for(let i=0;i<32;i++){
      life.update(dt,0,i<16?0:walker.d,true,26);
      const {iF,m}=lod[i<16?1:0];
      assert.equal(m.count,1);
      const phase=walker.i*.31+(walker.z-20)/(walker.S*profile.stride);
      const [a,b,t,sole]=walkFrame(profile,phase,start);
      assert.equal(iF.getX(0),a);
      assert.equal(iF.getY(0),b);
      assert(Math.abs(iF.getZ(0)-t)<1e-6);
      assert(Math.abs(m.instanceMatrix.array[13]-(5-sole*walker.S))<1e-6);
    }
  }
  walker.sp=walker.v=0;
  walker.d=walker.z;
  const stopped=walker.gone;
  for(let i=0;i<30;i++)life.update(.05,0,walker.d,true,26);
  assert.equal(walker.gone,stopped);
  const row=lod[0].iF.getX(0);
  assert(['stand','shift','look','phone'].some(c=>{const [first,n]=who.clips[c];return row>=first&&row<first+n}));
  assert(Math.abs(lod[0].m.instanceMatrix.array[13]-(5-who.sole*walker.S))<1e-6);
});
