import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {closeDetails,trimBox,trimPanel,trimRod} from '../detail.js';
import {compactMode,drawingRatio,resolutionController} from '../graphics.js';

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
