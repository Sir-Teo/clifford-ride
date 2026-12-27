import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,ShaderLib} from '../lib/three.module.min.js';
import {apronLight} from '../oldyard-surface.js';
import {makeYardPlatforms} from '../oldyard-platforms.js';
import {gardenAxis,gardenHeight} from '../oldyard-west.js';
import {frame} from '../oldyard-site.js';
import {lin,Buf} from '../world.js';

test('the garden banner, height marker and two red discs face west towards 学院路',()=>{
  const signs=[];
  makeYardPlatforms({ground:()=>18,mats:{},night:[],box(){},solid(){},lin,
    sign:(...q)=>signs.push(q),buf:()=>new Buf()});
  assert.equal(signs.length,4);
  const {s,c,yaw,L}=frame(...gardenAxis),[x,z]=gardenAxis[0];
  const discs=[];
  for(const [text,X,y,Z,a,w,h] of signs){
    assert.ok(a===yaw&&Math.sin(a)<-.97&&X>259&&X<263);
    const v=(Z-z)*c-(X-x)*s,u=(X-x)*c+(Z-z)*s;
    if(y>gardenHeight-1){
      assert.ok(v>2.97&&Math.abs(u-L/2)<.01);
      if(text)assert.ok(w>12&&y>gardenHeight);
      else assert.ok(w===h&&y<gardenHeight);
    }else{
      assert.ok(v>2.7&&v<2.73);
      assert.ok(y>20&&y<21&&w===h);
      discs.push(u);
    }
  }
  assert.equal(discs.length,2);
  assert.ok(Math.abs(discs[1]-discs[0]-11.9)<.01);
});

test('apron retains its patch shader and responds to the existing ceiling lamps',()=>{
  const material=new MeshStandardMaterial(),mats={};
  material.onBeforeCompile=s=>{s.fragmentShader+='\n// paving';};
  apronLight({material},mats);
  mats.yardLamp={emissiveIntensity:.05};
  const shader={...ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/paving/);
  assert.match(shader.fragmentShader,/float joint=/);
  assert.doesNotMatch(shader.fragmentShader,/NaN|Infinity/);
  assert.equal(shader.uniforms.yardGlow.value,.05);
  mats.yardLamp.emissiveIntensity=1.42;
  assert.equal(shader.uniforms.yardGlow.value,1.42);
});
