import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import compact from '../data/compact.json' with {type:'json'};
import {roadIndex,segmentDistance} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';
import {shoreEntries,onShoreWalk} from '../shore-towers.js';
import {parkCut,parkLift} from '../horizon-parking.js';
import {plaza,verge,vergePoint,pergolaFit,steps,deck,wayPoint,towerWay,patioWay,radius,circle} from '../horizon-pergola-plan.js';
import {pergolaGarden} from '../horizon-pergola.js';

W.setData(raw);
W.prepRoads();
const {D,ground}=W,road=W.roads[241],towers=[1142,1144].map(i=>W.pts(raw.buildings[i][4]));
const estate=W.pts(raw.estate[0]),zone=W.pts(raw.zones[14][3]);
shoreEntries({...W,compact:true,tops:[],towerTops:structuredClone(compact)});
const V=(...q)=>new T.Vector3(...q);
function inside(x,z){
  assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z),[x,z].join());
  assert.ok(towers.every(t=>!W.inside(t,x,z)),[x,z].join());
}
function build(compact=false){
  const columns=[],plants=[],walls=[],floors=[],seats=[];
  let triangles=0,rails=0,hedges=0;
  const ties=[],batches={};
  function box(m,x,y,z,w,h,d,c,a=0){
    const point=(i,j)=>[x+i*w*Math.cos(a)/2+j*d*Math.sin(a)/2,z-i*w*Math.sin(a)/2+j*d*Math.cos(a)/2];
    const p=[point(-1,-1),point(-1,1),point(1,1),point(1,-1)];
    p.forEach(([u,v],i)=>{
      inside(u,v);
      if(m==='solid'){
        assert.ok(W.roadGap(u,v)>1);
        walls.push([u,v,...p[(i+1)%4]]);
      }
    });
    if(m!=='solid')triangles+=12;
    if(w===1.347)seats.push([x,z]);
  }
  const solid=(x,z,w,d,a)=>box('solid',x,0,z,w,0,d,null,a);
  function cyl(m,x,y,z,r,h,c,n,R=r){
    if(n===12&&h>1.5){
      columns.push([x,z]);
      assert.ok(Math.abs(y-deck(x,z)-.591)<.001);
    }
    for(let i=0;i<n;i++)inside(x+Math.max(r,R)*Math.cos(i*2*Math.PI/n),z+Math.max(r,R)*Math.sin(i*2*Math.PI/n));
    triangles+=4*n;
  }
  function beam(m,a,b,w,h){
    inside(a.x,a.z);inside(b.x,b.z);
    if(w===.131&&h===.155)rails++;
    if(w===.158&&h===.176)ties.push([a,b]);
    triangles+=12;
  }
  const buf=m=>batches[m]??=new W.Buf();
  pergolaGarden({...W,compact,walls,box,cyl,solid,beam,buf,V},plants);
  batches.metal.orient();
  for(const [m,{nv,ni,P,I,N}] of Object.entries(batches)){
    if(m==='hedge')hedges=ni/6;
    triangles+=ni/3;
    for(let i=0;i<nv;i++){
      inside(P[3*i],P[3*i+2]);
      assert.ok(Number.isFinite(P[3*i+1]));
    }
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      assert.ok(a<nv&&b<nv&&c<nv);
      const vec=k=>V(...P.subarray(k*3,k*3+3));
      const normal=V(...N.subarray(a*4,a*4+3));
      const A=vec(a),B=vec(b),C=vec(c);
      assert.ok(B.clone().sub(A).cross(C.clone().sub(A)).dot(normal)>1e-9,m);
      if(normal.y===127&&m!=='hedge'&&m!=='metal')floors.push(...A,...B,...C);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(floors,3));
  const mesh=new T.Mesh(g),ray=new T.Raycaster(V(0,55,0),V(0,-1,0));
  return {columns,plants,walls,triangles,rails,seats,hedges,ties,batches,floor(x,z){
    ray.ray.origin.set(x,55,z);
    return ray.intersectObject(mesh)[0]?.point.y;
  }};
}
const site=build();
test('the five stone supports, trellis, clipped beds and both signs are inside the residential site',()=>{
  const {columns,plants,seats,triangles,rails,hedges}=site;
  assert.equal(columns.length,5);
  assert.equal(rails,21);
  assert.equal(seats.length,3);
  assert.ok(hedges>500&&triangles<7000,String(triangles));
  for(const {x,z,lift} of plants){
    inside(x,z);
    if(!lift)assert.equal(parkLift(x,z,ground),0);
  }
  for(const [x,z,k] of raw.items)
    if(k===1&&[[14729,3654],[14818,3424],[14817,3355],[14809,3294]].some(([u,v])=>u===x&&v===z))
      assert.ok(onShoreWalk(x/10,z/10));
});

