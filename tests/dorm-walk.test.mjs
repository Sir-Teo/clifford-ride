import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {MeshStandardMaterial} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {dormLift,dormBlocked} from '../academy-dorms.js';
import {lowerWestY} from '../academy-site.js';
import {dormWalk} from '../dorm-walk.js';

W.setData(data);W.prepRoads();
for(const compact of [true,false])test('Photo 2 path meets the closed gate and arcade in '+(compact?'compact':'full'),()=>{
  const noop=()=>{},walls=[],batches={},canvases=[];
  const boxes=[];
  let beams=0,cylinders=0;
  const canvas=new Proxy({},{get:(o,k)=>o[k]??noop});
  const site={...W,compact,mats:{white:new MeshStandardMaterial({vertexColors:true})},
    cv:(w,h)=>{canvases.push([w,h]);return [{},canvas]},tx:c=>c,
    buf:m=>batches[m]??=new W.Buf(),solid:(...p)=>walls.push(p),
    box:(...args)=>boxes.push(args),cyl:(m,x,y,z,r,h,c,n)=>cylinders+=4*n,beam:()=>beams++};
  dormWalk(site);
  assert.deepEqual(canvases,[[512,512],[512,512]]);
  const mesh=batches.dormFlags,leaves=batches.vergeSprays;
  assert.ok(mesh.ni/3>1000&&mesh.ni/3<1800);
  assert.ok(leaves.ni/3>3500&&leaves.ni/3<7000);
  const count=(boxes.length+beams)*12+cylinders+Object.values(batches).reduce((n,b)=>n+b.ni/3,0);
  assert.ok(count<(compact?11200:12900));
  // The elbow pipe sits against the wall beside the hydrant. The pulls
  // are fixed to the first full-height bars either side of the joint.
  assert.ok(boxes.some(([m,x,y,z,w,h,d,c])=>c==='#914c42'&&d>.8&&x>261.3&&z> -12));
  const pulls=boxes.filter(([m,x,y,z,w,h,d,c])=>c==='#717672'&&h>.4);
  assert.equal(pulls.length,2);
  for(const [m,x,y,z] of pulls)assert.ok(boxes.some(([M,X,Y,Z,w,h])=>Z===z&&X<x&&h>1.8));
  // At the branch the uninterrupted outer two tiles remain pink.
  const rows=new Map();
  for(let i=0;i<mesh.nv;i++){
    const x=mesh.P[3*i],z=mesh.P[3*i+2];
    if(Math.abs(x-268.32)>.001)continue;
    const tile=Math.round(mesh.U[2*i+1]*16);
    if(!rows.has(tile))rows.set(tile,new Set());
    rows.get(tile).add(mesh.C[4*i]);
  }
  assert.deepEqual([...rows.keys()].sort((a,b)=>a-b),[0,2,12,14]);
  assert.equal(rows.get(2).size,2);
  assert.deepEqual(rows.get(0),rows.get(14));
  assert.equal(dormLift(269.91,-15.6,W.ground),.057);
  assert.equal(dormLift(269.91,-15.97,W.ground),0);
  const seam=[],colours=new Set();
  for(let i=0;i<mesh.nv;i++){
    const [x,y,z]=mesh.P.subarray(3*i,3*i+3);
    if(z===-53)seam.push(x);
    const end=z>=-15.5201;
    if(end)assert.ok(z<=-13.5999&&x>261.11&&x<305.29);
    const blend=Math.min(1,Math.max(0,(-48-z)/5));
    const expected=(1-blend)*(W.ground(x,z)+.057)+blend*lowerWestY;
    assert.ok(Math.abs(y-expected)<.0001);
    colours.add(mesh.C[4*i]);
  }
  assert.ok(Math.abs(Math.max(...seam)-Math.min(...seam)-3.9)<.0001);
  assert.equal(colours.size,2);
  const clear=(x,z)=>walls.every(([u,v,w,d])=>
    Math.hypot(Math.max(0,Math.abs(u-x)-w/2),Math.max(0,Math.abs(v-z)-d/2))>.41);
  assert.ok(!clear(261.12,-14.56));
  for(let x=262;x<305;x+=.13){
    assert.equal(dormLift(x,-14.56,W.ground),.057);
    assert.ok(clear(x,-14.56));
  }
  for(let z=-53;z< -15.52;z+=.125){
    const f=Math.min(1,(-15.52-z)/11.2),x=268.56+5.61*f*f*(3-2*f);
    const y=W.ground(x,z)+dormLift(x,z,W.ground);
    assert.ok(clear(x,z)&&dormBlocked({x,z,k:0}));
    if(z===-53)assert.ok(Math.abs(y-lowerWestY)<1e-5);
    if(z>=-48)assert.equal(dormLift(x,z,W.ground),.057);
  }
  assert.equal(dormLift(274.17,-53.1,W.ground),0);
  assert.equal(dormLift(265,-38,W.ground),0);
});
