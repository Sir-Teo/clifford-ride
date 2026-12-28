import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {luyiDoors} from '../luyi-doors.js';
import d from '../data/world.json' with {type:'json'};

W.setData(d);
W.prepRoads();
test('348 terrace doors have 342 gables, fanlights and terrain-following approaches',()=>{
  const tops=[...luyiSiteIndex(d,W).values()].map(luyi=>({luyi}));
  tops.push({}, {luyi:{type:'pair',door:{}}});
  const boxes=[],faces=[],vertices=[],triangles=[];
  const buf=m=>({get nv(){return vertices.length},quad:(...args)=>faces.push([m,...args]),
    v:(...args)=>vertices.push(args),tri:(...args)=>triangles.push(args)});
  luyiDoors(tops,{ground:W.ground,box:(...args)=>boxes.push(args),buf});
  assert.equal(boxes.filter(([m])=>m==='lobbyGlass').length,348);
  assert.equal(faces.filter(([m])=>m==='tile').length,342*2);
  assert.equal(faces.filter(([m])=>m==='lobbyGlass').length,342*4);
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite)&&w>0&&h>0&&d>0);
    for(const s of [-w/2,w/2])for(const t of [-d/2,d/2])
      assert.ok(W.roadGap(x+s*Math.cos(angle)+t*Math.sin(angle),z-s*Math.sin(angle)+t*Math.cos(angle))>.2);
  }
  const check=(A,B,C,N)=>{
    const [x,y,z]=B.map((v,i)=>v-A[i]),[u,v,w]=C.map((v,i)=>v-A[i]);
    assert.ok((y*w-z*v)*N[0]+(z*u-x*w)*N[1]+(x*v-y*u)*N[2]>0);
  };
  for(const [m,A,B,C,D,N] of faces){
    check(A,B,C,N);
    if(m==='pave')for(const [x,y,z] of [A,B,C,D])assert.ok(Math.abs(y-W.ground(x,z)-.055)<1e-6);
  }
  for(const [i,j,k] of triangles)check(vertices[i],vertices[j],vertices[k],vertices[i].slice(3,6));
  assert.ok(12*boxes.length+2*faces.length+triangles.length<70000);
});
