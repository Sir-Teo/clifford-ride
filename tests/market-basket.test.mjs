import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../lib/three.module.min.js';
import {greens,mandarins,basketMotion,pile} from '../market-basket.js';
import {rng} from '../world.js';

function inside(bag){
  bag.updateMatrix();
  const {position:p}=bag.geometry.attributes,q=new Vector3();
  for(let i=0;i<p.count;i++){
    const {x,y,z}=q.fromBufferAttribute(p,i).applyMatrix4(bag.matrix);
    assert.ok(y>=-.11825&&y<.24);
    if(y>.12)continue;
    const scale=.86+.14*(y+.12)/.24;
    assert.ok(Math.abs(x)<.19*scale-.002);
    assert.ok(Math.abs(z)<.13*scale-.002);
  }
}

test('the two layers fit inside the tapered wire and rest on the lower layer',()=>{
  const fruit=mandarins(rng(12));
  inside(fruit);
  for(const [x,y,z,r] of pile.slice(6)){
    const gap=Math.min(...pile.slice(0,6).map(([u,v,w,R])=>Math.hypot(u-x,v-y,w-z)-r-R));
    assert.ok(Math.abs(gap)<.004);
  }
});

test('greens rock about the base of the basket and settle without clipping the wire',()=>{
  const leaves=greens(rng(299)),move=basketMotion(leaves);
  inside(leaves);
  for(const dir of [1,-1]){
    for(let i=0;i<12;i++){
      move(.05,6*dir,.26*dir,.06*dir);
      inside(leaves);
    }
    assert.equal(Math.sign(leaves.rotation.x),dir);
  }
  for(let i=0;i<20;i++)move(.05);
  assert.ok(Math.hypot(leaves.rotation.x,leaves.rotation.z)<.00001);
  move(.05,-6);
  const x=leaves.rotation.x;
  move(0);
  assert.equal(leaves.rotation.x,0);
  for(let i=0;i<6;i++)move(1/120,-6);
  assert.ok(x<0&&Math.abs(x-leaves.rotation.x)<1e-7);
});
