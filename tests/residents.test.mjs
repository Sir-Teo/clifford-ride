import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {residents,resident,savedResident,saveResident} from '../residents.js';

// The crowd's pack names every figure there is.
const bytes=gunzipSync(readFileSync(new URL('../models/folk/folk.bin',import.meta.url)));
const pack=JSON.parse(bytes.subarray(8,8+bytes.readUInt32LE(0)));

test('every resident has a figure, two names and a short line about them',()=>{
  assert.ok(residents.length>=12);
  for(const key of ['id','zh','en'])assert.equal(new Set(residents.map(r=>r[key])).size,residents.length);
  // One figure each, so no one meets their double in the list.
  assert.equal(new Set(residents.map(r=>r.model)).size,residents.length);
  for(const r of residents){
    assert.match(r.id,/^[a-z]+$/);
    assert.match(r.zh,/^[\u4e00-\u9fff]{2,6}$/);
    assert.ok(r.en.length<=20&&r.role.en.length<=44&&r.role.zh.length<=16,r.id);
    const w=pack.who.find(w=>w.id===r.model);
    assert.ok(w,r.model);
    for(const end of ['.bin','.webp','_n.jpg','_near.webp','_near_n.jpg'])assert.ok(existsSync(new URL('../models/folk/'+r.model+end,import.meta.url)),r.model+end);
    assert.ok(existsSync(new URL('../'+r.portrait,import.meta.url)),r.portrait);
    assert.equal(r.build,r.id==='kid'?'child':w.f?'woman':'man');
    // As tall as the figure's own record says.
    assert.ok(Math.abs(r.scale*w.height*(r.build==='child'?.79:1)-w.stature)<.02,r.id+' '+w.stature/w.height);
    // Children go on foot.
    assert.equal(r.drives,r.build!=='child');
  }
  assert.equal(residents.filter(r=>r.satchel).length,1);
});

test('the choice is remembered, and a bad or blocked memory falls back',t=>{
  const store=new Map(),previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const use=value=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value});
  t.after(()=>{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage});
  use({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)});
  assert.equal(savedResident(),residents[0].id);
  saveResident('dance');
  assert.equal(store.get('qf-resident'),'dance');
  assert.equal(savedResident(),'dance');
  store.set('qf-resident','nobody');
  assert.equal(savedResident(),residents[0].id);
  assert.equal(resident('nobody'),residents[0]);
  use({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
  saveResident('mum');
  assert.equal(savedResident(),residents[0].id);
});
