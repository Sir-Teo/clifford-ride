import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {fixedArtwork,releaseSurfaceCopies} from '../texture-copies.js';
import {releasePaint} from '../static-paint.js';
import {IM,releaseTextureCopies} from '../world.js';

const canvas=()=>({width:768,height:128,getContext(){}});
const paint=()=>new T.CanvasTexture(canvas());
function scene(...materials){
  const s=new T.Scene();
  for(const material of materials)s.add(new T.Mesh(undefined,material));
  return s;
}

test('a registered map stays intact off camera and drops the canvas only after upload',()=>{
  const map=paint(),lamp=new T.MeshStandardMaterial({map,emissiveMap:map});
  const version=map.version;
  releaseSurfaceCopies({lamp},scene(lamp));
  assert.equal(map.image.width,768);
  assert.equal(map.version,version);
  assert.equal(map.onUpdate,releasePaint);
  map.onUpdate(map);
  assert.equal(map.image.width,1);
  assert.equal(map.onUpdate,null);
  assert.equal(lamp.emissiveMap,map);
  map.offset.y=.5;
  map.updateMatrix();
  assert.equal(map.version,version);
});

test('preserve canvases used by separate texture objects, including scene-only clones',()=>{
  const a=paint(),b=paint(),clone=a.clone(),other=new T.CanvasTexture(b.image);
  clone.repeat.x=2;clone.wrapS=T.RepeatWrapping;
  other.flipY=false;
  const twins=new T.MeshStandardMaterial({map:a,emissiveMap:b});
  releaseSurfaceCopies({twins},scene(twins,[new T.MeshBasicMaterial({map:clone}),
    new T.MeshBasicMaterial({map:other})]));
  for(const map of [a,b,clone,other])assert.equal(map.onUpdate,null);
});

test('exclude live instruments, lazy sign maps, existing callbacks and HTML images',()=>{
  const dial=paint(),empty=new T.Texture(),other=paint(),photo=new T.CanvasTexture({width:768,height:128});
  const hook=()=>{};
  other.onUpdate=hook;
  const sign={map:empty},surface={map:other,emissiveMap:photo};
  releaseSurfaceCopies({sign,surface},scene(sign,surface,new T.MeshBasicMaterial({map:dial})));
  assert.equal(dial.onUpdate,null);
  assert.equal(empty.onUpdate,null);
  assert.equal(other.onUpdate,hook);
  assert.equal(photo.onUpdate,null);
});

test('fixed model artwork includes explicitly marked plain textures and raw pixels',()=>{
  const map=new T.Texture(canvas());
  map.needsUpdate=true;
  const pixels=new Uint8Array(128*64*4);
  const normalMap=new T.DataTexture(pixels,128,64);
  normalMap.needsUpdate=true;
  fixedArtwork(map);
  fixedArtwork(normalMap);
  releaseSurfaceCopies({},scene(new T.MeshStandardMaterial({map,normalMap})));
  assert.equal(map.onUpdate,releasePaint);
  assert.equal(normalMap.image.data,pixels);
  normalMap.onUpdate(normalMap);
  assert.deepEqual(normalMap.image,{width:128,height:64,data:null});
  assert.equal(normalMap.onUpdate,null);
});

test('source photographs are released at the end of the compact build',()=>{
  const photo=IM.plaster=canvas();
  releaseTextureCopies(scene());
  assert.equal(photo.width,1);
  assert.equal(IM.plaster,undefined);
});
