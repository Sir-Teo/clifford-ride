import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {alignScooter,fitRider} from '../scooter-rider.js';
import {makeLife,scooterModel} from '../life.js';

const read=file=>readFileSync(new URL('../models/'+file,import.meta.url));
const pack=JSON.parse(read('people-index.json'));
const parts=['base','extra'].map(p=>read('people-'+p+'.bin'));

function checkPose(w,scan){
  const bytes=parts[w.part],g=w.geo;
  const at=(type,[offset,n])=>new type(bytes.buffer,bytes.byteOffset+offset,n);
  const pos=at(Uint16Array,g.p),joints=at(Uint8Array,w.j),weights=at(Uint8Array,w.w);
  const data=at(Uint16Array,w.anim).slice(),old=data.slice();
  const position=new T.BufferAttribute(new Float32Array(g.n*3),3);
  for(let i=0;i<g.n;i++)position.setXYZ(i,...g.mn.map((v,k)=>v+g.s[k]*pos[i*4+k]/65535));
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',position);
  geometry.setAttribute('sj',new T.BufferAttribute(joints,4));
  geometry.setAttribute('sw',new T.BufferAttribute(weights,4,true));
  const frame=pack.clips.ride[0],start=frame*pack.bones*12;
  const fit=fitRider(geometry,data,frame,pack.bones,w.f,scan);
  assert.deepEqual(data.subarray(0,start),old.subarray(0,start));
  assert.deepEqual(data.subarray(start+pack.bones*12),old.subarray(start+pack.bones*12));
  const matrices=Float64Array.from(data.subarray(start,start+pack.bones*12),T.DataUtils.fromHalfFloat);
  // Reapply the serialized half floats independently, just like the shader.
  const hands=[[],[]],feet=[new T.Box3(),new T.Box3()],head=new T.Box3();
  for(let i=0;i<g.n;i++){
    const first=joints[4*i],p=new T.Vector3();
    for(let k=i*4;k<i*4+4;k++){
      const weight=weights[k]/255;
      if(weight<.004)continue;
      for(let r=0;r<3;r++){
        const j=12*joints[k]+4*r;
        const n=matrices[j]*position.getX(i)+matrices[j+1]*position.getY(i)+matrices[j+2]*position.getZ(i)+matrices[j+3];
        p.setComponent(r,p.getComponent(r)+weight*n);
      }
    }
    if(first===5)head.expandByPoint(p);
    p.multiplyScalar(fit.scale).add(new T.Vector3(0,fit.y,fit.z));
    if(first===9||first===13)hands[first===9?0:1].push(p);
    if(first===16||first===17||first===20||first===21)feet[first<18?0:1].expandByPoint(p);
  }
  assert(Math.abs(head.max.y-fit.helmet.y-.116)<.001);
  for(const i of [0,1]){
    const palm=hands[i].reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(hands[i].length);
    const target=new T.Vector3((i?-1:1)*(scan?.274:.285),scan?1.094:1.05,scan?.226:.35);
    assert(palm.distanceTo(target)<.002,w.name+" hand misses its grip");
    assert(Math.abs(feet[i].min.y-(scan?.375:.34))<.002,w.name+" sole misses the step");
    assert(feet[i].max.z<(scan?.27:.30),w.name+" toe crosses the fairing");
  }
}
test('all adult avatars keep the seated pose separate from walking, idle, phone and talk clips',()=>{
  for(const w of pack.who)if(!w.name.includes('child'))for(const scan of [true,false])checkPose(w,scan);
});

test('both axles clear the road, grade and hump, with lean limited and released after a turn',()=>{
  const axles={front:.663,rear:.581,frontLift:.0165,rearLift:-.0175};
  const o={x:3,z:12,h:Math.PI/2},q=new T.Quaternion(),p=new T.Vector3(),e=new T.Euler();
  const ground=(x,z)=>.04*x-.03*z,lift=(x,z)=>x>3.4?.045:0;
  const update=turn=>{
    p.set(o.x,ground(o.x,o.z)+.13,o.z);
    alignScooter(o,.05,turn,.24,axles,ground,lift,p,q,e);
  };
  update(0);
  for(const [z,h] of [[axles.front,axles.frontLift],[-axles.rear,axles.rearLift]]){
    const contact=new T.Vector3(0,-h,z).applyQuaternion(q).add(p);
    assert(Math.abs(contact.y-ground(contact.x,contact.z)-lift(contact.x,contact.z)-.13)<.001);
  }
  for(let i=0;i<30;i++)update(.16);
  assert(o.bank<-.19&&o.bank>=-.2);
  for(let i=0;i<30;i++)update(0);
  assert(Math.abs(o.bank)<.001);
});

