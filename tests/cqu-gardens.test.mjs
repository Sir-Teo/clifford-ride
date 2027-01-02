import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {cquPoint,cquSites,fitCqu,vergeGaps,vergeKerb} from '../cqu-site.js';
import {cquTrees} from '../cqu-parking.js';
import {cquGate,cquLift,makeCquGardens} from '../cqu-gardens.js';

W.setData(data);
W.prepRoads();
const sites=fitCqu(cquSites,W.ground);
const close=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
const lift=(x,z)=>cquLift(x,z,sites,W.ground);
const height=(x,z)=>W.ground(x,z)+lift(x,z);
const soil=[],walls=[],faces={},mats={bquTile:{}},labels=[];
const plants=makeCquGardens({
  ground:W.ground,lin:W.lin,rng:W.rng,mats,walls,roads:W.roads,
  buf(m){return {quad(a,b,c,d,n,uv,col){
    (faces[m]??=[]).push([a,b,c,d]);
    if(m==='lane'&&col.every((v,i)=>v===W.lin('#806a55')[i]))soil.push([a,b,c,d]);
    if(![...a,...b,...c,...d,...n,...uv.flat(),...col].every(Number.isFinite))
      throw new Error('Non-finite '+m+' panel');
    close(Math.hypot(...n),1);
  }}},
  cv:()=>[{},{fillRect(){},strokeRect(){},fillText(t){labels.push(t)},
    beginPath(){},arc(){},stroke(){},lineTo(){},moveTo(){},fill(){}}],tx:()=>null
},sites);

test('oblique ironwork blends partial coverage and leaves the depth buffer open',()=>{
  assert.ok(mats.cquIron.transparent&&mats.cquIron.forceSinglePass);
  assert.equal(mats.cquIron.depthWrite,false);
  assert.ok(mats.cquIron.alphaTest>0&&mats.cquIron.alphaTest<=.125);
});

test('paired gate piers leave 1.9 m clear across each stair',()=>{
  assert.ok(faces.bquTile.length>sites.length);
  assert.equal(faces.cquPlate.length,2*sites.length);
  // Some two storey homes have boards or pots in place of a rail.
  const rails=2*sites.length-faces.cquIron.length;
  assert.ok(rails>60&&rails<150,rails+' fronts without iron');
  assert.ok(walls.every(w=>w.length===4&&w.every(Number.isFinite)));
  {const n=Object.values(faces).reduce((sum,b)=>sum+2*b.length,0);assert.ok(n<350*sites.length,n+" triangles");}
  for(const s of sites){
    const {v,half,reach}=cquGate(s);
    assert.ok(labels.includes(W.roads[s.road].n));
    const point=(u,t)=>cquPoint(s,u,t);
    const near=walls.filter(([x,z,X,Z])=>Math.abs((x+X)/2-s.x)<s.width&&Math.abs((z+Z)/2-s.z)<22);
    const gap=(u,t)=>Math.min(...near.map(([x,z,X,Z])=>seg(...point(u,t),[x,z],[X,Z])[0]));
    assert.ok(v<=12.8&&v>=12.6&&reach>v);
    for(const sign of [-1,1]){
      close(gap(sign*(half+.5),v-.12),0);
      close(gap(sign*(s.width/2-.14),v-.12),0);
    }
    for(let i=0;i<=10;i++)assert.ok(gap(0,10.8+(reach-10.8)*i/10)>.95,'gate '+s.index);
    close(W.roadGap(...point(0,reach)),s.road===4?2.1:0,.056);
  }
});

test('thresholds reach the kerb or the raised pavement on 绿怡南路',()=>{
  for(const s of sites){
    const {v,reach}=cquGate(s);
    const point=(u,z)=>cquPoint(s,u,z);
    close(height(...point(0,10.8)),s.base,.012);
    // A 24 cm kerb closes the planting. Beyond it the road is level.
    const edge=vergeKerb(s)?vergeKerb(s)-.001:reach;
    close(lift(...point(0,edge)),s.road===4?.26:.24,.008);
    if(s.road!==4){
      close(lift(...point(3,13.4)),.24);
      close(lift(...point(3,14.3)),.124);
      close(lift(...point(0,14.3)),.124);
    }else close(lift(...point(3,(v+s.kerb(3)-2.1)/2)),.07);
    close(lift(...point(0,reach+.08)),0);
    close(lift(...point(0,10.76)),0);
    let last=height(...point(0,10.8));
    for(let i=1;i<=60;i++){
      const p=point(0,10.8+(edge-10.8)*i/60);
      assert.ok(lift(...p)>.03,'submerged '+s.index);
      const y=height(...p);
      assert.ok(Math.abs(y-last)<.095,'surface jump at '+s.index);
      last=y;
    }
  }
});

