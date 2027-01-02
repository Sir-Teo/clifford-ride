import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {makeLife} from '../life.js';
import {walkProfile,walkFrame} from '../walk.js';
import {crowd} from './folk-kit.mjs';
import {gaitOf} from '../folk-acts.js';

const read=file=>readFileSync(new URL('../models/'+file,import.meta.url));
const pack=JSON.parse(read('people-index.json'));
const parts=['base','extra'].map(p=>read('people-'+p+'.bin'));
const [start,count]=pack.clips.walk;

// Repeat the avatar shader's weighted joint transform on just the shoes.
// Return y,z pairs in millimetres for each referenced vertex and frame.
function shoes(w,lod){
  const data=parts[w.part],g=w.geo;
  const array=(T,[offset,n])=>new T(data.buffer,data.byteOffset+offset,n);
  const pos=array(Uint16Array,g.p),weights=array(Uint8Array,w.w),joints=array(Uint8Array,w.j);
  const bones=Float64Array.from(array(Uint16Array,w.anim),T.DataUtils.fromHalfFloat);
  const tracks=[];
  for(const v of new Set(array(Uint16Array,g.lod[lod]))){
    const [x,y,z]=g.mn.map((min,k)=>min+pos[4*v+k]*g.s[k]/65535);
    if(y>.09)continue;
    const track=[];
    for(let f=start;f<=start+count;f++){
      let Y=0,Z=0;
      for(let k=4*v;k<4*v+4;k++){
        const weight=weights[k]/255;
        if(weight<.004)continue;
        const b=(pack.bones*f+joints[k])*12;
        Y+=weight*(bones[b+4]*x+bones[b+5]*y+bones[b+6]*z+bones[b+7]);
        Z+=weight*(bones[b+8]*x+bones[b+9]*y+bones[b+10]*z+bones[b+11]);
      }
      track.push([Y*1000,Z*1000]);
    }
    tracks.push(track);
  }
  return tracks;
}

test('both detail levels keep the planted shoe near ground across every walk cycle',()=>{
  const groups=new Map();
  let oldGap=0,newGap=0,oldSlip=0,newSlip=0;
  for(const w of pack.who)for(const lod of [0,1]){
    const feet=shoes(w,lod),profile=walkProfile(w.step,count);
    assert(profile,w.name);
    const heights=[],travel=[];
    let before=0,after=0;
    for(let f=0;f<count;f++){
      const height=Math.min(...feet.map(t=>t[f][0]));
      // Pick the lowest point at the interval midpoint and measure the
      // same point at both ends, even if the other foot is about to land.
      const mid=t=>t[f][0]+t[f+1][0];
      const sole=feet.reduce((a,b)=>mid(a)<mid(b)?a:b);
      const delta=sole[f][1]-sole[f+1][1];
      heights.push(height);
      travel.push(delta);
      const a=profile.distance[f],b=profile.distance[f+1];
      before+=Math.abs(delta-w.step*1000/count);
      after+=Math.abs(delta-(b-a));
      for(const t of [0,.5]){
        const phase=(a+(b-a)*t)/profile.distance[count];
        const [, , ,offset]=walkFrame(profile,phase,start);
        const bottom=t?mid(sole)/2:height;
        oldGap=Math.max(oldGap,Math.abs(bottom));
        newGap=Math.max(newGap,Math.abs(bottom-offset*1000));
      }
    }
    assert(after<before*.3,w.name+' LOD '+lod);
    oldSlip+=before;
    newSlip+=after;
    if(!lod){
      if(!groups.has(profile))groups.set(profile,[]);
      groups.get(profile).push({heights,travel});
    }
  }
  for(const [profile,models] of groups){
    const mean=key=>models[0][key].map((_,f)=>
      Math.round(models.reduce((s,m)=>s+m[key][f],0)/models.length));
    assert.deepEqual(mean('heights'),profile.height);
    assert.deepEqual(mean('travel'),profile.distance.slice(1).map((d,i)=>d-profile.distance[i]));
  }
  const n=pack.who.length*2;
  console.log('Worst sole offset (mm)',oldGap,newGap,'mean absolute slip per cycle (mm)',oldSlip/n,newSlip/n);
  assert(newGap<12);
});

test('distance sampling wraps continuously and rejects mismatched clips',()=>{
  assert.equal(walkProfile(.9,24),null);
  assert.equal(walkProfile(1.109,20),null);
  for(const w of pack.who){
    const profile=walkProfile(w.step,count);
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
  const who=folk.who.find(w=>w.id==='male_adult_09')??folk.who.find(w=>!w.f&&!w.pupil&&w.age<60);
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
