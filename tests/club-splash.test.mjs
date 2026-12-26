import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin} from '../world.js';
import {clubSplash} from '../club-splash.js';
import {lagoon} from '../club-water.js';

const skin=new Buf(),boxes=[],poles=[],beams=[];
clubSplash({
  buf:key=>{assert.equal(key,'white');return skin},
  box:(...a)=>boxes.push(a),cyl:(...a)=>poles.push(a),
  beam:(...a)=>beams.push(a),lin
});
const {P,N,C,I,nv,ni}=skin;

test('the crawl-through, slide and both parrot nozzles stay over the shallow end',()=>{
  function point(x,y,z){
    assert.ok(x>=699&&x<712&&z>=-814&&z<=-798.7&&y>33&&y<38,[x,y,z].join());
    assert.ok(inside(lagoon,x,z));
  }
  const nozzles=[[705.1,36.70,-807.15],[707,37.32,-806.35]];
  const distance=[Infinity,Infinity];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    point(x,y,z);
    for(const [j,[a,b,c]] of nozzles.entries()){
      distance[j]=Math.min(distance[j],Math.hypot(x-a,y-b,z-c));
    }
  }
  assert.ok(distance.every(d=>d<.07));
  for(const [mat,x,y,z,w,h,d] of boxes){
    assert.equal(mat,'white');
    assert.ok(w>0&&h>0&&d>0);
    point(x-w/2,y,z-d/2);point(x+w/2,y+h,z+d/2);
  }
  for(const [mat,x,y,z,r,h] of poles){
    assert.equal(mat,'white');
    assert.ok(r>0&&h>0);
    point(x,y,z);point(x,y+h,z);
  }
  for(const [mat,a,b,w,h] of beams){
    assert.equal(mat,'white');
    point(a.x,a.y,a.z);point(b.x,b.y,b.z);
    assert.ok(w>0&&h>0&&a.distanceTo(b)>.03);
  }
});

test('the fruit has a clear arch, a scalloped cap and a striped shell',()=>{
  const side=[],overDoor=[];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    const r=Math.hypot(703-x,z+810);
    if(r>1.52)continue;
    const angle=Math.atan2(z+810,703-x);
    if(Math.abs(angle+Math.PI/6)<.18&&r>1)overDoor.push(y);
    if(Math.abs(angle-Math.PI/6)<.16&&y<34.63)side.push(i);
  }
  assert.ok(overDoor.length>12&&Math.min(...overDoor)>34.38);
  assert.ok(Math.min(...side.map(i=>P[i*3+1]))<33.17);
  assert.ok(side.some(i=>C[i*4+1]>18000)&&side.some(i=>C[i*4+1]<5000));
});

test('moulded panels have stable winding and the complete fort stays under 20k triangles',()=>{
  const triangles=ni/3+12*(boxes.length+beams.length)+poles.reduce((sum,p)=>sum+4*p[7],0);
  assert.ok(triangles<20000,triangles+' triangles');
  skin.orient();
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3);
    assert.ok(a<nv&&b<nv&&c<nv);
    const delta=k=>[0,1,2].map(j=>P[3*k+j]-P[3*a+j]);
    const [x,y,z]=delta(b),[u,v,w]=delta(c),[nx,ny,nz]=N.subarray(a*4,a*4+3);
    assert.ok(Math.abs(Math.hypot(nx,ny,nz)-127)<1);
    assert.ok((y*w-z*v)*nx+(z*u-x*w)*ny+(x*v-y*u)*nz>1e-5);
  }
});
