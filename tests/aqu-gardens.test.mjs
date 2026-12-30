import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {aquDoor,aquPoint,aquSites,fitAqu} from '../aqu-site.js';
import {bquGate} from '../bqu-gardens.js';

import {aquLift,makeAquGardens} from '../aqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=fitAqu(aquSites,W.ground);
const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const lift=(x,z)=>aquLift(x,z,sites,W.ground);
const height=(x,z)=>W.ground(x,z)+lift(x,z);
const walls=[],night=[],faces={},mats={bquTile:{}},labels=[];
const plants=makeAquGardens({
  ground:W.ground,lin:W.lin,rng:W.rng,mats,walls,night,roads:W.roads,
  buf(m){return {quad(a,b,c,d,n,uv,col){
    (faces[m]??=[]).push([a,b,c,d]);
    if(![...a,...b,...c,...d,...n,...uv.flat(),...col].every(Number.isFinite))
      throw new Error('Non-finite '+m+' panel');
    close(Math.hypot(...n),1);
  }}},
  cv:()=>[{},{fillRect(){},strokeRect(){},fillText(t){labels.push(t)},
    beginPath(){},arc(){},stroke(){},lineTo(){},moveTo(){},bezierCurveTo(){},fill(){}}],tx:()=>null
},sites);

test('paired gate piers leave 1.32 m clear across each stair',()=>{
  assert.equal(faces.aquPlate.length,sites.length);
  assert.ok(faces.bquIron.length>=2*sites.length);
  assert.ok(faces.bquGlass.length>sites.length/4);
  assert.ok(night.some(([mat,strength])=>mat===mats.bquGlass&&strength>0));
  assert.ok(labels.includes('福祥十一街'));
  assert.ok(labels.includes('福祥八街'));
  assert.ok(!labels.includes('福华十一街'));
  assert.ok(walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  assert.ok(Object.values(faces).reduce((sum,b)=>sum+2*b.length,0)<300*sites.length);
  for(const s of sites){
    const {u:centre,v,half,reach}=bquGate(s);
    assert.ok(labels.includes(W.roads[s.road].n.replace(/^福华/,'福祥')));
    const point=(u,t)=>aquPoint(s,u+centre,t);
    const near=walls.filter(([x,z,X,Z])=>Math.abs((x+X)/2-s.x)<s.width&&Math.abs((z+Z)/2-s.z)<22);
    const gap=(u,t)=>Math.min(...near.map(([x,z,X,Z])=>seg(...point(u,t),[x,z],[X,Z])[0]));
    assert.ok(v===12.94&&reach>v);
    assert.equal(centre,aquDoor(s));
    for(const sign of [-1,1])close(gap(sign*.69,v-.35),0);
    for(let i=0;i<=10;i++)
      assert.ok(gap(0,10.8+(reach-10.8)*i/10)>=half-.001,'gate '+s.index);
    assert.ok(s.apron(centre)<=s.kerb(centre)+.001);
    assert.ok(W.roadGap(...point(0,reach))>-.02);
  }
});

test('thresholds reach the kerb or the raised pavements around the corners',()=>{
  for(const s of sites){
    const {v,reach}=bquGate(s);
    const point=(u,z)=>aquPoint(s,u+aquDoor(s),z);
    close(height(...point(0,10.8)),s.base,.012);
    // The end of the last tread follows the chord between its actual
    // corners, including where the pavement changes direction.
    const left=s.apron(aquDoor(s)-.66),right=s.apron(aquDoor(s)+.66);
    const lip=s.kerb(aquDoor(s))-s.apron(aquDoor(s))>.05?.26:.13;
    for(const [u,z] of [[-.65,left],[.65,right]]){
      const V=s.apron(aquDoor(s)+u);
      close(lift(...point(u,V-.001)),lip,.025);
    }
    assert.ok(Math.abs((left+right)*.5-reach)<.23);
    const u=-Math.sign(aquDoor(s))*s.width*.25;
    close(lift(...aquPoint(s,u,(v+s.apron(u))/2)),.07);
    close(lift(...point(0,reach+.05)),0);
    close(lift(...point(0,10.76)),0);
    let last=height(...point(0,10.8));
    for(let i=1;i<=60;i++){
      const p=point(0,10.8+(reach-10.8)*i/60);
      assert.ok(lift(...p)>.03,'submerged '+s.index);
      const y=height(...p);
      assert.ok(Math.abs(y-last)<.095,'surface jump at '+s.index);
      last=y;
    }
  }
});

test('frontage paving covers short gaps between detached homes',()=>{
  let count=0;
  for(const [i,s] of sites.entries()){
    const t=sites[i+1];
    if(!s.last||!t?.first||s.group!==t.group||s.n!==t.n||s.side!==t.side)continue;
    const gap=t.x-s.x-(s.width+t.width)/2;
    if(gap>0&&gap<6){
      const u=s.width/2+gap/2;
      close(lift(...aquPoint(s,u,13.19)),.07);
      count++;
    }
  }
  assert.ok(count>30);
});

test('bicycle contact follows the paving triangles and smooths stair nosings',()=>{
  let treads=0;
  for(const p of faces.pave){
    const step=p[0][1]===p[1][1]&&p[2][1]===p[3][1];
    if(step)treads++;
    for(const ids of [[0,1,2],[0,2,3]]){
      const [x,y,z]=[0,1,2].map(a=>ids.reduce((sum,j)=>sum+p[j][a],0)/3);
      close(height(x,z),y,step?.111:.0002);
    }
  }
  assert.ok(treads>sites.length);
});

test('planted beds clear the central passage and facade',()=>{
  assert.ok(plants.length>sites.length);

  for(const {x,y,z,k,s} of plants){
    assert.ok(k===2&&s>0&&y>W.ground(x,z));
    const site=sites.find(t=>Math.abs(x-t.x)<=t.width/2+.001&&Math.abs(z-t.z-12.5*t.side)<1);
    assert.ok(site&&!W.inside(site.p,x,z));
    const u=x-site.x,v=site.side*(z-site.z-u*site.slope);
    assert.ok(v-.85*s>11.78&&Math.abs(u-aquDoor(site))-s>1.1);
    assert.ok(v<=12.94);
  }
});

test('Third Street has one round finial and blue box beside the open gate',()=>{
  const s=sites.find(s=>s.road===692&&s.index===88);
  const [x,z]=aquPoint(s,aquDoor(s)+.9,12.64);
  const globe=faces.plain.filter(q=>q.every(([a,,b])=>Math.hypot(a-x,b-z)<.25));
  assert.equal(globe.length,50);
  const ys=globe.flat().map(p=>p[1]);
  close(Math.max(...ys)-Math.min(...ys),.472);
  assert(faces.metal.some(q=>q.every(([a,,b])=>a>x+.26&&a<x+.6&&b>z+.09&&b<z+.31)));
});