test('bicycle contact follows the paving triangles and smooths stair nosings',()=>{
  let treads=0;
  // The slab across the planting is cement, the rest of the kerb batch is
  // the kerb itself and the edges of the passages.
  const slabs=faces.kerb.filter(p=>sites.some(s=>Math.abs((p[0][0]+p[2][0])/2-s.x)<.01&&Math.abs(Math.abs(p[0][0]-s.x)-.95)<.01&&Math.abs(Math.abs(p[2][0]-p[0][0])-1.9)<.01));
  for(const p of [...faces.pave,...slabs]){
    const step=p[0][1]===p[1][1]&&p[2][1]===p[3][1];
    if(step)treads++;
    for(const ids of [[0,1,2],[0,2,3]]){
      const [x,y,z]=[0,1,2].map(a=>ids.reduce((sum,j)=>sum+p[j][a],0)/3);
      close(height(x,z),y,step?.111:.0002);
    }
  }
  assert.ok(treads>sites.length);
});

test('planted beds and pots clear the central passage and facade',()=>{
  assert.ok(plants.length>sites.length*2);
  for(const {x,y,z,k,s} of plants){
    assert.ok(k===2&&s>0&&y>W.ground(x,z),[k,s,y,x,z].join());
    const site=sites.find(t=>Math.abs(x-t.x)<=t.width/2+.001&&Math.abs(z-t.z-12.5*t.side)<1);
    assert.ok(site&&!W.inside(site.p,x,z));
    const u=x-site.x,v=site.side*(z-site.z-u*site.slope);
    // Jars stand on the gate piers, above head height. Beds stay clear.
    if(Math.abs(Math.abs(u)-1.28)<.001){
      assert.ok(s<.38&&y>site.base+1.1&&Math.abs(v-cquGate(site).v+.12)<.3,[s,y-site.base,v-cquGate(site).v].join());
      continue;
    }
    if(s<.245&&site.pitched){
      assert.ok(Math.abs(v-cquGate(site).v+.12)<.02&&Math.abs(u)>1.5&&y<site.base+1.6);
      continue;
    }
    assert.ok(v<=12.8&&v-.85*s>11.78&&Math.abs(u)-s>1.56);
  }
});

test('each tree well sits flush with the apron under one adjusted street trunk',()=>{
  const avenue=sites.filter(s=>s.road===4);
  const trunks=cquTrees().filter(t=>t.k===0&&!t.lean&&avenue.some(s=>Math.abs(t.x-s.x)<s.width/2&&Math.abs(t.z-s.z)<22)),used=new Set();
  assert.equal(soil.length,trunks.length);
  for(const p of soil){
    const x=(p[0][0]+p[2][0])/2,z=(p[0][2]+p[2][2])/2;
    const tree=trunks.find(t=>Math.hypot(x-t.x,z-t.z)<1e-5);
    assert.ok(tree&&!used.has(tree));
    used.add(tree);
    for(const [u,y,v] of p){
      close(y,W.ground(u,v)+.07);
      assert.ok(Math.hypot(x-u,z-v)>.48);
    }
  }
});

test('garden awnings slope away from the wall and keep the gate open',()=>{
  const shelters=faces.white;
  assert.ok(shelters.length>100&&shelters.length<sites.length);
  for(const [a,b,c,d] of shelters){
    const mid=(a[0]+c[0])/2;
    const site=sites.find(s=>Math.abs(mid-s.x)<s.width/2&&
      Math.abs((a[2]-s.z-(a[0]-s.x)*s.slope)*s.side-10.85)<.001);
    assert.ok(site);
    assert.ok(a[1]>b[1]&&c[1]===b[1]&&d[1]===a[1]);
    assert.ok(a[1]>site.base+3.4&&b[1]>site.base+3);
    for(const [x,,z] of [a,b,c,d]){
      const u=x-site.x,v=(z-site.z-site.slope*u)*site.side;
      assert.ok(Math.abs(u)>1.3&&Math.abs(u)<site.width/2&&v<cquGate(site).v);
    }
  }
});

test('two pinwheels on the north side of Fifth stay off the open path',()=>{
  const s=sites.find(s=>s.road===696&&s.index===95);
  for(const u of [2.9,3.64]){
    const [x,z]=cquPoint(s,u,cquGate(s).v-.174);
    const blades=faces.metal.filter(([[a,,b]])=>Math.hypot(x-a,z-b)<.001);
    assert.equal(blades.length,6);
    for(const q of blades)assert(q.every(([a])=>a>s.x+1.56&&a<s.x+s.width/2));
  }
});

test('trees and their beds keep inside the kerb, and passages carry it across',()=>{
  const rows=sites.filter(s=>s.road!==4);
  let n=0;
  for(const t of cquTrees().filter(t=>t.k===0)){
    const s=rows.find(s=>Math.abs(t.x-s.x)<s.width/2&&Math.abs((t.z-s.z-(t.x-s.x)*s.slope)*s.side-13.57)<.01);
    if(!s)continue;
    n++;
    assert.ok(t.lean[1]*s.side>.12&&t.lean[1]*s.side<.31,'leans to the road');
    assert.ok(Math.abs(t.x-s.x)>1.9);
    close(lift(t.x,t.z),.24);
  }
  assert.ok(n>600);
  for(const {s,u,U} of vergeGaps.filter(g=>!g.end)){
    const x=(u+U)/2;
    close(lift(...cquPoint(s,x,15)),.124);
    assert.ok(lift(...cquPoint(s,x,14.06))>=.17);
  }
});
