import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {makePost} from '../post.js';

for(const compact of [false,true])test('outdoor lighting resumes when the street reappears, compact='+compact,()=>{
  const camera=new PerspectiveCamera(65,1.5,.035,900),sun=new Vector3(0,.15,-1).normalize();
  const scene=new Scene();
  let draws=0,last;
  const renderer={
    info:{autoReset:true,reset(){draws=0}},
    setRenderTarget(){},
    getDrawingBufferSize:size=>size.set(780,520),
    render(s){
      draws++;
      if(s!==scene){
        const u=s.children[0].material.uniforms;
        if(u.bl)last=[u.bl.value,u.showers.value,u.shaftWeight.value];
      }
    }
  };
  const post=makePost(renderer,camera,false,{compact});
  post.size();
  post.out.showers.value=true;
  post.out.dayAir.value=1;
  post.render(scene,sun);
  const street=last,wet=draws;
  assert.equal(!!street[0],!compact);
  assert.ok(street[1]&&street[2]>0);
  for(let i=0;i<2;i++){
    post.render(scene,sun,true);
    assert.equal(draws,5,'main, ambient occlusion, two blurs, final colour');
    assert.deepEqual(last,[null,false,0]);
    assert.equal(post.out.showers.value,true);
    assert.equal(renderer.info.autoReset,true);
    post.render(scene,sun);
    assert.equal(draws,wet);
    assert.deepEqual(last,street);
  }
});