test('the fleet keeps rider paint, plate and helmet through a slot change and brakes at night',()=>{
  const S=new T.Scene(),road={c:5,len:200,w:10,s:true};
  const body=scooterModel(),scoot={scoot:[body],scootM:new T.MeshStandardMaterial(),
    trim:{g:new T.BoxGeometry(),m:new T.MeshStandardMaterial()}};
  const life=makeLife({S,touch:true,W:{roads:[road],at:(r,d)=>[3,d,0,1]},
    advance:(o,d)=>{o.d+=d;return true},blocked:()=>false,surf:()=>0,veh:[],scoot,dodge:(x,z)=>[x,z]});
  const [a,b]=life.people.slice(26,28);
  life.people.splice(0,life.people.length,a,b);
  Object.assign(a,{r:road,dir:1,d:20,v:5,sp:5,wall:0,out:0});
  Object.assign(b,{r:road,dir:1,d:30,v:5,sp:5,wall:0,out:0});
  const bikes=S.getObjectByName('Moving scooters'),trim=S.getObjectByName('Moving scooter trim');
  const helmets=S.getObjectByName('Rider helmets');
  const step=(night,on=true)=>life.update(.05,10,30,on,0,null,night);
  step(false);
  assert.equal(bikes.count,2);
  assert.equal(trim.instanceMatrix,bikes.instanceMatrix);
  assert.equal(body.attributes.brake,undefined);
  assert.equal(scoot.trim.g.attributes.scooterID,undefined);
  assert.equal(bikes.geometry.attributes.brake.getX(1),0);
  life.people.shift();
  step(true);
  for(const mesh of [bikes,trim,helmets])assert.equal(mesh.count,1);
  assert.equal(trim.geometry.attributes.scooterID.getX(0),1);
  for(const [mesh,paint] of [[bikes,b.paint],[helmets,b.shell]]){
    const color=new T.Color();
    mesh.getColorAt(0,color);
    for(const k of ['r','g','b'])assert(Math.abs(color[k]-paint[k])<1e-6);
  }
  assert.equal(bikes.geometry.attributes.brake.getX(0),1);
  for(let i=0;i<48;i++)step(true);
  assert(Math.abs(b.v-4.1)<.001);
  assert.equal(bikes.geometry.attributes.brake.getX(0),0);
  assert(Math.abs(b.travel-(b.z-30.25))<1e-6);
  step(true,false);
  for(const mesh of [bikes,trim,helmets])assert.equal(mesh.visible,false);
});

for(const compact of [false,true])test('turning away keeps motion and shadow casters, compact='+compact,()=>{
  const S=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,200);
  const sunDirection=new T.Vector3(0,1,0),road={c:5,len:200,w:10,s:true};
  camera.position.set(3,1.5,50);
  const life=makeLife({S,touch:true,compact,camera,sunDirection,
    W:{roads:[road],at:(r,d)=>[3,d,0,1]},surf:()=>0,veh:[],blocked:()=>false,
    advance:(o,d)=>{o.d+=d;return true},dodge:(x,z)=>[x,z],
    scoot:{scoot:[scooterModel()],scootM:new T.MeshStandardMaterial(),
      trim:{g:new T.BoxGeometry(),m:new T.MeshStandardMaterial()}}});
  const [a,b]=life.people.slice(26,28);
  life.people.splice(0,life.people.length,a,b);
  for(const [o,d] of [[a,20],[b,70]])Object.assign(o,{r:road,d,dir:1,v:5,sp:5,wall:0,out:0});
  const bikes=S.getObjectByName('Moving scooters'),trim=S.getObjectByName('Moving scooter trim');
  const helmets=S.getObjectByName('Rider helmets'),figures=S.children.filter(m=>m.geometry.attributes.iA);
  const turn=(heading,slots)=>{
    camera.rotation.y=heading;
    life.update(.05,3,50,true,0);
    for(const mesh of [bikes,trim,helmets])assert.equal(mesh.count,slots.length);
    assert.equal(figures.reduce((n,m)=>n+m.count,0),slots.length);
    assert.deepEqual(Array.from(trim.geometry.attributes.scooterID.array.slice(0,slots.length)),slots);
  };
  turn(0,[0]);
  const streams=[bikes.instanceMatrix,bikes.instanceColor,helmets.instanceMatrix,
    helmets.instanceColor,trim.geometry.attributes.scooterID];
  const checkRows=n=>{
    for(const attr of streams)assert.deepEqual(attr.updateRanges,[{start:0,count:n*attr.itemSize}]);
  };
  checkRows(1);
  const prior=a.travel;
  for(let i=0;i<12;i++)turn(Math.PI,[1]);
  assert.ok(a.travel>prior+1&&a.z>21);
  turn(0,[0]);
  assert.ok(Math.abs(bikes.instanceMatrix.array[14]-a.z)<.001);
  checkRows(1);
  const versions=streams.map(a=>a.version);
  turn(Math.PI/2,[]);
  assert.deepEqual(streams.map(a=>a.version),versions);
  sunDirection.set(0,.1,-.995);
  turn(0,[0,1]);
  checkRows(2);
});
