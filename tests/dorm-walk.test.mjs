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
  const canvas=new Proxy({},{get:(o,k)=>o[k]??noop});
  const site={...W,compact,mats:{white:new MeshStandardMaterial({vertexColors:true})},
    cv:(w,h)=>{canvases.push([w,h]);return [{},canvas]},tx:c=>c,
    buf:m=>batches[m]??=new W.Buf(),solid:(...p)=>walls.push(p),
    box:noop,cyl:noop,beam:noop};
  dormWalk(site);
  assert.deepEqual(canvases,[[512,512],[512,512]]);
  const mesh=batches.dormFlags,leaves=batches.vergeSprays;
  assert.ok(mesh.ni/3>1000&&mesh.ni/3<1800);
  assert.ok(leaves.ni/3>3500&&leaves.ni/3<7000);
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
