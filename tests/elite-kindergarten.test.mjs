import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {MeshStandardMaterial,Mesh,PlaneGeometry} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {nurserySchool} from '../yuxian-nursery.js';
import {nurseryBase as Y} from '../yuxian-site.js';
import {figures} from '../elite-pool.js';
import {tyre} from '../elite-climb.js';

W.setData(data);
W.prepRoads();
const signs=[],boxes=[],walls=[],mats={white:new MeshStandardMaterial()},night=[],batches={};
const buf=m=>batches[m]??=new W.Buf();
nurserySchool({ground:W.ground,lin:W.lin,buf,walls,mats,night,cyl:()=>{},
  box:(...b)=>boxes.push(b),sign:(t,x,y,z,a,w,h,o)=>{
    const mesh=new Mesh(new PlaneGeometry(w,h),new MeshStandardMaterial());
    signs.push({mesh,x,y,z,a,w,h,o});return mesh;
  }},Y);

test('the Elite gate has six skylights, a single layered sign and an unobstructed approach',()=>{
  const {mesh,x,z,w,h}=signs[0];
  assert.equal(z,188.4);
  assert.ok(w<9.26&&h>1.5);
  assert.equal(mesh.children.length,3);
  for(const q of mesh.children){
    assert.equal(q.geometry,mesh.geometry);
    assert.ok(q.position.z+x>1161.575&&q.position.z<0);
  }
  assert.equal(boxes.filter(([m])=>m==='eliteSkylight').length,6);
  assert.ok(night.some(([m,low,high])=>m===mats.eliteSkylight&&low<high));
  assert.ok(walls.some(([a,b,c,d])=>a===1161.96&&c===a&&b<185&&d>192));
  assert.ok(walls.every(([a,,c])=>Math.max(a,c)<=1161.96));
  for(const [,x,,z,w,,d] of boxes.filter(([m])=>m==='hedge'))
    assert.ok(x+w/2<1161.6&&(z+d/2<184||z-d/2>193));
});

test('the tiled sill holds distinct adult and small bird figures and leaves the pool open',()=>{
  assert.ok(figures.length>=7);
  assert.ok(figures.filter(q=>q[2]<.5).length>=2);
  assert.ok(figures.some(q=>q[2]>1.2));
  const {P,nv}=batches.white;
  for(const [x,z,h] of figures){
    const range=[];
    for(let i=0;i<nv;i++){
      const [X,H,Z]=P.subarray(3*i,3*i+3);
      if(Math.hypot(X-x,Z-z)<.1)range.push(H-Y);
    }
    assert.ok(Math.abs(Math.max(...range)-.443-h)<.012);
    assert.ok(Math.abs(Math.min(...range)-.443)<.012);
    assert.ok(x>1153.31&&x<1160.23&&z>172.48&&z<174.1);
  }
  assert.equal(mats.eliteTile.map.image.width,128);
  assert.equal(mats.eliteTile.map.image.height,128);
  assert.equal(batches.eliteTile.nv,28);
});

test('the tyre tread stands proud of the climbing bank and turns back to the slope at both edges',()=>{
  let hi=-Infinity,lo=Infinity;
  tyre((p,n)=>{
    assert.ok(Math.abs(Math.hypot(...n)-1)<.002);
    for(const [,y,z] of p){
      const h=y*.792+z*.61;
      hi=Math.max(hi,h);lo=Math.min(lo,h);
    }
  },0,0,0,'#17668a');
  assert.ok(hi>.13&&lo<0);
});

test('five courses of climbing rings face the low balance pieces outside the running lanes',()=>{
  const {P,nv}=batches.white,rings=Array(30).fill(0),arch=[];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    if(x>1120.6&&x<1129&&z>200.8&&z<204.1){
      const col=Math.floor((x-1120.35)*6/8.95);
      const row=Math.floor(((203.98-z)*3.1+(y-Y-.18)*2.39)*5/(3.1**2+2.39**2));
      rings[col*5+row]++;
    }
    if(x>1127.74&&x<1128.84&&z>209&&z<211)arch.push([x,y-Y,z]);
  }
  assert.deepEqual(rings,Array(30).fill(120));
  assert.equal(arch.length,21*4);
  assert.ok(arch.every(([,h,z])=>h>=-.001&&h<.25&&z>207.31+3.64/2&&z<212.77));
  assert.ok(arch.some(([,h])=>h>.23));
  const steps=boxes.filter(([,x,,z])=>x>1126&&x<1131&&z===209.64);
  assert.equal(steps.length,5);
  for(const [,,y,z,,h,d] of steps)assert.ok(y===Y&&h<.25&&z-d/2>209.13);
});
