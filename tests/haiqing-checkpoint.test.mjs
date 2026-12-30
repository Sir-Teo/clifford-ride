import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {haiqingCheckpoint} from '../haiqing-checkpoint.js';
import {haiqingBanks} from '../haiqing-park.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();

test('the four open Watermark leaves and raised barriers clear both entrance drives',()=>{
  const boxes=[],walls=[],faces=[],mats={};
  haiqingCheckpoint({ground:W.ground,box:(...a)=>boxes.push(a),face:(...a)=>faces.push(a),
    walls,mats,tx:()=>null,cv:()=>[{},new Proxy({},{get:()=>()=>{}})]});
  assert.equal(faces.filter(([m])=>m==='haiqingScroll').length,4);
  assert.equal(Object.keys(mats).length,1);
  assert.equal(walls.length,14);
  for(const colour of ['#304746','#768078','#848881']){
    const panes=faces.filter(([m,,,,,,c])=>m==='white'&&c===colour);
    assert.equal(panes.length,2);
    assert.deepEqual(panes.map(f=>f[5][0]),[-1,1]);
  }
  assert.equal(boxes.filter(([,x,,,w])=>x===-710.21&&w===.408).length,3);
  assert.equal(faces.filter(([m])=>m==='hedge').length,14);
  const tracks=faces.filter(([m,,,,,,c])=>m==='plain'&&c==='#4d4842');
  assert.equal(tracks.length,40);
  for(const [,p,q,r] of tracks){
    const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]);
    assert.ok(u[2]*v[0]>u[0]*v[2]);
  }
  const canopy=faces.filter(([,p,q,r,s,n,c])=>['#e4e3df','#d8d9d9','#acaeae','#cdcac6'].includes(c));
  assert.equal(canopy.length,24);
  for(const [,p,q,r,s,n] of canopy){
    const u=q.map((v,i)=>v-p[i]),v=r.map((v,i)=>v-p[i]);
    const cross=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-v[(i+1)%3]*u[(i+2)%3]);
    assert.ok(cross.reduce((sum,k,i)=>sum+k*n[i],0)>0);
    assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6);
    for(const [x,y,z] of [p,q,r,s]){
      assert.ok(z>113.71&&x< -708.5&&x> -710.7);
      assert.ok(y-W.ground(x,z)>1.78);
    }
  }
  assert.ok(walls.some(([x,z,X,Z])=>x===-709.58&&X===x&&z>113.71&&Z>115.6));
  assert.equal(boxes.filter(([,x,,,w,h,d,c])=>x< -709&&c==='#9e4540').length,1);
  assert.ok(boxes.length*12+faces.length*2<=1152);
  const shades=faces.filter(([m,,,,,,c])=>m==='metal'&&c==='#8e7950');
  assert.equal(shades.length,8);
  for(const side of [-1,1]){
    const x=-707.77+side*1.51;
    const hood=shades.filter(([,p])=>Math.abs(p[0]-x)<.12);
    assert.equal(hood.length,4);
    for(const [,p,q,r,s,n] of hood){
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6&&n[1]>0);
      assert.ok(p[1]<r[1]&&p[1]===q[1]&&r[1]===s[1]);
      assert.ok(Math.hypot(q[0]-p[0],q[2]-p[2])>Math.hypot(r[0]-s[0],r[2]-s[2]));
    }
    const stripes=faces.filter(([,p,,,,,c])=>c==='#982c29'&&Math.abs(p[0]-(-707.77+side*2.51))<.04);
    assert.equal(stripes.length,10);
    for(const dir of [-1,1])assert.equal(stripes.filter(([,,,,,n])=>n[2]===dir).length,5);
  }
  assert.equal(faces.filter(([,,,,,,c])=>c==='#e9cd91').length,8);
  const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok(h>0&&Number.isFinite(y+h));
    for(const p of zones)assert.ok(W.inside(p,x,z));
  }
  for(const id of [454,456]){
    const [[x,z],[u,v]]=W.roads[id].p;
    for(let i=0;i<=200;i++){
      const X=x+(u-x)*i/200,Z=z+(v-z)*i/200;
      for(const [a,b,c,d] of walls)assert.ok(seg(X,Z,[a,b],[c,d])[0]>2);
      for(const [,a,,b,w,,d] of boxes)
        assert.ok(Math.hypot(Math.max(0,Math.abs(X-a)-w/2),Math.max(0,Math.abs(Z-b)-d/2))>1.95);
    }
  }
  for(const {x,z,k,s} of haiqingBanks()){
    const dx=Math.max(0,Math.abs(x+707.77)-1.6),dz=Math.max(0,Math.abs(z-109.6)-1.9);
    assert.ok(Math.hypot(dx,dz)>s*(k===1?3.11:.85));
  }
});
