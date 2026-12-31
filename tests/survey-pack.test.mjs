import assert from 'node:assert/strict';
import test from 'node:test';
import {gzipSync} from 'node:zlib';
import data from '../data/world.json' with {type:'json'};
import {packSurvey} from '../tools/pages/survey.mjs';
import {readSurvey} from '../survey-items.js';

test('the complete Pages survey preserves every source field and row in order',async()=>{
  const original=JSON.stringify(data);
  const file=await packSurvey(data);
  assert.equal(JSON.stringify(data),original);
  assert.ok(file.length<gzipSync(original).length);
  const stream=new ReadableStream({start(controller){
    for(let i=0;i<file.length;i+=4093)controller.enqueue(file.subarray(i,i+4093));
    controller.close();
  }});
  const restored=await readSurvey(stream);
  assert.deepEqual(restored,data);
  assert.equal(JSON.stringify(restored),original);
});

const sample={
  terrain:{nx:3,nz:2,h:[-56,108,1880,0,21,-56]},
  buildings:[[0,0,0,'祈福新邨',[32767,-32768,-32768,32767]]],
  roads:[[4,8,0,1,'学院路',[-30000,30000,30000,-30000]],[1,2,0,0,'',[5,4,-1,2]]],
  items:[[-32768,32767,255,-32768],[32767,-32768,0,32767]]
};

test('jumps wrap across the 16-bit boundary and offsets restart on each road',async()=>{
  const file=await packSurvey(sample);
  assert.deepEqual(await readSurvey(new Response(file).body),sample);
  await assert.rejects(readSurvey(new Response(file.subarray(0,-8)).body));
});

test('the build refuses changes in precision, coordinate range or grid dimensions',async()=>{
  await assert.rejects(packSurvey({...sample,items:[[0,0,256,0]]}));
  await assert.rejects(packSurvey({...sample,items:[[32768,0,0,0]]}));
  await assert.rejects(packSurvey({...sample,roads:[[0,0,0,0,'',[1.1,2]]]}));
  await assert.rejects(packSurvey({...sample,terrain:{...sample.terrain,nx:4}}),/elevation grid/);
});
