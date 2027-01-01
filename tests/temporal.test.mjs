import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {cutBetween,offsets,temporalFilter} from '../temporal.js';
import {frameNoise} from '../frame-noise.js';
import {makePost} from '../post.js';

const sun=new T.Vector3(0,1,0);
function stage({draw=()=>{},...options}={}){
  const cam=new T.PerspectiveCamera(60,1.5,.1,900),scene=new T.Scene(),passes=[];
  const R={
    info:{autoReset:true,reset(){},render:{frame:0}},
    renderBufferDirect(camera){draw(camera)},
    setRenderTarget(t){this.target=t},
    getDrawingBufferSize:v=>v.set(600,400),
    render(s,camera){
      if(s===scene){camera.updateMatrixWorld();this.renderBufferDirect(camera)}
      else{this.renderBufferDirect(camera);passes.push([s.children[0].material,this.target])}
    }
  };
  const post=makePost(R,cam,false,{temporal:true,samples:0,...options});
  post.size();
  return {R,cam,scene,post,passes,frame(){passes.length=0;post.render(scene,sun);return passes}};
}

test('the offsets cover the pixel evenly around its centre',()=>{
  assert.equal(offsets.length,16);
  for(const axis of [0,1]){
    assert.ok(offsets.every(o=>Math.abs(o[axis])<=.5));
    assert.ok(Math.abs(offsets.reduce((s,o)=>s+o[axis],0)/16)<.05);
  }
  const quadrants=[0,0,0,0];
  for(const [x,y] of offsets)quadrants[(x>=0)+2*(y>=0)]++;
  assert.ok(Math.min(...quadrants)>=3,quadrants.join());
});

test('only an upload for the lens sees the moved projection',()=>{
  const seen=[];
  const s=stage({draw:camera=>seen.push(camera.projectionMatrix.elements.slice(8,10))});
  s.cam.updateProjectionMatrix();
  const rest=s.cam.projectionMatrix.clone();
  for(let i=0;i<16;i++)s.frame();
  assert.ok(s.cam.projectionMatrix.equals(rest));
  const moved=seen.filter(e=>e[0]||e[1]);
  assert.equal(moved.length,16,'one offset draw a frame, and no fullscreen pass');
  for(const [x,y] of moved){assert.ok(Math.abs(x)<=1/600+1e-9);assert.ok(Math.abs(y)<=1/400+1e-9)}
});

test('an error in the scene still returns the lens to its place',()=>{
  const s=stage({draw(){throw Error('lost')}});
  const rest=s.cam.projectionMatrix.clone();
  assert.throws(()=>s.frame(),/lost/);
  assert.ok(s.cam.projectionMatrix.equals(rest));
});

test('later passes read the blended picture and the history alternates',()=>{
  const s=stage();
  const find=passes=>passes.findIndex(([m])=>m===s.post.temporal.material);
  const last=passes=>passes.at(-1)[0].uniforms;
  let previous;
  for(let i=0;i<4;i++){
    const passes=s.frame(),k=find(passes);
    assert.ok(k>=0);
    const out=passes[k][1],u=s.post.temporal.uniforms;
    assert.notEqual(out,previous);
    if(previous)assert.equal(u.history.value,previous.textures[0]);
    assert.equal(last(passes).t.value,out.textures[0]);
    assert.equal(last(passes).steady.value,out.textures[1]);
    assert.equal(last(passes).aoK.value,.95,'restored after the pass');
    previous=out;
  }
});

test('jumps, a resize and a change of light start again. A walk does not',()=>{
  const s=stage(),u=s.post.temporal.uniforms;
  s.frame();assert.equal(u.fresh.value,true);
  s.frame();assert.equal(u.fresh.value,false);assert.equal(u.still.value,1);
  s.cam.position.x+=.8;
  s.frame();assert.equal(u.fresh.value,false);assert.equal(u.still.value,0);
  assert.ok(Math.abs(u.age.value-1/3)<1e-9);
  s.cam.position.x+=60;
  s.frame();assert.equal(u.fresh.value,true);assert.equal(u.age.value,1);
  s.frame();assert.equal(u.fresh.value,false);
  s.post.cut();s.frame();assert.equal(u.fresh.value,true);
  s.frame();s.post.size();s.frame();assert.equal(u.fresh.value,true);
  const a=new T.Matrix4(),b=new T.Matrix4().makeRotationY(1),lens=s.cam.projectionMatrix;
  assert.ok(cutBetween(a,b,lens,lens));
  assert.ok(!cutBetween(a,new T.Matrix4().makeRotationY(.2),lens,lens));
  // The map moves faster from higher up.
  assert.ok(!cutBetween(a.makeTranslation(0,900,0),b.makeTranslation(90,900,0),lens,lens));
});

test('a fixed point projects where the lens of the last frame saw it',()=>{
  const s=stage(),u=s.post.temporal.uniforms,point=new T.Vector3(3,1,-12);
  s.cam.position.set(1500,2,-1800);point.add(s.cam.position);
  s.frame();
  s.cam.updateMatrixWorld();
  const was=point.clone().project(s.cam);
  s.cam.position.x+=.4;s.cam.rotation.y=.02;
  s.frame();
  const now=point.clone().applyMatrix4(s.cam.matrixWorldInverse).applyMatrix4(u.again.value);
  assert.ok(Math.abs(now.x-was.x)<1e-6&&Math.abs(now.y-was.y)<1e-6);
});

test('the followed car carries its own motion into the blend',()=>{
  const s=stage(),f=s.post.temporal,u=f.uniforms,car=new T.Object3D();
  car.position.set(0,0,-6);car.updateMatrixWorld();
  f.follow(car,new T.Vector3(-1,0,-2),new T.Vector3(1,2,2));
  s.frame();assert.equal(u.body.value,false);
  const mark=new T.Vector3(.5,1,-6);
  s.cam.updateMatrixWorld();
  const was=mark.clone().project(s.cam);
  for(const o of [car,s.cam])o.position.z-=.7;
  car.updateMatrixWorld();mark.z-=.7;
  s.frame();assert.equal(u.body.value,true);
  const now=mark.clone().applyMatrix4(s.cam.matrixWorldInverse).applyMatrix4(u.bodyMove.value);
  assert.ok(Math.abs(now.x-was.x)<1e-6&&Math.abs(now.y-was.y)<1e-6);
  car.visible=false;s.frame();assert.equal(u.body.value,false);
});

test('switching the filter off restores the plain path and quiets the noise',()=>{
  const s=stage();
  s.frame();assert.ok(frameNoise.value>0);
  s.post.antialias({temporal:false,samples:4});
  assert.equal(frameNoise.value,0);
  assert.equal(s.post.main.samples,4);
  const passes=s.frame();
  assert.equal(passes.at(-1)[0].uniforms.t.value,s.post.main.texture);
  assert.equal(passes.at(-1)[0].defines.TEMPORAL,undefined);
  s.post.antialias({temporal:true,samples:0});
  assert.ok(s.post.temporal);
  s.frame();assert.ok(frameNoise.value>0);
});

test('a browser without float targets keeps the single frame path',()=>{
  const s=stage({hdr:false});
  assert.equal(s.post.temporal,null);
  s.frame();
});