test('the brick walk follows road 241 with two lowered mouths and a rubber speed strip',()=>{
  const kerb=W.kerbCuts([]);
  assert.ok(pergolaFit(D.roads[241][5]));
  assert.ok(!pergolaFit(D.roads[241][5].with(60,0)));
  for(let s=verge.walkStart+.01;s<verge.walkEnd;s+=.094){
    const [x,z]=vergePoint(s,0),[X,Z]=W.at(road,s);
    assert.ok(Math.hypot(x-X,z-Z)<.001);
    assert.equal(parkLift(x,z,ground),0);
    for(const t of [-3.77,-2.32,0,2.32,3.378])inside(...vergePoint(s,t));
    const p=vergePoint(s,2.336);
    assert.ok(parkCut(...p,241)&&kerb(...p,road,.1)&&!parkCut(...p,240));
    const gap=verge.gaps.some(([a,b])=>s>a&&s<b);
    assert.ok(Math.abs(parkLift(...p,ground)-(gap?.1195:.211))<.001);
  }
  const {roadH}=roadIndex(W.roads);
  const hump=speedHumps(W.roads,roadH,[]).find(h=>h.r===road&&h.d===508.5);
  assert.equal(hump.count,18);
  assert.ok(Math.hypot(hump.x-1483.12,hump.z-353.03)<.006);
});

function supported(x,z){
  const h=site.floor(x,z),g=ground(x,z);
  assert.ok(h>g+.054&&Math.abs(h-g-parkLift(x,z,ground))<.003,[x,z,h-g].join());
}
test('the surface reaches the pergola and the dark side door with both approaches unobstructed',()=>{
  for(const [i,way] of [patioWay,towerWay].entries()){
    const [a,b]=verge.gaps[i];
    for(const o of [-.18,0,.18]){
      for(let d=2.57;d<3.379;d+=.056)supported(...vergePoint((a+b)/2+o,d));
      for(let j=1;j<146;j++){
        const [u,,v]=wayPoint(way,way.length>>1,j/146,ground);
        const x=u+(i?0:o),z=v+(i?o:0);
        supported(x,z);
        assert.ok(site.walls.every(q=>segmentDistance(x,z,q.slice(0,2),q.slice(2))>.62));
        assert.ok(site.plants.every(p=>p.lift||Math.hypot(x-p.x,z-p.z)>.78));
      }
    }
  }
  for(let a=0;a<2*Math.PI;a+=.047)
    for(let d=.08;d<radius-.04;d+=.28)supported(...circle(a,d));
  for(const [x,z] of steps)supported(x,z);
  const [x,z]=plaza(0,0);
  assert.ok(Math.abs(site.floor(x,z)-14.349)<.001);
  const [X,Z]=towerWay[3][1];
  assert.ok(Math.abs(ground(X,Z)+parkLift(X,Z,ground)-15.359)<.001);
});

test('the lower timber connects all five columns and leaves the terrace open',()=>{
  for(const {columns,ties,batches} of [site,build(true)]){
    assert.equal(ties.length,4);
    for(const [i,[a,b]] of ties.entries()){
      for(const [p,[x,z]] of [[a,columns[i]],[b,columns[i+1]]]){
        assert.ok(Math.hypot(p.x-x,p.z-z)<.001);
        assert.ok(p.y-.088-deck(x,z)>2.2);
      }
    }
    assert.equal(batches.pave.ni,64*4*6);
    assert.ok(batches.pave.nv<=644);
  }
});
