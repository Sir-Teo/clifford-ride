import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {parkRoute,parkPlants} from '../park-walk.js';
import {seg} from '../navigation.js';
import {northPlayFrame} from '../qianse-slides.js';
import {gateVerge} from '../luyi-gate.js';
import {qianseGrove} from '../qianse-grove.js';
import {edgeVerge} from '../qianse-edge.js';

W.setData(data);W.prepRoads();
const garden=W.pts(data.areas[135][1]),estate=W.pts(data.estate[0]);
function frame(uv){
  const cells={},boxes=[],poles=[],walls=[];
  northPlayFrame({...W,buf:m=>cells[m]??=new W.Buf(uv),
    box:(...b)=>boxes.push(b),cyl:(...p)=>poles.push(p),solid:(...s)=>walls.push(s)});
  return {cells,boxes,poles,walls};
}
const {cells,boxes,poles,walls}=frame(true);
const gap=(x,z)=>Math.min(...parkRoute.slice(1,81).map((p,i)=>seg(x,z,parkRoute[i],p)[0]));

test('the tube terrace is inside 千色园, clear of the side gate and the bend of the walk',()=>{
  for(const x of [105.9,117.1])for(const z of [-562.8,-542]){
    assert.ok(W.inside(garden,x,z)&&W.inside(estate,x,z));
    assert.ok(estate.every((p,i)=>seg(x,z,p,estate[(i+1)%estate.length])[0]>364));
  }
  const check=(x,z)=>{
    assert.ok(x>105.9&&x<117.1&&z> -562.8&&z< -542,x+','+z);
    assert.ok(W.inside(garden,x,z));
    assert.ok(gap(x,z)>1.27);
  };
  for(const b of Object.values(cells)){
    const indices=b.I.subarray(0,b.ni);
    assert.ok(indices.every(i=>i<b.nv)&&b.P.every(Number.isFinite));
    assert.equal(new Set(indices).size,b.nv);
    for(let i=0;i<b.nv*3;i+=3)check(b.P[i],b.P[i+2]);
  }
  for(const a of [-1,1])for(const d of [-1,1]){
    for(const [,x,,z,w,,depth,,r=0] of boxes){
      const c=Math.cos(r),s=Math.sin(r);
      check(x+a*c*w/2+d*s*depth/2,z-a*s*w/2+d*c*depth/2);
    }
    for(const [,x,,z,r] of poles)check(x+a*r,z+d*r);
    for(const [x,z,w,h] of walls)check(x+a*w/2,z+d*h/2);
  }
});

test('the red frame carries three rose roofs and leaves the arches clear of trees',()=>{
  const caps=poles.filter(([,,,,r])=>r===.063);
  assert.equal(caps.length,3);
  assert.ok(caps[0][2]>caps[1][2]&&caps[1][2]>caps[2][2]);
  assert.ok(caps.every(([,x,,z])=>x>114.6&&x<116&&z> -557&&z< -551));
  // The upper pink roof sits farther to the left than the cream arch
  // from the turn, and farther to the right in all three reverse views.
  const [,X,,Z]=caps[0];
  for(const [x,z,angle] of [[95.54,-556.99,-6.5],[96.37,-532.43,15.6],
    [96.38,-519.53,12.3],[96.38,-513.34,13]]){
    // Register every station to the same arch offset as the measured rays.
    const bearing=(u,v)=>Math.atan2(u-(x+2.82),z-7.66-v)*180/Math.PI;
    const change=bearing(X,Z)-bearing(112.01,-553.02);
    assert.ok(Math.sign(change)===Math.sign(angle)&&Math.abs(change-angle)<7.1);
  }
  assert.equal(boxes.filter(([,,,,w,,d])=>w===.071&&d===.717).length,6);
  const plants=data.items.map(([x,z,k])=>({x:x/10,z:z/10,k}));
  qianseGrove(plants);parkPlants(plants);gateVerge(plants,W.roads[580]);edgeVerge(plants);
  const trees=plants.filter(t=>t.k<2&&t.z> -561.4&&t.z< -546.8&&t.x>107&&t.x<120);
  assert.ok(trees.some(t=>t.x===109.67));
  assert.ok(trees.every(t=>t.x<110.1||t.x>117.1));
  assert.deepEqual(walls.map(([x,z])=>[x,z]),[[107.53,-543.86],[107.64,-542.98]]);
});

for(const uv of [true,false])test('hollow rings, curved exit and hidden slide feet with UVs '+uv,()=>{
  const {cells,poles}=frame(uv);
  const shell=new T.Mesh(cells.metal.geo(uv),new T.MeshBasicMaterial({side:T.DoubleSide}));
  const section=(x,z)=>new T.Raycaster(new T.Vector3(x,25.262,z),new T.Vector3(0,1,0))
    .intersectObject(shell).map(t=>t.distance);
  let old=2.1;
  for(const z of [-550.6,-549.89,-549.3,-548.51,-548.3,-547.6,-547.3]){
    const h=section(115.5,z);
    assert.equal(h.length,z< -548?4:2);
    assert.ok(h[1]<old&&h[1]-h[0]>.05);
    if(h.length===4)assert.ok(h[2]-h[1]>.89&&h[3]-h[2]>.05);
    old=h[1];
  }
  const feet=poles.filter(([,,,,r])=>r===.036);
  assert.equal(feet.length,2);
  for(const [,x,,z,r,h] of feet)for(let j=0;j<8;j++){
    const a=j*Math.PI/4;
    const [outer,inner]=section(x+r*Math.cos(a),z+r*Math.sin(a));
    assert.ok(h>outer&&h<inner,'support has to end inside the moulding');
  }
});
