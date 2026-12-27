import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,Texture,ShaderLib} from '../lib/three.module.min.js';
import {weather} from '../world.js';
import {litGateBox,gateLetters} from '../gate-lighting.js';

test('gate plaster keeps the weather shader and shares its maps with a single dark-by-day material',()=>{
  const night=[],boxes=[],mats={plain:weather(new MeshStandardMaterial({
    map:new Texture(),normalMap:new Texture(),vertexColors:true
  }),2)};
  const pavement=mats.gateStone=new MeshStandardMaterial();
  const base=16.05;
  const box=litGateBox({mats,night,box:(...args)=>boxes.push(args)},base);
  const dims=[-139,base,-529,4.6,13.5,4.6,'#fffdf6'];
  box('plain',...dims);
  box('metal',...dims);
  assert.deepEqual(boxes,[['mainGateStone',...dims],['metal',...dims]]);
  const stone=mats.mainGateStone;
  assert.equal(mats.gateStone,pavement);
  assert.notEqual(stone,mats.plain);
  for(const key of ['map','normalMap'])assert.equal(stone[key],mats.plain[key]);
  assert.equal(mats.plain.emissive.getHex(),0);
  assert.equal(stone.emissiveIntensity,0);
  assert.equal(night.length,1);
  assert.equal(night[0][0],stone);
  assert.ok(night[0][1]>0&&night[0][1]<1);
  const {r,g,b}=stone.emissive;
  assert.ok(r>g&&g>b&&b>0);
  const shader={...ShaderLib.standard,uniforms:{}};
  stone.onBeforeCompile(shader);
  assert.equal(shader.uniforms.gateBase.value,base);
  assert.match(shader.vertexShader,/vP=position/);
  assert.match(shader.fragmentShader,/varying vec3 vNo/);
  assert.match(shader.fragmentShader,/totalEmissiveRadiance\*=diffuseColor.rgb\*wash/);
});

test('legends retain a shaded edge behind the gold at either canvas scale',()=>{
  for(const [text,serif] of [['祈　福　新　邨',false],['CLIFFORD ESTATES',true]]){
    const sign=gateLetters(text,serif);
    assert.ok(sign.glow>1);
    for(const k of [44,110]){
      const g={strokeText:(s,x)=>{assert.equal(s,text);assert.equal(x,4.5*k)}};
      sign.draw(g,9*k,k);
      assert.equal(g.globalCompositeOperation,'destination-over');
      assert.ok(g.lineWidth>1&&g.lineWidth<.06*k);
    }
  }
});
