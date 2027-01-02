import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fuyiNose} from '../fuyi-nose.js';

test('福怡路 restriction faces the island, clear of both paths and the connecting pavement',()=>{
  W.setData(data);W.prepRoads();
  const estate=W.pts(data.estate[0]),walls=[],buffers={},bars=[];
  let triangles=0;
  fuyiNose({...W,solid:(...p)=>walls.push(p),buf:k=>buffers[k]??=new W.Buf(),
    box(k,...p){triangles+=12;if(k==='white')bars.push(p)},
    cyl(k,x,y,z,r,h,c,n){triangles+=4*n}});
  assert.equal(bars.length,1);
  assert.equal(walls.length,1);
  const [x,z,w,d]=walls[0],[a,y,b,,,,,angle]=bars[0];
  assert.ok(b>z&&Math.cos(angle)>.97&&Math.sin(angle)<0);
  assert.ok(y>W.ground(a,b)+1.9&&y<W.ground(a,b)+2.2);
  assert.ok(x-w/2> -484&&z+d/2<831.25&&W.inside(estate,x,z));
  for(const [k,{P,nv,ni}] of Object.entries(buffers)){
    triangles+=ni/3;
    for(let j=0;j<nv;j++){
      const [X,Y,Z]=P.subarray(j*3,j*3+3);
      assert.ok(Z>=824&&Z<831.25&&W.roadGap(X,Z)>1.9);
      if(k==='hedge')assert.ok(X> -484&&X< -482);
    }
  }
  assert.ok(triangles<=330,triangles);
});
