import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {gardenWalk,walkClearance} from '../haiqing-walk.js';
import {gardenOpening,gardenLamps,gardenLift} from '../haiqing-stepping.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {obstructedParking} from '../parking-clearance.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {carLow} from '../models.js';
import {segmentDistance,roadIndex,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),walk=roads[467];
const rings=[W.pts(D.estate[0]),W.pts(D.zones[3][3])];
const inside=(x,z)=>assert.ok(rings.every(p=>W.inside(p,x,z)),[x,z].join());
const {widths,paint,tree}=D.gardenStalls;
const cars=[...paint.keys()].sort((a,b)=>a[1]-b[1]);
const bays=D.bays.filter(([x,z])=>cars.some(([a,b])=>x===a&&z===b));

test('six cars face the photographed directions outside the clear opening to 467',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.deepEqual([widths.size,paint.size,bays.length],[4,6,6]);
  assert.deepEqual(cars.map(t=>[t[1],t[3],paint.get(t).parkModel]),[
    [2630,471,0],[2663,157,2],[2694,471,0],[2726,471,0],[2817,471,0],[2852,471,1]]);
  assert.equal(cars.reduce((n,t)=>n+(paint.get(t).samplePaint||0),0),5);
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(roads);
  for(const t of cars){
    const [x,z,,s]=t;
    assert.ok(D.items.includes(t)&&!blocked(x,z));
    assert.ok(!blocksTravelLane(x/10,z/10,roadH,s/100));
    assert.ok(!haiqingBlocked({k:4,x:x/10,z:z/10}));
  }
  const half=b=>widths.get(b)??1.75;
  for(const b of bays){
    assert.ok(D.haiqingWestPavers.has(b));
    const [x,z]=b;
    for(const u of [-2.9,2.9])for(const v of [-half(b),half(b)]){
      inside(x/10+u,z/10+v);
      assert.equal(gardenLift(x/10+u,z/10+v),0);
    }
    for(const a of bays)if(b!==a)assert.ok(Math.abs(z-a[1])/10>half(a)+half(b));
  }
  assert.ok(D.items.includes(tree));
  const shrubs=D.items.filter(([x,z,k])=>x===-7792&&k===2&&(z===2656||z===2671));
  assert.equal(shrubs.length,2);
  for(const row of [tree,...shrubs]){
    const [X,Z,k,S]=row,x=X/10,z=Z/10,s=S/100;
    inside(x,z);
    assert.ok(!haiqingBlocked({x,z,k,s}));
    assert.ok(!walkClearance(x,z,s*(k===0?6.25:.85)));
    assert.ok(x-.85*s> -780.29);
  }
});

test('inside 海晴居 the two vacant spaces meet the original walk past the lamps',()=>{
  assert.deepEqual(walk.p,gardenWalk);
  assert.deepEqual(D.roads[467],data.roads[467]);
  const cells={},walls=[];
  const site={...W,walls,mats:{haiqingLawn:{},hedge:{},metal:{}},buf:k=>cells[k]??=new W.Buf(),
    box:(m,x,y,z,w,h,d)=>{inside(x-w,z-d);inside(x+w,z+d)},
    cyl:(m,x,y,z,r)=>{inside(x-r,z-r);inside(x+r,z+r)}};
  gardenLamps(site);
  const tail=gardenOpening(site,walk);
  assert.equal(walls.length,2);
  assert.ok(cells.haiqingLawn.nv&&cells.hedge.nv&&cells.metal.nv);
  for(const {P,nv} of Object.values(cells))for(let i=0;i<nv*3;i+=3)inside(P[i],P[i+2]);
  assert.equal(tail.L[0],0);
  assert.equal(tail.len,walk.len-15);
  for(let d=15;d<walk.len;d+=.31){
    const a=W.at(walk,d),b=W.at(tail,d-15);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.00001);
  }
  const cut=W.kerbCuts(D.bays);
  for(let z=274.2;z<280.04;z+=.03)assert.ok(cut(-786.1,z,roads[457],0));
  for(let d=0;d<28;d+=.07){
    const [x,z,u,v]=W.at(walk,d);
    for(const t of [-1.2,0,1.2]){
      const a=x-v*t,b=z+u*t;
      inside(a,b);
      for(const [X,Z,U,V] of walls)assert.ok(segmentDistance(a,b,[X,Z],[U,V])>.7);
    }
  }
});

for(const compact of [true,false])test('parked wheels and three rider lines meet the surface, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const k of ['pave','plain','road','lane','paint','kerb','metal','hedge','laneIron','haiqingLawn'])W.mats[k]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[457],walk,roads[468]);
  try{W.makeRoads(bays,compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100})),m=new Float32Array(a.length*16);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,ground);
  const tyres=[];
  for(const i of a.keys()){
    const matrix=new T.Matrix4().fromArray(m,i*16);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(matrix));
  }
  for(const t of [-.65,0,.65]){
    let previous;
    for(let d=3.91;d<16;d+=.036){
      const [X,Z,u,v]=W.at(walk,d),x=X-v*t,z=Z+u*t;
      const h=gardenLift(x,z);
      if(d<14.97)assert.ok(h>0);
      const y=ground(x,z)+(h||.09);
      if(previous)assert.ok(Math.abs(y-previous)<.058);
      previous=y;
      tyres.push(new T.Vector3(x,y,z));
    }
  }
  const materials={...W.mats,westPaver:W.mats.hedge,shanPaver:W.mats.metal};
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,materials,ground);
  for(const [i,p] of tyres.entries())assert.ok(Math.abs(p.y-H[i])<(i<4*a.length?.004:.032),[p.x,p.z,H[i]-p.y].join());
});

test('the kerb and all ten stepping stones have outward faces and both inspection lids are closed',()=>{
  const cells={};
  gardenOpening({...W,mats:{metal:true,hedge:true},buf:k=>cells[k]??=new W.Buf()},walk);
  const {P,N,I,ni}=cells.pave;
  let edges=0;
  for(let j=0;j<ni;j+=3){
    const face=[0,1,2].map(i=>new T.Vector3().fromArray(P,3*I[j+i]));
    const n=new T.Triangle(...face).getNormal(new T.Vector3());
    if(Math.abs(n.y)>.01)continue;
    const normal=new T.Vector3().fromArray(N,4*I[j]).normalize();
    assert.ok(n.dot(normal)>.999);
    if(face[0].x< -780.13)assert.ok(n.x>.99);
    else{
      const west=-779.848;
      const i=Math.round((face[0].x-west)/.53);
      const centre=new T.Vector3(west+i*.53,0,276.196+Math.sin(i*.263)*.466);
      assert.ok(face[0].sub(centre).dot(n)>.17);
    }
    edges++;
  }
  assert.equal(edges,96);
  const lid=cells.metal;
  assert.equal(lid.ni/3,120);
  for(const [x,z] of [[-781.106,277.484],[-779.139,277.75]]){
    const ray=new T.Ray(new T.Vector3(x,90,z),new T.Vector3(0,-1,0));
    assert.ok(Array.from({length:lid.ni/3},(_,j)=>ray.intersectTriangle(
      ...[0,1,2].map(i=>new T.Vector3().fromArray(lid.P,3*lid.I[3*j+i])),true,new T.Vector3())).some(Boolean));
  }
});
