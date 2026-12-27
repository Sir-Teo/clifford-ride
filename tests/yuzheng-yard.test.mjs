import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {westCampus} from '../yuzheng-site.js';
import {courts,athletics,insideRadius,straight,lane} from '../yuzheng-sports.js';
import {makeYuzhengYard} from '../yuzheng-yard.js';

W.setData(data);
W.prepRoads();
const quads=[],walls=[];
const buf=m=>({quad:(a,b,c,d,n,uv,tint)=>quads.push({m,p:[a,b,c,d],n,uv,tint})});
makeYuzhengYard({buf,walls,lin:W.lin,rng:W.rng,mats:{gardenSpray:{}}},westCampus);
const decks=quads.filter(({m,p,n})=>m==='plain'&&n[1]===1&&p[0][1]<=19.1);
const floors=decks.map(({p})=>({outline:p.map(([x,,z])=>[x,z]),height:p[0][1]}));
const level=(x,z)=>{
  let y=-Infinity;
  for(const {outline,height} of floors){
    if(height>y&&W.inside(outline,x,z))y=height;
  }
  return y;
};

test('school paving clears the graded hillside, slanted court and running lanes',()=>{
  for(const {m,p,n,uv,tint} of quads){
    assert.ok([p,n,uv,tint].flat(2).every(Number.isFinite),m);
    assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6,m);
    for(const [x,,z] of p){
      const [u,v]=athletics.from(x,z);
      assert.ok(Math.hypot(u,Math.max(0,Math.abs(v)-straight/2))>insideRadius+4*lane+.55);
      const [a,b]=courts[1].from(x,z);
      assert.ok(a>16.61||Math.abs(b)>16.61);
    }
  }
  for(const {p} of decks){
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
      const [x,y,z]=p[0].map((a,k)=>(a*(4-i)*(4-j)+p[1][k]*(4-i)*j+
        p[2][k]*i*j+p[3][k]*i*(4-j))/16);
      assert.ok(y>W.ground(x,z)+.02,`ground intersects deck at ${x},${z}`);
    }
  }
});

test('the entry drive, gallery flights, west dogleg and gym landing join at their thresholds',()=>{
  function flight(x,z,Z,start,end){
    let y=start;
    for(let v=z;v<Z;v+=.093){
      const h=level(x,v);
      assert.ok(h>=y-1e-5&&h-y<.18,`step at ${x},${v} from ${y} to ${h}`);
      y=h;
    }
    assert.ok(Math.abs(y-end)<1e-5);
  }
  for(const [x,z,h] of [[-1284.07,-38,12.53],[-1295.17,-38,12.53],
    [-1322,-45,12.53],[-1322,-19.1,12.53],[-1341.7,-8.1,12.53],
    [-1349.5,51.9,19.095],[-1352.4,75,19.095],[-1372.4,49.2,19.095]]){
    assert.ok(Math.abs(level(x,z)-h)<1e-5,`threshold at ${x},${z}`);
  }
  flight(-1338.15,-7.99,16.82,12.53,16.21);
  flight(-1318.1,.01,15.7,12.53,16.21);
  flight(-1332.1,27.81,43,16.21,19.095);
  flight(-1367.9,15.83,26,16.21,16.966);
  flight(-1372.13,24.23,49,18.16,19.095);
});

test('young tree canopies stay out of glazing and the raised stair return',()=>{
  const rooms=Object.values(westCampus).filter(Array.isArray);
  const sprays=quads.filter(q=>q.m==='gardenSpray');
  assert.ok(sprays.length);
  for(const {p} of sprays)for(const [x,,z] of p){
    assert.ok(rooms.every(r=>!W.inside(r,x,z)));
    assert.ok(x< -1303||x> -1295||z< -32.9||z> -27);
  }
});
