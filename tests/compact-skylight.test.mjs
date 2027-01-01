import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {setSkylight,skylit} from '../compact-skylight.js';

const compile=m=>{
  const s={uniforms:{},vertexShader:'',fragmentShader:'void main(){\n#include <lights_fragment_maps>\n}'};
  m.onBeforeCompile(s);
  return s;
};

test('plain compact walls share six sky colours without a texture or a second shader',()=>{
  const a=skylit(new T.MeshLambertMaterial()),b=new T.MeshLambertMaterial();
  b.onBeforeCompile=s=>{s.fragmentShader+='// windows'};
  b.customProgramCacheKey=()=>'windows';
  const s=compile(a),t=compile(skylit(b));
  assert.equal(s.uniforms.skyFaces,t.uniforms.skyFaces);
  assert.equal(b.customProgramCacheKey(),'windows/sky');
  assert.match(t.fragmentShader,/\/\/ windows/);
  assert.match(s.fragmentShader,/irradiance\+=PI[\s\S]*#include <lights_fragment_maps>/);
  for(const [open,close] of ['()','{}','[]'])
    assert.equal(s.fragmentShader.split(open).length,s.fragmentShader.split(close).length);
});

test('sky colours stay positive and close to neutral in morning shade',()=>{
  const faces=compile(skylit(new T.MeshLambertMaterial())).uniforms.skyFaces.value;
  for(const rain of [0,1])for(const time of [0,1,2]){
    setSkylight(time,rain,[.76,.7,1][time]*(1+.22*rain));
    for(const c of faces)assert.ok(Math.min(c.x,c.y,c.z)>0);
    // Paving below, not lawn: the soffit is never greener than it is red by day.
    if(time<2)assert.ok(faces[3].y<=faces[3].x,`${time} ${rain}`);
  }
  setSkylight(0,0,.76);
  const full=faces[2].clone();
  setSkylight(0,0,.38);
  assert.ok(Math.abs(faces[2].x/full.x-.5)<1e-9);
});
