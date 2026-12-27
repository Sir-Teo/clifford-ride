import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,ShaderLib} from '../lib/three.module.min.js';
import {wetRoads} from '../wet-road.js';
import {gardenReceiver} from '../garden-lighting.js';

test('garden paving shares the street rain field while the west dome shelters its floor',()=>{
  const mats={},night=[],wet={value:1},clock={value:0};
  for(const k of ['road','parkStone','gateStone','hedgeFlags','lakeKerb','lakePave']){
    mats[k]=new MeshStandardMaterial({vertexColors:true});
    if(k!=='road'&&k!=='gateStone')gardenReceiver(mats[k],night,.5);
  }
  wetRoads(mats,wet,clock);
  let field;
  for(const [k,m] of Object.entries(mats)){
    const s={...ShaderLib.standard,uniforms:{}};
    m.onBeforeCompile(s);
    field??=s.uniforms.rainField;
    assert.equal(s.uniforms.rainField,field);
    assert.equal(s.uniforms.roadWetness,wet);
    assert.equal(s.uniforms.rainClock,clock);
    assert.equal(s.fragmentShader.includes('distance(vRainXZ,vec2(283.,768.))'),k.startsWith('lake'));
    if(night.some(([receiver])=>m===receiver))assert.match(s.fragmentShader,/vColor.a\*diffuseColor.rgb/);
  }
});
