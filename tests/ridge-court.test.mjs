import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {setSurface,grid} from '../road-surface.js';
import {ridgeCourt,ridgeLift,ridgeClear} from '../ridge-court.js';
import {ridgePlan,ridgeRoofs,ridgePools,roundCourt} from '../ridge-court-plan.js';

W.setData(data);
W.prepRoads();
const walls=[],tops=[],water=[],solids=[],buffers={};
let extra=0;
ridgeCourt({...W,walls,tops,solid:(...a)=>solids.push(a),
  water(...a){water.push(a);extra+=a[0].index.count/3},buf:m=>buffers[m]??=new W.Buf(),
  put(m,g){extra+=g.index.count/3},at(){},box(){extra+=12},
  cyl(m,x,y,z,r,h,c,n=14){assert.ok(h>0);extra+=4*n},ball(){extra+=396}});

test('the two wings and three water edges use the graded terrain in both profiles',()=>{
  assert.ok(W.D.ridgeCourt);
  assert.deepEqual(tops,ridgeRoofs());
  assert.equal(water.length,3);
  for(const {p} of tops)for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length];
    assert.ok(W.roadGap(x,z)>5);
    assert.ok(walls.some(([a,b,u,v])=>a===x&&b===z&&u===X&&v===Z));
  }
  for(const [i,p] of ridgePools.entries()){
    const y=i?41.37:45.65;
    for(const [x,z] of p){
      assert.ok(Math.abs(W.ground(x,z)-y)<.001);
      assert.ok(ridgeClear(x,z));
    }
    const [,x,h,z]=water[i+1];
    assert.ok(Math.abs(h-y-.19)<.001);
    assert.ok(solids.some(([a,b,w,d])=>a===x&&b===z&&w>p[1][0]-p[0][0]&&d>p[2][1]-p[0][1]));
  }
  let triangles=extra;
  for(const b of Object.values(buffers)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
    triangles+=b.ni/3;
  }
  assert.ok(triangles<13000,String(triangles));
});
test('the offset entry ends on the inner footway and wraps the planted island',()=>{
  const [x,z]=roundCourt;
  for(let i=0;i<72;i++){
    const a=i*Math.PI/36,u=x+7.75*Math.cos(a),v=z+7.75*Math.sin(a);
    assert.ok(ridgeClear(u,v)&&ridgeLift(u,v)>.12);
  }
  for(let u=732.6;u<=739.1;u+=.2){
    let v=311;
    while(ridgeLift(u,v)>0)v+=.02;
    const gap=W.roadGap(u,v);
    assert.ok(gap>1.42&&gap<2.08,[u,v,gap].join());
  }
  assert.equal(ridgeLift(735.8,319),0);
});
test('grading leaves the carriageways and footways of 683, 688 and the adjacent section of 698 unchanged',()=>{
  assert.equal(ridgePlan({...data,roads:[]},data.terrain,data.box).ridgeCourt,undefined);
  const samples=[];
  for(const id of [683,688,698]){
    const path=W.roads[id].p;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,L=Math.hypot(dx,dz);
      for(let d=0;d<=L;d+=.5)for(const s of [-6,-3.8,0,3.8,6]){
        const u=x+(dx*d-dz*s)/L,v=z+(dz*d+dx*s)/L;
        if(id===698&&v<188)continue;
        samples.push([u,v,grid(u,v)]);
      }
    }
  }
  setSurface({...data.terrain,H:Float32Array.from(data.terrain.h,v=>v/20)},data.box);
  try{
    for(const [u,v,y] of samples)assert.equal(grid(u,v),y,[u,v].join());
  }finally{W.setData(data);W.prepRoads()}
});
