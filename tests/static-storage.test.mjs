import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {compactAttributes,resizeStorage,nextCapacity} from '../static-storage.js';
import {closeDetails} from '../detail.js';

const points=[[9,3,5],[11,3,5],[11,5,5],[9,5,5]],normal=[0,0,1];
const unit=[[0,0],[1,0],[1,1],[0,1]],rgb=[.008,.65,1.78];
const emit=(b,uv=unit,id)=>b.quad(...points,normal,uv,rgb,id);

test('large batch growth bounds slack and preserves indices beyond 65535 and bounds after shrink',()=>{
  const b=new W.Buf();
  for(let i=0;i<20001;i++)emit(b);
  assert(b.cap<1.23*b.nv&&b.ci<1.23*b.ni);
  assert(b.I instanceof Uint32Array);
  const g=b.geo();
  assert.deepEqual([...g.index.array.slice(-6)],[80000,80001,80002,80000,80002,80003]);
  assert.deepEqual(g.boundingBox.min.toArray(),[9,3,5]);
  assert.deepEqual(g.boundingBox.max.toArray(),[11,5,5]);
  assert(Math.abs(g.boundingSphere.radius-Math.SQRT2)<1e-8);
  assert.equal(g.attributes.position.array.buffer.byteLength,80004*12);
  const c=new W.Buf();
  c.tri(0,1,66000);
  assert.equal(c.I[2],66000);
});

test('copy fallback copies only the live view and keeps adjacent records intact',()=>{
  const a=new Uint16Array([0,1,2,3,4]);
  const enlarged=resizeStorage(a.subarray(1,4),5);
  assert.deepEqual([...enlarged],[1,2,3,0,0]);
  assert.deepEqual([...resizeStorage(a.subarray(1),2)],[1,2]);
  assert.deepEqual([...a],[0,1,2,3,4]);
});

test('only unit atlas coordinates are reduced and no alpha codes are rounded',()=>{
  const one=(u,id)=>{
    const b=new W.Buf();
    emit(b,[[u,0],...unit.slice(1)],id);
    const g=b.geo();
    compactAttributes(g,true);
    return g;
  };
  const g=one(0),{uv,color}=g.attributes;
  assert(g.index.array instanceof Uint16Array);
  assert(uv.array instanceof Uint16Array);
  assert.equal(uv.getY(3),1);
  assert.equal(color.itemSize,3);
  assert.equal(color.data.stride,4);
  assert.equal(color.data.array.byteLength,16);
  for(const [i,t] of rgb.entries())
    assert(Math.abs(Math.sqrt(t*32768/65535)-color.data.array[i]/255)<.0021);
  const atlas=one(.31459,62123).attributes;
  assert(atlas.uv.array instanceof Uint16Array);
  assert(Math.abs(atlas.uv.getX(0)-.31459)<.000008);
  assert.equal(atlas.color.itemSize,4);
  assert.equal(atlas.color.array[3],62123);
  assert(one(0,0).attributes.color.array instanceof Uint16Array);
  for(const x of [-.2,1.3,820.1])assert(one(x).attributes.uv.array instanceof Float32Array);
  color.data.onUploadCallback();
  assert.equal(color.data.array.byteLength,0);
  assert.equal(color.count,4);
});

test('uniform solid meshes omit UVs even on repeated material use while custom shaders keep them',()=>{
  const scene=new T.Scene();
  W.mats.white=new T.MeshStandardMaterial({vertexColors:true});
  W.mats.customTest=W.mats.white.clone();
  W.mats.customTest.onBeforeCompile=shader=>{shader.vertexShader+='\n// uv'};
  W.mats.mappedTest=W.mats.white.clone();
  W.mats.mappedTest.normalMap=new T.Texture();
  for(const k of ['white','customTest','mappedTest'])for(const x of [0,1024]){
    const b=W.buf(k,x,0);
    assert.equal(!!b.U,k!=='white');
    emit(b);
  }
  W.flush(scene);
  assert.equal(scene.children.length,6);
  for(const m of scene.children)
    assert.equal(!!m.geometry.attributes.uv,m.material!==W.mats.white);
  const merged=new T.Scene();
  for(const k of ['white','customTest','mappedTest'])for(const x of [0,512])emit(W.buf(k,x,0));
  W.flush(merged);
  assert.equal(merged.children.length,3);
  for(const m of merged.children){
    assert.equal(m.geometry.attributes.position.count,8);
    assert.equal(!!m.geometry.attributes.uv,m.material!==W.mats.white);
  }
});

