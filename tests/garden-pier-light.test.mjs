import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin} from '../world.js';
import {ShaderLib} from '../lib/three.module.min.js';
import {gardenGate} from '../garden-gate.js';

test('each tiled pier follows the glass above it with the same night control',()=>{
  const mats={},night=[],cells={};
  gardenGate({x:214,z:-506,dx:.8,dz:-.6,ground:()=>12,buf:m=>cells[m]??=new Buf(),
    box:()=>{},lin,night,mats,walls:[]});
  const shader={...ShaderLib.standard,uniforms:{}};
  mats.gateTile.onBeforeCompile(shader);
  const {globeLevel,leftGlobe,rightGlobe}=shader.uniforms;
  assert.equal(globeLevel.value,0);
  assert.equal(night.length,1);
  const [[glass,strength]]=night;
  for(const t of [.35,1,0]){
    glass.emissiveIntensity=strength*t;
    assert.equal(globeLevel.value,strength*t);
  }
  const {nv,P}=cells.gateGlobe;
  const centres=[leftGlobe.value,rightGlobe.value];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    const radius=Math.min(...centres.map(p=>Math.hypot(x-p.x,y-p.y,z-p.z)));
    assert.ok(Math.abs(radius-.143)<.00004);
  }
  assert.equal(mats.gateTile.opacity,1);
  assert.equal(mats.gateTile.transparent,false);
});
