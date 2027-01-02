import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {packVehicles} from '../tools/pages/models.mjs';
import {readModel} from '../model-pack.js';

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
