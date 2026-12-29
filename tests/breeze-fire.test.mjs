import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import D from '../data/world.json' with {type:'json'};
import {breezeFire,fireApron} from '../breeze-fire.js';
import {breezeParking} from '../breeze-junction.js';

W.setData(D);
W.prepRoads();

const solids=[],boxes=[],metal=new W.Buf(),hedge=new W.Buf();
let cylinders=0;
breezeFire({...W,
  buf:m=>m==='metal'?metal:hedge,box:(...b)=>boxes.push(b),
  solid:(...b)=>solids.push(b),cyl:(m,x,y,z,r,h,c,n)=>cylinders+=4*n
});

test('the west fire lane excludes random furniture on the hatched box only',()=>{
  assert.ok(fireApron(-1114.6,439.2,20));
  assert.ok(!fireApron(-1114.6,439.2,14));
  assert.ok(!fireApron(-1102.5,439.2,20));
  assert.ok(!fireApron(-1114.6,448,20));
  for(const [x,z,w,d,a=0] of solids){
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*w/2*Math.cos(a)+j*d/2*Math.sin(a);
      const Z=z-i*w/2*Math.sin(a)+j*d/2*Math.cos(a);
      assert.ok(Z>444.84);
      assert.ok(X< -1116.5||Z>446.96);
    }
  }
});

test('the alternating beds preserve the slope-side walk and the parking spaces',()=>{
  const cars=breezeParking();
  for(const [x,z,w,d,a] of solids.slice(1)){
    for(const i of [-1,1])for(const j of [-1,1]){
      const X=x+i*w/2*Math.cos(a)+j*d/2*Math.sin(a);
      const Z=z-i*w/2*Math.sin(a)+j*d/2*Math.cos(a);
      assert.ok(X>-1118.84+(Z-445.6)*.192+.3);
      for(const c of cars){
        const u=X-c.x,v=Z-c.z;
        assert.ok(Math.abs(u*Math.sin(c.s)+v*Math.cos(c.s))>2.55||
          Math.abs(u*Math.cos(c.s)-v*Math.sin(c.s))>1.05);
      }
    }
  }
});

test('a crest sits on each gate leaf with no new roof or separate texture',()=>{
  const [r,g,b]=W.lin('#ffcd57').map(v=>Math.floor(v*32768));
  const leaves=[0,0];
  for(let i=0;i<metal.nv;i++){
    if(metal.C[4*i]!==r||metal.C[4*i+1]!==g||metal.C[4*i+2]!==b)continue;
    const [x,y,z]=metal.P.slice(i*3,i*3+3);
    assert.ok(x> -1122.02&&x< -1121.91);
    assert.ok(y>W.ground(x,z)+.3&&y<W.ground(x,z)+1.73);
    leaves[Number(z>441.88)]++;
  }
  assert.ok(leaves[0]>0);
  assert.equal(leaves[0],leaves[1]);
  assert.ok((metal.ni+hedge.ni)/3+cylinders+12*boxes.length<=1300);
});
