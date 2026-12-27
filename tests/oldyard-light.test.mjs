import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,ShaderLib} from '../lib/three.module.min.js';
import {apronLight} from '../oldyard-surface.js';
import {makeYardPlatforms} from '../oldyard-platforms.js';
import {frame,gallery,galleryWidth} from '../oldyard-site.js';
import {lin,Buf} from '../world.js';

test('the east banner and red discs face the square and fit over the two front piers',()=>{
  const signs=[];
  makeYardPlatforms({ground:()=>18,mats:{},night:[],box(){},solid(){},lin,
    sign:(...q)=>signs.push(q),buf:()=>new Buf()});
  assert.equal(signs.length,3);
  const {s,c,yaw}=frame(gallery[1],gallery[2]);
  const [x,z]=gallery[1];
  for(const [text,X,y,Z,a,w,h] of signs){
    assert.equal(a,yaw+Math.PI);
    const v=(Z-z)*c-(X-x)*s+galleryWidth/2;
    if(text){
      assert.ok(v<0&&v>-.03&&y>26.45&&w>7);
    }else{
      assert.ok(v>.48&&v<.51);
      assert.ok(y>20&&y<21&&w===h);
    }
  }
});

test('apron retains its patch shader and responds to the existing ceiling lamps',()=>{
  const material=new MeshStandardMaterial(),mats={};
  material.onBeforeCompile=s=>{s.fragmentShader+='\n// paving';};
  apronLight({material},mats);
  mats.yardLamp={emissiveIntensity:.05};
  const shader={...ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/paving/);
  assert.doesNotMatch(shader.fragmentShader,/NaN|Infinity/);
  assert.equal(shader.uniforms.yardGlow.value,.05);
  mats.yardLamp.emissiveIntensity=1.42;
  assert.equal(shader.uniforms.yardGlow.value,1.42);
});
