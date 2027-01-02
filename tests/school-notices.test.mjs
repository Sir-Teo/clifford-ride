import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,spatialHash} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {crossingSites} from '../crossing-sites.js';
import {noticeBed} from '../academy-entrance-plan.js';
import {schoolNotices,noticeApron} from '../school-notices.js';

W.setData(data);W.prepRoads();
const {roads,D,ground}=W,r=roads[192],drive=roads[409];
const labels=[],walls=[],buffers={},boxes=[],poles=[];
const bikes=schoolNotices({...W,buf:m=>buffers[m]??=new W.Buf(),
  box:(...p)=>boxes.push(p),cyl:(...p)=>poles.push(p),
  solid:(...p)=>walls.push(p),sign:(...p)=>labels.push(p)});

test('only the mapped school gets two separate display cases facing 学院路',()=>{
  assert.deepEqual(schoolNotices({roads,D:{}}),[]);
  assert.deepEqual(schoolNotices({roads:roads.with(409,roads[408]),D}),[]);
  assert.equal(labels.length,3);
  assert.deepEqual(labels[2][0],['祈福英校','学院路1号']);
  const art=[];
  for(const [text,x,y,z,yaw,w,h,opt] of labels.slice(0,2)){
    assert.equal(text,'');
    assert.ok(Math.sin(yaw)<-.9);
    assert.ok(Math.cos(yaw)*(z<noticeBed.z?-1:1)>.25);
    assert.ok(Math.abs(x-noticeBed.x+.57)<.5&&Math.abs(z-noticeBed.z)<1.8&&y-ground(x,z)>1.4);
    assert.ok(w>1.2&&h>.9);
    const colors=new Set();
    opt.draw({scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},
      fillRect(){colors.add(this.fillStyle)},
      createLinearGradient(){return {addColorStop(t,c){colors.add(c)}}}
    },256,160);
    art.push(colors);
  }
  assert.ok(art[0].has('#256196')&&art[1].has('#bbd6bd'));
  assert.equal(poles.filter(([m])=>m==='plain').length,6);
  const estate=W.pts(D.estate[0]);
  for(const [,x,y,z] of [...boxes,...poles]){
    assert.ok(Number.isFinite(y)&&W.inside(estate,x,z));
    if(z< -130)assert.ok(x>253.9&&x<256.9&&noticeApron(x,z));
    else assert.ok(Math.hypot(x-noticeBed.x,z-noticeBed.z)<2||x>247&&x<249&&z>-120&&z<-112);
  }
  for(const [x,z,w,d] of walls){
    assert.ok(x-w/2>246.55);
    for(const a of [-1,1])for(const b of [-1,1]){
      assert.ok(seg(x+a*w/2,z+b*d/2,drive.p[0],drive.p[1])[0]>drive.w/2+.5);
    }
  }
});

test('both display faces follow their frames and stay inside the planted edge',()=>{
  const cases=boxes.filter(([m,,,,w])=>m==='metal'&&w===.087);
  assert.equal(cases.length,2);
  for(const [i,[,x,,z,w,,depth,,yaw]] of cases.entries()){
    const [,X,,Z,angle,width]=labels[i],c=Math.cos(yaw),s=Math.sin(yaw);
    assert.ok(Math.abs(angle-yaw+Math.PI/2)<1e-8);
    assert.ok(Math.abs((X-x)*s+(Z-z)*c)<1e-8&&width<depth);
    assert.ok((x-X)*c-(z-Z)*s>w/2);
    for(const side of [-1,1]){
      const u=x+side*s*depth/2,v=z+side*c*depth/2;
      assert.ok(Math.hypot((u-noticeBed.x)/1.18,(v-noticeBed.z)/1.727)<1);
      assert.ok(Math.hypot(u-noticeBed.x+.62,v-noticeBed.z)>.15);
    }
  }
});

test('both wheelbases stay on the paving and the existing tree keeps its gap',()=>{
  const pave={},scene={children:[{isMesh:true,material:pave,geometry:buffers.pave.geo()}]};
  assert.equal(bikes.length,4);
  assert.ok(!noticeApron(247.3,-115));
  const X=[],Z=[];
  for(const t of bikes){
    assert.ok(t.k===5&&t.x>247&&(t.z>-119&&t.z<-112||t.z>-134.9&&t.z<-133.5));
    assert.ok(Math.abs(t.z+115)>1.24);
    assert.ok(bikes.every(b=>b===t||Math.abs(t.z-b.z)>1.9));
    for(const d of [.662,-.57,.62,-.56]){
      X.push(t.x+d*Math.sin(t.s));Z.push(t.z+d*Math.cos(t.s));
    }
  }
  const Y=parkingHeights(X,Z,scene,{pave},ground);
  for(const [i,x] of X.entries()){
    assert.ok(noticeApron(x,Z[i]));
    assert.ok(Math.abs(Y[i]-ground(x,Z[i])-W.roadY(r.c)-.11)<.006);
  }
});

test('the crossing and the through walk stay open beside the new bed and scooters',()=>{
  const blocked=(x,z)=>walls.some(([u,v,w,d])=>Math.abs(x-u)<w/2+.3&&Math.abs(z-v)<d/2+.3);
  const hash=spatialHash(8);
  for(const t of bikes)hash.put(t.x-1.5,t.z-1.5,t.x+1.5,t.z+1.5,t);
  assert.ok(crossingSites(roads,blocked,hash).get(r)?.includes(468.5));
  for(let d=465;d<=480;d+=.25){
    const [x,z,u,v]=W.at(r,d);
    const X=x+(r.w/2+1.55)*v,Z=z-(r.w/2+1.55)*u;
    assert.ok(!blocked(X,Z)&&!noticeApron(X,Z));
    for(const t of bikes)assert.ok(X<t.x-.75);
  }
});

test('the shaded scooter and board sit north of the open vehicle arm, off the through walk',()=>{
  const shade=buffers.white;
  const scooter=bikes.find(t=>t.z<-130);
  assert.ok(scooter&&shade.ni>0);
  for(let i=0;i<shade.nv;i++){
    const [x,y,z]=shade.P.subarray(3*i,3*i+3);
    assert.ok(noticeApron(x,z)&&y-ground(x,z)>1.66&&y-ground(x,z)<2.29);
    assert.ok(seg(x,z,drive.p[0],drive.p[1])[0]>drive.w/2);
    assert.ok(Math.hypot(x-scooter.x,z-scooter.z)<1);
  }
});
