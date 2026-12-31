import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,ShaderLib,Texture} from '../lib/three.module.min.js';
import {pitch,trackPaint} from '../school-sports.js';

function paint(){
  const marks=[],radii=[];
  let fills=0;
  const g=new Proxy({
    roundRect(x,z,w,d,r){radii.push(r)},
    fillRect(x,z,w,d){
      fills++;
      if(radii.length&&!this.clipped)marks.push([x,z,w,d]);
    },
    clipped:false,
    clip(){this.clipped=true}
  },{get:(o,k)=>o[k]??(()=>{})});
  pitch(g,93,173);
  return {marks,radii,fills};
}

test('Track wear stays on the west rubber and concentrates near the sprint start',()=>{
  const {marks,radii,fills}=paint();
  assert.deepEqual(marks,paint().marks);
  assert.ok(fills<20000,fills);
  const lane=radii[0]-radii[1],lanes=Array(8).fill(0);
  let start=0;
  for(const [x,z,w,d] of marks){
    const i=Math.floor(x/lane);
    assert.ok(i>=0&&i<8&&x+w<(i+1)*lane);
    assert.ok(z>18&&z+d<155);
    if(Math.abs(z-46.5)<3)start++;
    lanes[i]++;
  }
  assert.ok(lanes.every(n=>n>30));
  assert.ok(start>marks.length*.25);
});

test('Sprint marks share one material and the number edges keep a continuous sampling footprint',()=>{
  const material=new MeshStandardMaterial(),atlas=new Texture();
  let allocations=0;
  trackPaint({material},{
    cv(w,h){
      assert.equal(w*h,384*64);
      allocations++;
      return [{},{fillText(){},clearRect(){}}];
    },
    tx:()=>atlas
  });
  const shader={...ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  assert.equal(allocations,1);
  assert.deepEqual(Object.keys(shader.uniforms),['trackDigits']);
  const fragment=shader.fragmentShader;
  const dx=fragment.indexOf('dFdx(trackPoint)'),branch=fragment.indexOf('if(sideM');
  assert.ok(dx>0&&dx<branch);
  assert.match(fragment,/textureGrad\(trackDigits,uv,px\*rate,py\*rate\)/);
  assert.match(fragment,/trackPoint\.x<0\.&&startM/);
  assert.ok(!fragment.includes('texture2D(trackDigits'));
  material.dispose();
});
