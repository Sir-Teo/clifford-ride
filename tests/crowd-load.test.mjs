import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene} from '../lib/three.module.min.js';
import {loadPeople} from '../assets.js';
import {loadPicture,dropPicture} from '../texture-copies.js';

const pack=JSON.parse(readFileSync(new URL('../models/people-index.json',import.meta.url)));
function simulate(t,missing){
  const previous=globalThis.Image;
  t.after(()=>{if(previous)globalThis.Image=previous;else delete globalThis.Image});
  globalThis.Image=class{
    set src(path){
      if(missing.test(path))this.onerror();
      else this.onload();
    }
  };
  t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../'+path,import.meta.url))));
  t.mock.method(console,'warn',()=>{});
}

test('missing pedestrian textures leave both mesh levels of the other people usable',async t=>{
  simulate(t,/male_adult_11_n\.jpg|business_male_06\.webp/);
  const scene=new Scene();
  const {who}=await loadPeople(scene,false,24,false);
  assert.equal(who.length,11);
  assert.equal(scene.children.length,22);
  assert.ok(who.some(w=>w.kid));
  for(const w of who)for(const {m} of w.lod){
    assert.ok(m.material.map&&m.material.normalMap);
    assert.ok(m.geometry.attributes.sj);
  }
  // Any resident can now be played, so every figure's pictures are shared
  // and kept. Let go of them, or the next test finds none missing.
  for(const {name} of pack.who)for(const end of ['.webp','_n.jpg'])dropPicture('./models/'+name+end);
});

test('incomplete adult groups keep the built-in crowd without adding partial batches',async t=>{
  simulate(t,/female/);
  const scene=new Scene();
  await assert.rejects(loadPeople(scene,true,24,false));
  assert.equal(scene.children.length,0);
});

test('the rider on foot shares the pictures of the same figure in the crowd',async t=>{
  simulate(t,/^$/);
  const path='./models/male_adult_06.webp';
  assert.equal(await loadPicture(path),await loadPicture(path));
  const {who}=await loadPeople(new Scene(),true,24,false);
  const source=await loadPicture(path);
  assert.ok(who.some(w=>w.lod[0].m.material.map.source===source));
});
