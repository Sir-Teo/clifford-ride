import test from 'node:test';
import assert from 'node:assert/strict';
import {wallGap,crownSize,growStreetCrowns} from '../street-canopy.js';

const road=[[0,-50],[0,50],{c:7,w:6}],path=[[20,-50],[20,50],{c:9,w:2}];
const row=(...a)=>{const m=new Float32Array(a.length*16);a.forEach((t,i)=>{m[i*16]=m[i*16+5]=m[i*16+10]=t.s;m[i*16+12]=t.x;m[i*16+14]=t.z});return {a,m}};
const house=[[6,-5],[12,-5],[12,5],[6,5]];

test('roadside trees grow to the street view size, clear of the walls',()=>{
  const o=row({x:4,z:20,s:1},{x:4,z:0,s:1},{x:40,z:0,s:1},{x:20,z:0,s:1},{x:4,z:10,s:1,crown:2});
  assert.equal(growStreetCrowns(o,()=>[road,path],()=>[house]),2);
  assert.ok(o.m[0]*3.3>4.2&&o.m[0]*3.3<5.5&&o.m[5]*7.1>9);
  assert.ok(o.m[16]*3.3<=Math.max(3.3,2.36));
  for(const i of [2,3,4])assert.equal(o.m[i*16],1);
  assert.equal(o.m[12],4);
});
test('the gap to a wall is the nearest point of its outline',()=>{
  assert.equal(wallGap(4,0,[house]),2);
  assert.equal(wallGap(-40,0,[house]),9);
  assert.equal(crownSize({x:0,z:0,s:1,azimuth:0},1,9),null);
  assert.equal(crownSize({x:0,z:0,s:1},7,9),null);
});
