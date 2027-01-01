import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {texelsPerMetre} from '../art-density.js';
import {sharpestLevel,lensOf} from '../art-residency.js';

const plane=(w,h,u=1,v=1)=>{
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
  return g;
};
const near=(a,b)=>assert.ok(Math.abs(a-b)<b*1e-4,a+' is not '+b);

test('the coarser axis and the coarsest triangle set the density',()=>{
  near(texelsPerMetre(plane(2,1),1024,1024),512);
  near(texelsPerMetre(plane(4,4,1,2),1024,1024),256);
  const g=plane(1,1).rotateY(.7).rotateX(.3);
  near(texelsPerMetre(g,256,256),256);
  const flat=plane(1,1,0,1);
  assert.ok(texelsPerMetre(flat,256,256)<1,'a stretched edge can always ask for the largest level');
});

test('no level is dropped which the lens can still resolve',()=>{
  const camera=new T.PerspectiveCamera(60,16/9,.1,1000),lens=lensOf(camera,1080);
  let last=0;
  for(let d=0;d<900;d+=3){
    const level=sharpestLevel(200,d,lens);
    assert.ok(level>=last);
    last=level;
    // Straight ahead one pixel covers this many texels at full size.
    const texels=200*2*d/(lens.zoom*1080);
    assert.ok(2**level<=Math.max(1,texels),d+' m');
  }
  assert.ok(last>=5);
  assert.equal(sharpestLevel(0,900,lens),0);
  // A longer lens needs more.
  camera.fov=15;camera.updateProjectionMatrix();
  assert.ok(sharpestLevel(200,300,lensOf(camera,1080))<sharpestLevel(200,300,lens));
});
