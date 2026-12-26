import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {bakeFuhua,fuhuaLighting} from '../fuhua-light.js';
import {streetLighting} from '../street-lighting.js';
import {wetRoads} from '../wet-road.js';

W.setData(data);

test('east bridge blue spill gives way to warm lamps with a dark map border',()=>{
  const {width,height,data}=bakeFuhua(W.ground).image;
  assert.equal(data.byteLength,65536);
  let peak=0;
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const index=(i+j*width)*4;
    const x=552+(i+.5)*96/width,z=-904+(j+.5)*128/height;
    const grade=16+24*data[index+3]/255;
    assert.ok(Math.abs(grade-W.ground(x,z))<.048);
    const value=Math.max(data[index],data[index+1],data[index+2]);
    if(!i||!j||i===width-1||j===height-1)assert.equal(value,0);
    peak=Math.max(peak,value);
  }
  assert.ok(peak<255&&peak>90);
  const sample=(x,z)=>{
    const i=Math.floor((x-552)*width/96),j=Math.floor((z+904)*height/128);
    return data.slice((i+j*width)*4,(i+j*width)*4+3);
  };
  for(const z of [-859,-819]){
    const [r,g,b]=sample(599,z);
    assert.ok(r>g&&g>b*2);
  }
  for(const x of [575,589,599,609,630]){
    const [r,g,b]=sample(x,-838);
    assert.ok(b>r*1.4&&b>g&&b>40);
  }
});

test('one local texture and dimmer survive the traffic, rain and palm hooks',()=>{
  const mat=()=>new T.MeshStandardMaterial();
  const road=mat(),trunk=mat(),leaf=mat(),shrub=mat();
  const mats={road,terrain:mat(),plain:mat(),metal:mat(),flatpaint:mat()};
  for(const name of ['lane','pave','kerb','paint','iron','crack'])mats[name]=mat();
  streetLighting([],[552,648,-904,-776],W.ground,mats,[]);
  const light=fuhuaLighting(mats,W.ground);
  light.palms({hi:[[null,trunk],[null,leaf]],mid:[[null,trunk],[null,leaf]]},[[null,shrub]]);
  wetRoads(mats,{value:.5},{value:0});
  let field,level;
  for(const material of [...Object.values(mats),trunk,leaf,shrub]){
    const shader={...T.ShaderLib.standard,uniforms:{}};
    material.onBeforeCompile(shader);
    const {fuField,fuLevel}=shader.uniforms;
    field??=fuField;level??=fuLevel;
    assert.ok(field.value.isDataTexture);
    assert.equal(fuField,field);assert.equal(fuLevel,level);
    assert.equal(shader.fragmentShader.split('uniform sampler2D fuField').length,2);
    assert.ok(shader.vertexShader.includes('fuPos=instanceMatrix*fuPos'));
    assert.ok(shader.fragmentShader.includes('irradiance+=pool.rgb'));
    if(material===road)for(const key of ['streetField','beamCount','roadWetness'])assert.ok(key in shader.uniforms);
  }
  for(const n of [0,.35,1,0]){
    light.setLevel(n);
    assert.equal(level.value,n);
  }
});
