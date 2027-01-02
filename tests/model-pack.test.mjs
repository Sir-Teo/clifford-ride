import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {residents} from '../residents.js';
import {packModel,packVehicles,packWalker} from '../tools/pages/models.mjs';
import {readModel,peopleSource} from '../model-pack.js';

for(const id of ['cars','scooter'])test(id+' keeps every mesh and every packed attribute',async()=>{
  const source=readFileSync(new URL('../models/'+id+'.json',import.meta.url));
  const model=JSON.parse(source);
  const file=await packVehicles(model);
  assert.ok(file.length<gzipSync(source).length);
  const {h,b}=await readModel(new Response(file));
  const expected=Buffer.from(model.data,'base64');
  assert.deepEqual(h,model.head);
  assert.equal(h.cars.length,id==='cars'?8:1);
  for(const {geo} of h.cars){
    assert.equal(geo.lod.length,id==='cars'?3:2);
    for(const [offset,count] of geo.lod){
      assert.deepEqual(new Uint16Array(b,offset,count),
        new Uint16Array(expected.buffer,expected.byteOffset+offset,count));
    }
  }
  assert.deepEqual(Buffer.from(b,0,expected.length),expected);
  await assert.rejects(readModel(new Response(file.subarray(0,-10))));
});

test('the compact walker preserves the detailed mesh, skin and both clip endpoints',async()=>{
  const index=JSON.parse(readFileSync(new URL('../models/people-index.json',import.meta.url)));
  const base=readFileSync(new URL('../models/people-base.bin',import.meta.url));
  const file=await packWalker(index,base);
  const {h,b,size}=await readModel(new Response(file));
  assert.equal(h.who.length,1);
  const [w]=h.who,source=index.who.find(p=>p.name==='male_adult_06');
  assert.equal(w.name,source.name);
  assert.equal(h.bones,index.bones);
  assert.equal(h.dur.idle,index.dur.idle);
  assert.equal(w.step,source.step);
  assert.equal(size,h.sizes[0]);
  assert.ok(file.length<gzipSync(base).length/4);
  const compare=([offset,count],[start,n],width=1)=>{
    assert.equal(count,n);
    assert.deepEqual(Buffer.from(b,offset,count*width),base.subarray(start,start+n*width));
  };
  for(const key of ['n','s','mn'])assert.deepEqual(w.geo[key],source.geo[key]);
  for(const key of ['p','nn','u'])compare(w.geo[key],source.geo[key],key==='nn'?1:2);
  assert.equal(w.geo.lod.length,1);
  compare(w.geo.lod[0],source.geo.lod[0],2);
  compare(w.j,source.j);
  compare(w.w,source.w);
  const stride=h.bones*12;
  for(const clip of ['walk','idle']){
    assert.deepEqual(h.clips[clip],index.clips[clip]);
    const [i,n]=h.clips[clip];
    assert.ok(w.anim[1]>=(i+n+1)*stride);
    compare([w.anim[0]+i*stride*2,(n+1)*stride],[source.anim[0]+i*stride*2,(n+1)*stride],2);
  }
});

test('every resident packs into one small file for the compact release',async()=>{
  const index=JSON.parse(readFileSync(new URL('../models/people-index.json',import.meta.url)));
  const packs=['base','extra'].map(n=>readFileSync(new URL('../models/people-'+n+'.bin',import.meta.url)));
  for(const {model} of residents){
    const source=index.who.find(p=>p.name===model),data=packs[source.part];
    const file=await packWalker(index,data,model),{h,b}=await readModel(new Response(file)),[w]=h.who;
    assert.equal(w.name,model);
    assert.ok(file.length<140e3,`${model} ${file.length}`);
    assert.deepEqual(Buffer.from(b,w.geo.p[0],w.geo.p[1]*2),data.subarray(source.geo.p[0],source.geo.p[0]+source.geo.p[1]*2));
  }
});

test('player and crowd share one lazy buffer and can recover after a partial download',async t=>{
  const read=peopleSource();
  const requests=[];
  t.mock.method(globalThis,'fetch',async path=>{
    requests.push(path);
    return path.endsWith('.json')?Response.json({sizes:[4]}):new Response(new Uint8Array(requests.length===2?1:4));
  });
  assert.deepEqual(requests,[]);
  await assert.rejects(read(),/Incomplete avatar pack/);
  const [player,crowd]=await Promise.all([read(),read()]);
  assert.equal(player.b,crowd.b);
  assert.equal((await read()).b,player.b);
  assert.equal(requests.length,4);
  assert.notEqual((await peopleSource()()).b,player.b);
});

for(const [part,id] of ['base','extra'].entries())test('all '+id+' crowd poses and meshes round-trip exactly',async()=>{
  const index=JSON.parse(readFileSync(new URL('../models/people-index.json',import.meta.url)));
  const src=readFileSync(new URL('../models/people-'+id+'.bin',import.meta.url));
  const file=await packModel({...index,part},src);
  const {h,b,size}=await readModel(new Response(file));
  assert.equal(size,index.sizes[part]);
  assert.deepEqual(h.who,index.who);
  assert.deepEqual(Buffer.from(b,0,size),src);
  assert.ok(file.length<gzipSync(src).length);
});
