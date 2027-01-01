import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {closeDetails,trimBox,trimPanel,trimRod} from '../detail.js';
import {antialiasing,compactMode,drawingRatio,resolutionController} from '../graphics.js';

const pc={memory:16,cores:12,hdr:true,maxTexture:8192};
test('default to compact before any large allocation on touch and modest devices',()=>{
  assert.equal(compactMode(pc),false);
  for(const change of [{saveData:true},{coarse:true},{touches:5},{agent:'iPad'},{mobile:true},
    {cores:4},{cores:8},{cores:undefined},{maxTexture:4096},{memory:4},{memory:8},{memory:undefined},{hdr:false},{maxTexture:2048},
    {requested:'compact'},{interrupted:true}])
    assert.ok(compactMode({...pc,...change}),JSON.stringify(change));
  for(const memory of [8,undefined])
    assert.equal(compactMode({...pc,memory,requested:'full'}),false);
  for(const change of [{hdr:false},{maxTexture:2048},{interrupted:true}])
    assert.ok(compactMode({...pc,...change,requested:'full'}));
});

test('screen targets fit the pixel and GPU budgets before first draw and across rotation',()=>{
  for(const compact of [false,true]){
    for(const [x,y] of [[390,844],[1366,1024],[2160,3840],[10000,200],[1,1]]){
      const r=drawingRatio(x,y,3,compact,4096);
      assert.ok(r>0&&r<=2);
      assert.ok(Math.floor(r*x)*Math.floor(r*y)<=(compact?800000:2600000));
      assert.ok(Math.max(x,y)*r<=4096);
      assert.equal(drawingRatio(y,x,3,compact,4096),r);
    }
  }
  assert.equal(drawingRatio(1920,1080,1,false,8192),1);
});

test('adaptive scale rejects pauses, reacts to slow frames and recovers with headroom',()=>{
  const controller=resolutionController();
  for(const dt of [0,4,1/60,1/60,.2,10])assert(!controller.sample(dt));
  assert.equal(controller.scale,1);
  controller.reset();
  assert(!controller.sample(3));
  assert(controller.sample(3));
  assert.equal(controller.scale,.55);
  for(let i=0;i<40;i++)controller.sample(.1);
  assert.equal(controller.scale,.55);
  for(let i=0;i<400;i++)controller.sample(1/40);
  assert.equal(controller.scale,.55);
  for(let i=0;i<2400;i++)controller.sample(1/60);
  assert.equal(controller.scale,1);
});
test('trim batches preserve transforms, bounds, tint and zoom after buffer growth',()=>{
  assert(trimBox(1,.04,.05));
  assert(!trimBox(15,.04,.05));
  assert(!trimPanel([0,0,0],[.02,0,0],[20,3,0],[0,3,0]));
  const d=closeDetails(),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,1,800);
  for(let i=0;i<70;i++)d.box('metal',5,2,5,.2,2,.1,[1,.5,.25],.1,.2,.3);
  d.flush(scene,{metal:new T.MeshStandardMaterial()});
  const [m]=scene.children;
  assert.equal(m.count,70);
  assert.deepEqual([...m.instanceColor.array.slice(-3)],[1,.5,.25]);
  const matrix=new T.Matrix4();
  m.getMatrixAt(69,matrix);
  assert.deepEqual(matrix.elements.slice(12),[5,3,5,1]);
  assert(m.boundingBox.containsPoint(new T.Vector3(5,3,5)));
  cam.position.set(5,3,200);
  d.update(cam,85);assert(!m.visible);
  cam.zoom=4;cam.updateProjectionMatrix();
  d.update(cam,85);assert(m.visible);
});

test('glint filtering waits for sustained headroom and backs off before resolution drops',()=>{
  const c=resolutionController();
  const play=(fps,seconds)=>{for(let i=0;i<fps*seconds;i++)c.sample(1/fps)};
  play(60,4);assert(!c.filter);
  play(60,3);assert(c.filter);
  play(36,3);assert(!c.filter);
  assert.equal(c.scale,1);
  play(15,3);assert(c.scale<1);
  play(60,7);assert(!c.filter);
});

test('fixture tiles accept small posts but keep long beams and wide supports at full distance',()=>{
  assert.ok(trimRod(.07,2.8));
  assert.ok(trimRod(.41,.4));
  for(const [w,h] of [[.04,4.5],[.45,.11],[.26,2],[0,3],[1,-2],[.12,0]])
    assert.equal(trimRod(w,h),false);
});

test('the governor trims shading before pixels and returns in reverse',()=>{
  const c=resolutionController({temporal:true,samples:0,most:4});
  const play=(fps,seconds,gpu)=>{for(let i=0;i<fps*seconds;i++)c.sample(1/fps,gpu)};
  assert.deepEqual([c.surface,c.shadow,c.temporal,c.samples],[3,1,true,0]);
  play(36,5);
  assert.equal(c.scale,1);assert.ok(c.surface<3);
  play(36,16);
  assert.equal(c.scale,1);assert.equal(c.surface,1);assert.ok(c.shadow>1);
  play(12,12);
  assert.ok(c.scale<.6);assert.equal(c.surface,0);
  play(60,400);
  assert.deepEqual([c.scale,c.surface,c.shadow,c.temporal],[1,3,1,true]);
  assert.equal(c.samples,0,'extra samples need a measured GPU time');
});

test('a fast GPU behind a slow frame keeps its resolution and shading',()=>{
  const c=resolutionController({temporal:true,most:4});
  for(let i=0;i<20*12;i++)c.sample(1/20,6);
  assert.equal(c.scale,1);assert.equal(c.surface,3);
  for(let i=0;i<20*12;i++)c.sample(1/20,48);
  assert.ok(c.scale<1&&c.surface<3);
});

test('a raise that fails waits longer before the next one',()=>{
  const c=resolutionController({temporal:true});
  const play=(fps,seconds)=>{for(let i=0;i<fps*seconds;i++)c.sample(1/fps)};
  play(36,4);
  const low=c.surface;assert.ok(low<3);
  const waits=[];
  for(let k=0;k<3;k++){
    let s=0;
    while(c.surface<=low&&s<200){play(60,1);s++}
    waits.push(s);
    while(c.surface>low)play(36,1);
  }
  assert.ok(waits[1]>waits[0]&&waits[2]>waits[1],waits.join());
});

test('a held or named setting is not adapted',()=>{
  const c=resolutionController({temporal:true,samples:2,most:4,fixed:{scale:.8,aa:true}});
  for(let i=0;i<600;i++)c.sample(1/12);
  assert.equal(c.scale,.8);assert.equal(c.samples,2);
  const d=resolutionController({temporal:true});
  d.hold();
  for(let i=0;i<600;i++)assert.equal(d.sample(1/12),false);
  assert.deepEqual([d.scale,d.surface],[1,3]);
});

test('named antialiasing maps to samples and blending',()=>{
  const full={compact:false,hdr:true,most:4};
  const of=(n,o=full)=>{const {temporal,samples}=antialiasing(n,o);return [temporal,samples]};
  assert.deepEqual(of(null),[true,0]);
  assert.deepEqual(of('msaa'),[false,4]);
  assert.deepEqual(of('none'),[false,0]);
  assert.deepEqual(of('both'),[true,4]);
  assert.deepEqual(of(null,{...full,hdr:false}),[false,4]);
});