test('static trim releases its CPU copies after upload and still supports revisiting',()=>{
  const d=closeDetails(),scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,1,1000);
  for(let i=0;i<2401;i++)d.box('metal',5,2,5,.2,2,.1,[1,.5,.25],.1,.2,.3);
  d.flush(scene,{metal:new T.MeshStandardMaterial()});
  const [mesh]=scene.children;
  for(const a of [mesh.instanceMatrix,mesh.instanceColor]){
    assert.equal(a.array.buffer.byteLength,2401*a.itemSize*4);
    a.onUploadCallback();
    assert.equal(a.array.byteLength,0);
    assert.equal(a.count,2401);
  }
  camera.position.set(5,0,500);
  d.update(camera,88);
  assert(!mesh.visible);
  camera.position.set(5,0,10);
  d.update(camera,88);
  assert(mesh.visible&&mesh.boundingBox.containsPoint(new T.Vector3(5,3,5)));
});

test('iOS transfer growth caps spare room even when a batch crosses 64K vertices',()=>{
  for(const n of [2048,8193,65534,65536,69820,123456]){
    const cap=nextCapacity(n,n+4,true);
    assert.ok(cap>=n+4);
    if(ArrayBuffer.prototype.transferToFixedLength)assert.ok(cap<=n*1.05);
    else assert.equal(cap,nextCapacity(n,n+4));
    assert.equal(nextCapacity(n,n*2,true),n*2);
  }
});

test('one flush can reuse scratch arrays without aliasing finished geometry',async()=>{
  const {workArray}=await import('../static-storage.js');
  const {weldStatic}=await import('../static-vertices.js');
  const {staticRange}=await import('../static-range.js');
  const work=[];
  const make=n=>{
    const b=new W.Buf();
    for(let i=0;i<n;i++)b.quad(...points.map(([x,y,z])=>[x+i%67,y,z+Math.floor(i/67)]),normal,unit,rgb);
    const geo=b.geo();
    weldStatic(geo,true,work);
    staticRange(new T.Mesh(geo,new T.MeshStandardMaterial()),'white',work);
    return geo;
  };
  const a=make(2600),expected=a.index.array.slice(),mapping=work[4],order=work[2];
  const b=make(1700);
  assert.equal(work[2],order);
  assert.equal(work[4],mapping);
  assert.notEqual(b.index.array.buffer,order.buffer);
  workArray(work,Uint16Array,expected.length).fill(0);
  assert.deepEqual(a.index.array,expected);
  assert(b.index.array.some(i=>i>0));
});

test('uploaded private buffers are discarded immediately without detaching a neighbour',()=>{
  const b=new W.Buf();
  for(let i=0;i<1200;i++)emit(b);
  const attr=b.geo().attributes.position;
  const saved=attr.array.buffer;
  attr.onUploadCallback();
  assert.equal(attr.count,4800);
  assert.equal(attr.array.length,0);
  if(saved.transferToFixedLength)assert.equal(saved.byteLength,0);
  const shared=new Uint16Array(16384);
  shared.fill(77);
  attr.array=shared.subarray(0,8192);
  attr.onUploadCallback();
  assert.equal(shared.at(-1),77);
});

test('opposite trim tiles independently cull for camera and sun after upload',()=>{
  const d=closeDetails(),scene=new T.Scene(),metal=new T.MeshStandardMaterial();
  for(const x of [-46,46]){
    const batch=d.batch('metal',x,18,W.Buf);
    for(let i=0;i<3500;i++){
      const h=i%10;
      batch.quad([x,h,18],[x+.4,h,18],[x+.4,h+.2,18],[x,h+.2,18],normal,unit,rgb);
      if(i<330)d.box('metal',x,h,18,.04,.3,.06,rgb,0,0,0);
    }
  }
  d.flush(scene,{metal},()=>true);
  const [p,a,q,b]=scene.children;
  assert.equal(a.geometry,b.geometry);
  const camera=new T.PerspectiveCamera(40,1,.1,130),sun=new T.OrthographicCamera(-15,15,15,-15,.1,130);
  for(const m of [a,b])for(const attr of [m.instanceMatrix,m.instanceColor])attr.onUploadCallback();
  for(const m of [p,q])for(const attr of [m.geometry.index,...Object.values(m.geometry.attributes)])attr.onUploadCallback();
  for(const dir of [-1,1,-1]){
    for(const [eye,x] of [[camera,dir*46],[sun,-dir*46]]){
      eye.position.set(x,5,59);eye.updateMatrixWorld();
    }
    d.update(camera,230);
    for(const [m,side] of [[p,-1],[a,-1],[q,1],[b,1]]){
      const count=()=>m.isInstancedMesh?m.count:m.geometry.drawRange.count;
      const all=m.isInstancedMesh?330:21000;
      m.onBeforeShadow(null,m,camera,sun);
      assert.equal(count(),dir!==side?all:0);
      m.onAfterShadow();
      m.onBeforeRender(null,scene,camera);
      assert.equal(count(),dir===side?all:0);
      m.onAfterRender();
      assert.equal(a.count,330);
      assert.equal(b.count,330);
      assert.equal(a.geometry.drawRange.count,Infinity);
    }
  }
});
