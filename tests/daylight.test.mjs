import test from 'node:test';
import assert from 'node:assert/strict';
import {DirectionalLight,Vector3} from '../lib/three.module.min.js';
import {fitSunShadow} from '../daylight.js';

test('school and map depth bias stays below a texel at either resolution',()=>{
  const {shadow}=new DirectionalLight();
  for(const width of [2048,4096]){
    shadow.mapSize.setScalar(width);
    for(const radius of [500,1100,2000]){
      fitSunShadow(shadow,radius,5200);
      const c=shadow.camera,texel=2*radius/width;
      const depth=-shadow.bias*(c.far-c.near);
      assert.ok(depth>.35*texel&&depth<.65*texel);
      assert.ok(shadow.normalBias>=texel&&shadow.normalBias<=1.25*texel);
      if(radius===500&&width===4096)assert.ok(depth<.13&&shadow.normalBias<.29);
      const corner=new Vector3(radius,-radius,-5200).applyMatrix4(c.projectionMatrix);
      assert.ok(corner.distanceTo(new Vector3(1,-1,1))<1e-6);
    }
  }
});

test('switching from the balcony to the bike resets shadow depth even with the same width',()=>{
  const {shadow}=new DirectionalLight();
  shadow.mapSize.setScalar(4096);
  fitSunShadow(shadow,500,5200);
  for(const [radius,far] of [[125,560],[68,560],[68,420],[68,560]]){
    fitSunShadow(shadow,radius,far);
    const c=shadow.camera;
    assert.equal(c.far,far);
    assert.equal(c.near,1);
    assert.equal(shadow.normalBias,.045);
    assert.equal(shadow.bias,-.0004);
    const back=new Vector3(0,0,-far).applyMatrix4(c.projectionMatrix);
    assert.ok(Math.abs(back.z-1)<1e-6);
  }
});

test('the compact shadow map clears level ground at any sun height',()=>{
  const {shadow}=new DirectionalLight();
  shadow.mapSize.setScalar(1024);
  fitSunShadow(shadow,68,420);
  const texel=136/1024;
  // A soft edge reaches almost two texels. Over that distance the depth of
  // level ground changes by this much as seen from the sun.
  for(const degrees of [10,30,43,48]){
    const e=degrees*Math.PI/180;
    const clear=shadow.normalBias/Math.sin(e)-shadow.bias*419;
    assert.ok(clear>1.5*texel/Math.tan(e)-.01,degrees+': '+clear);
  }
  assert.ok(shadow.normalBias<.2);
});
