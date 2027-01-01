import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import {compactSite} from '../landmarks.js';
import {plateSheet} from '../fittings.js';
import {tintPaint} from '../models.js';
import {releasePaint} from '../static-paint.js';
import {releasePixels} from '../texture-copies.js';

// Track actual first-use dimensions without allocating browser canvases.
function drawing(t){
  const before=globalThis.document;
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document});
  const sizes=[],noop=()=>{},gradient=()=>({addColorStop:noop});
  globalThis.document={createElement(name){
    assert.equal(name,'canvas');
    let pen;
    const canvas={getContext(){
      if(!pen){
        sizes.push([canvas.width,canvas.height]);
        pen=new Proxy({canvas,createRadialGradient:gradient,createLinearGradient:gradient,
          measureText:()=>({width:30}),getImageData:()=>({data:new Uint8ClampedArray(4)})},
          {get:(p,key)=>p[key]??noop});
      }
      return pen;
    }};
    return canvas;
  }};
  return sizes;
}

test('paint signs on demand, promote once nearby and keep the emissive texture at night',t=>{
  const sizes=drawing(t),scene=new T.Scene(),{sign}=compactSite(scene);
  const {material:m}=sign('祈福',50,1,-50,0,5,1,{pixelsPerMetre:120});
  const texture=m.map;
  assert.equal(texture,m.emissiveMap);
  assert.equal(sizes.length,0);
  let disposed=0;
  texture.addEventListener('dispose',()=>disposed++);
  const render=x=>m.onBeforeRender(null,scene,{position:{x,y:1,z:-50}});
  render(500);
  assert.deepEqual(sizes,[[70,14]]);
  texture.onUpdate(texture);
  assert.equal(texture.image.width,1);
  render(400);
  render(53);
  assert.deepEqual(sizes,[[70,14],[600,120]]);
  assert.equal(disposed,1);
  texture.onUpdate(texture);
  m.emissiveIntensity=1;
  render(52);
  render(500);
  assert.equal(m.emissiveMap,texture);
  assert.equal(sizes.length,2);
});

test('the two vehicle plate resolutions retain the same UV layout',t=>{
  const sizes=drawing(t);
  for(const compact of [true,false])assert.equal(plateSheet(compact).flipY,false);
  assert.deepEqual(sizes,[[640,640],[1024,1024]]);
});

test('draw facade channels at upload resolution, sharing the metal and roughness masks',t=>{
  const sizes=drawing(t);
  for(const key of ['road','worn','tile','pave','bark','grass','plaster'])
    W.IM[key]={n:1,image:{width:1,height:1}};
  W.makeMaterials();
  assert.ok(!sizes.some(([w,h])=>w*h>1536**2));
  for(const name of ['old','mid','hi','villa','city','civic','hosp','glass']){
    const {map,normalMap,roughnessMap,metalnessMap,emissiveMap}=W.mats[name];
    assert.equal(metalnessMap,roughnessMap);
    for(const [texture,size] of [[map,1024],[normalMap,512],[roughnessMap,512],[emissiveMap,512]]){
      assert.equal(texture.image.width,size);
      assert.equal(texture.image.height,size);
      assert.equal(texture.onUpdate,texture.isDataTexture?releasePixels:releasePaint);
    }
  }
});

test('stock tint decoders share shader programs but distinct custom hooks stay separate',()=>{
  const scene=new T.Scene(),keys=[];
  for(const [i,name] of ['normalA','normalB','customA','customB','override'].entries()){
    const m=W.mats[name]=new T.MeshStandardMaterial({vertexColors:true});
    if(i===2||i===3)m.onBeforeCompile=s=>{s.uniforms.offset={value:i}};
    if(i===4)m.customProgramCacheKey=()=>'custom';
    keys.push(m);
    W.buf(name,0,0).quad([0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],
      [[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
  }
  W.flush(scene);
  const ids=keys.map(m=>m.customProgramCacheKey());
  assert.equal(ids[0],ids[1]);
  assert.equal(new Set(ids).size,4);
});

test('stock vehicle paint shares a key without merging moving lamps or custom cutouts',()=>{
  const paint=(moving=false,cutout=false)=>{
    const m=new T.MeshStandardMaterial({vertexColors:true});
    if(cutout)m.onBeforeCompile=s=>{s.fragmentShader+='\n// wheel opening'};
    return tintPaint(m,moving).customProgramCacheKey();
  };
  assert.equal(paint(),paint());
  assert.notEqual(paint(),paint(true));
  assert.notEqual(paint(),paint(false,true));
});

test('a gate sheet no building wears gives up its pixels, and a worn one keeps them',async()=>{
  const T=await import('../lib/three.module.min.js'),W=await import('../world.js');
  const canvas=()=>({width:64,height:64,getContext(){}});
  const relief=()=>new T.DataTexture(new Uint8Array(8),2,2,T.RGFormat);
  const before={...W.mats};
  W.mats.fence=new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas()),normalMap:relief()});
  W.mats.old=new T.MeshStandardMaterial({map:new T.CanvasTexture(canvas()),normalMap:relief()});
  const scene=new T.Scene();
  scene.add(new T.Mesh(new T.BoxGeometry(),W.mats.old));
  W.releaseUnworn(scene);
  assert.equal(W.mats.fence.map.image.width,1);
  assert.equal(W.mats.fence.normalMap.image.data,null);
  assert.equal(W.mats.old.map.image.width,64);
  assert.ok(W.mats.old.normalMap.image.data);
  for(const k of ['fence','old'])if(before[k])W.mats[k]=before[k];else delete W.mats[k];
});
