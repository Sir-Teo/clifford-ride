import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {clubPool} from '../club-pool.js';
import {flumeAt,flumeLength} from '../club-flume.js';
import {canal,lagoon,upperWalk,lowerWalk,channelDeck,gardenDeck,walkTop} from '../club-water.js';
import {atWaterClub} from '../water-club.js';

W.setData(data);
W.prepRoads();
const panels={},mats={},boxes=[],poles=[],walls=[],spans=[],labels=[];
const trees=clubPool({buf:k=>panels[k]??=new W.Buf(),lin:W.lin,mats,walls,
  box:(...a)=>boxes.push(a),cyl:(...a)=>poles.push(a),beam:(...a)=>spans.push(a),
  sign:(...a)=>labels.push(a),ball(){}});
const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{
  const [X,Z]=p[(i+1)%p.length];
  return s+x*Z-X*z;
},0))/2;

test('both water planes fit the correct apron, clear the promenades and sit above the terrain',()=>{
  const b=panels.clubWater;
  let sum=0;
  for(let i=0;i<b.ni;i+=3){
    const v=Array.from(b.I.subarray(i,i+3),j=>Array.from(b.P.subarray(3*j,3*j+3)));
    assert.equal(v[0][1],v[1][1]);
    assert.equal(v[1][1],v[2][1]);
    sum+=area(v.map(([x,,z])=>[x,z]));
    for(const [x,y,z] of v){
      assert.ok(y>W.ground(x,z)+.016,`emergent terrain at ${x}, ${z}`);
      assert.ok(W.inside(y<33.3?gardenDeck:channelDeck,x,z));
      assert.ok(!W.inside(upperWalk,x,z)&&!W.inside(lowerWalk,x,z));
      assert.ok(W.roadGap(x,z)>3);
    }
  }
  assert.ok(Math.abs(sum-area(canal)-area(lagoon))<.01);
  for(const ring of [lagoon,canal,upperWalk,lowerWalk,gardenDeck,channelDeck]){
    for(let i=0;i<ring.length;i++){
      const span=[...ring[i],...ring[(i+1)%ring.length]];
      assert.ok(walls.some(w=>span.every((v,j)=>w[j]===v)),`missing bike barrier at ${span}`);
    }
  }
  assert.ok(labels.some(([t])=>t==='CLIFFORD WONDERLAND'));
});

test('compact trims dry coping while keeping both water areas, barriers and lit steps exact',()=>{
  const walls=[],meshes={};
  clubPool({compact:true,buf:m=>meshes[m]??=new W.Buf(),lin:W.lin,mats:{},walls,
    box(){},sign(){},cyl(){},beam(){},ball(){}});
  const water=meshes.clubWater;
  for(const name of ['clubWater','canalLight']){
    const a=meshes[name],b=panels[name];
    assert.deepEqual(a.P.subarray(0,3*a.nv),b.P.subarray(0,3*b.nv));
    assert.deepEqual(a.U.subarray(0,2*a.nv),b.U.subarray(0,2*b.nv));
    assert.deepEqual(a.I.subarray(0,a.ni),b.I.subarray(0,b.ni));
  }
  const areas=[0,0];
  for(let i=0;i<water.ni;i+=3){
    const t=water.I.subarray(i,i+3);
    const k=water.P[3*t[0]+1]<33.3?0:1;
    areas[k]+=area(Array.from(t,j=>[water.P[3*j],water.P[3*j+2]]));
  }
  assert.ok(Math.abs(areas[0]-area(lagoon))<.01);
  assert.ok(Math.abs(areas[1]-area(canal))<.01);
  for(const ring of [lagoon,canal,channelDeck,gardenDeck]){
    for(const [i,[x,z]] of ring.entries()){
      const [u,v]=ring[(i+1)%ring.length];
      assert.ok(walls.some(([a,b,c,d])=>a===x&&b===z&&c===u&&d===v));
    }
  }
  // Match all four stepped profiles through the lit bank, including
  // the outermost vertical. Expanding a simplified path would skew them.
  const stone=meshes.canalStone;
  for(let i=65;i<=91;i++){
    const [x,z]=canal[i],[a,b]=canal[i-1],[u,v]=canal[i+1];
    const len=Math.hypot(u-a,v-b);
    for(let j=0;j<4;j++){
      const f=(.33+j*.29)/len;
      const X=x+(v-b)*f,Z=z-(u-a)*f;
      assert.ok(stone.P.subarray(0,stone.nv*3).some((n,k)=>k%3===0&&
        Math.abs(n-X)<.0001&&Math.abs(stone.P[k+2]-Z)<.0001));
    }
  }
});

test('open slide descends smoothly, including at the two changes of curvature and level exit',()=>{
  let last=flumeAt(0);
  for(let i=1;i<=2400;i++){
    const v=flumeAt(i*flumeLength/2400);
    assert.ok(v.y<last.y&&v.y>33.17);
    assert.ok(Math.abs(Math.hypot(v.dx,v.dz)-1)<1e-9);
    assert.ok(Math.hypot(last.dx-v.dx,last.dz-v.dz)<.015);
    assert.ok(Math.abs(Math.hypot(v.x-last.x,v.z-last.z)-flumeLength/2400)<1e-6);
    assert.ok(W.inside(lagoon,v.x,v.z));
    if(i>=2390)for(const s of [-1,1])
      assert.ok(W.inside(lagoon,v.x+s*.82*v.dz,v.z-s*.82*v.dx));
    last=v;
  }
  assert.ok(last.y<33.5&&flumeAt(flumeLength-.1).y-last.y<.001);
});

test('the stair opens onto both landings and clears the promenade rail',()=>{
  const steps=boxes.filter(([,x,,,w,h])=>Math.abs(x-710.74)<.001&&w===1.43&&h===.16);
  assert.equal(steps.length,28);
  assert.ok(Math.abs(steps.at(-1)[2]+.16-walkTop)<.02);
  assert.ok(W.inside(lowerWalk,steps.at(-1)[1],steps.at(-1)[3]));
  for(const [,x,y,z,w,h] of boxes){
    if((z< -787.4&&z> -787.65&&y>43.47)||(z> -783.5&&z< -783.2&&y>walkTop+.1&&y<walkTop+1.3))
      assert.ok(Math.abs(x-710.74)>w/2+.62,JSON.stringify([x,y,z,w,h]));
  }
});

test('the whole park builds finite indexed batches, rooted palms and clear approaches',()=>{
  for(const [m,b] of Object.entries(panels)){
    assert.ok(b.ni>0&&b.ni%3===0,m);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
  }
  for(const [,p,q,w,h] of spans)assert.ok(p.distanceTo(q)>1e-4&&w>0&&h>0);
  for(const [,x,y,z,w,h,d] of boxes)assert.ok([x,y,z].every(Number.isFinite)&&w>0&&h>0&&d>0);
  for(const [,x,y,z,r,h] of poles)assert.ok([x,y,z].every(Number.isFinite)&&r>0&&h>0);
  assert.ok(trees.filter(t=>t.k===1).length>20);
  for(const {x,y,z} of trees){
    if(x<635){assert.ok(y===undefined&&W.roadGap(x,z)>6);continue}
    assert.ok(y>W.ground(x,z)&&W.roadGap(x,z)>1);
    if(y<walkTop-.05)assert.ok(!W.inside(canal,x,z)&&!W.inside(upperWalk,x,z)&&!W.inside(lowerWalk,x,z));
  }
  assert.ok(atWaterClub({x:633,z:-809,k:2}));
  assert.ok(!atWaterClub({x:619,z:-809,k:2}));
});

test('the four splash plumes recycle below the surface and share the pool clock',async()=>{
  const {waterTime}=await import('../club-water.js');
  const b=panels.clubSpray;
  const shader={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>',uniforms:{}};
  mats.clubSpray.onBeforeCompile(shader);
  assert.equal(shader.uniforms.jetTime,waterTime);
  const landing=[[700.878,-807.41],[702.107,-805.91],[724.64,-805.24],[704.31,-799.3]];
  const count=landing.map(()=>0);
  for(let j=0;j<b.nv;j++){
    if(b.U[2*j]<1.5)continue;
    const [x,y,z]=b.P.subarray(3*j,3*j+3);
    assert.ok(y<33.17&&W.inside(lagoon,x,z));
    const patch=landing.findIndex(([a,c])=>Math.hypot(x-a,z-c)<.38);
    assert.ok(patch!==-1);
    count[patch]++;
  }
  assert.ok(count.every(n=>n>100));
});

test('both profiles keep the two scripts, rainbow and lit stairs on the western canal edge',()=>{
  for(const compact of [false,true]){
    const meshes={},night=[],labels=[],walls=[],mats={};
    clubPool({compact,buf:m=>meshes[m]??=new W.Buf(),lin:W.lin,mats,walls,night,
      box(){},
      cyl(){},beam(){},ball(){},sign:(...q)=>labels.push(q)});
    const [cn,en]=['祈福缤纷世界','CLIFFORD WONDERLAND'].map(text=>labels.find(([t])=>t===text));
    const stone=meshes.canalStone;
    const sill=[];
    for(let i=0;i<stone.nv;i++){
      const [x,y,z]=stone.P.subarray(i*3,i*3+3);
      if(Math.abs(x-749.66)<.001&&Math.abs(y-34.47)<.001)sill.push(z);
    }
    assert.ok(Math.min(...sill)<en[3]&&Math.max(...sill)>cn[3]);
    for(const label of [cn,en])assert.ok(label[2]-label[6]/2>34.47);
    const {P,C,I,ni}=meshes.canalLight;
    const bands=new Map();
    for(let k=0;k<ni;k+=3){
      const [a,b,c]=I.subarray(k,k+3);
      if(P[3*a]!==749.5)continue;
      const [A,B,D]=[a,b,c].map(i=>P.subarray(3*i,3*i+3));
      for(const [x,y,z] of [A,B,D]){
        assert.equal(x,749.5);
        assert.ok(cn[3]-cn[5]/2>z&&z>en[3]+en[5]/2);
        assert.ok(Math.hypot(y-35.36,z+790.02)<.7001);
      }
      assert.ok((B[1]-A[1])*(D[2]-A[2])>(B[2]-A[2])*(D[1]-A[1]));
      const key=String(C.subarray(4*a,4*a+3));
      if(!bands.has(key))bands.set(key,[]);
      bands.get(key).push(A[1],B[1],D[1]);
    }
    const stripes=[...bands.values()];
    assert.equal(stripes.length,8);
    for(const [j,row] of stripes.entries()){
      if(j)assert.ok(Math.max(...row)<Math.max(...stripes[j-1]));
      if(j===0||j===7)assert.equal(row.length,9);
      else{
        assert.equal(row.length,12);
        assert.ok(Math.abs(Math.max(...row.slice(0,6))-Math.max(...row.slice(6))-.044)<.001);
      }
    }
    assert.deepEqual([5,7,10,12].map(i=>en[7].fg[i]),['#ed181c','#ffbd19','#6adb12','#0587ff']);
    for(const key of ['canalLight','canalStone','clubWater']){
      const b=meshes[key];
      assert.ok(b.ni>0&&b.P.subarray(0,3*b.nv).every(Number.isFinite));
      assert.ok(night.some(([m,k])=>m===mats[key]&&k>0));
    }
    const edge=meshes.canalLight;
    for(let j=0;j<3;j++){
      const y=33.794+j*.135;
      assert.ok(edge.P.subarray(0,edge.nv*3).some((v,i)=>i%3===1&&Math.abs(v-y)<.001));
    }
    assert.ok(!compact||!meshes.clubSpray);
    for(const ring of [upperWalk,lowerWalk,canal])for(const [x,z] of ring)
      assert.ok(walls.some(([u,v])=>u===x&&v===z));
  }
});

test('four woven globes share the canal light batch and sit on the bronze stems',()=>{
  const {P,U,I,ni}=panels.canalLight;
  const stems=spans.filter(([m,a,b,w])=>m==='metal'&&w===.048&&b.y>36).map(([,a,b])=>b);
  assert.equal(stems.length,4);
  const faces=stems.map(()=>0);
  for(let i=0;i<ni;i+=3){
    const ids=I.subarray(i,i+3);
    if(U[2*ids[0]]>=0){
      assert.ok(ids.every(j=>U[2*j]>=0));
      continue;
    }
    const lamp=stems.findIndex(p=>Math.abs(P[3*ids[0]+2]-p.z)<.25);
    assert.notEqual(lamp,-1);
    const p=stems[lamp];
    for(const j of ids){
      assert.ok(U[2*j]<-.5&&U[2*j+1]>=0&&U[2*j+1]<=1);
      const r=Math.hypot(P[3*j]-p.x,P[3*j+1]-p.y,P[3*j+2]-p.z);
      assert.ok(Math.abs(r-.245)<.0001);
    }
    faces[lamp]++;
  }
  assert.ok(faces.every(n=>n>0&&n<=72));
  assert.equal(mats.canalLight.map,null);
});

test('three blue and gold fittings hug the curved fascia above water and below the cyan band',()=>{
  // Compact and full canalLight vertices and indices are compared above.
  const {P,C,nv}=panels.canalLight;
  const fittings=[[],[],[]];
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3);
    if(x<761.9||x>762.5||z< -782.8||z> -780.7||y>=34.53)continue;
    assert.ok(y>33.6&&W.inside(canal,x,z));
    const [a,b]=canal[z> -781.99?68:69],[u,v]=canal[z> -781.99?69:70];
    const relief=((x-a)*(b-v)+(z-b)*(u-a))/Math.hypot(u-a,v-b);
    assert.ok(relief>.01&&relief<.1);
    fittings[z> -781.4?0:z> -782.1?1:2].push(C[4*i]>C[4*i+2]);
  }
  for(const points of fittings)assert.ok(points.includes(true)&&points.includes(false));
});

test('compact water court stays below 7,000 static triangles including the signs and railings',()=>{
  let count=0;
  const meshes={};
  const plants=clubPool({compact:true,buf:m=>meshes[m]??=new W.Buf(),lin:W.lin,mats:{},walls:[],night:[],
    box(){count+=12},cyl(m,x,y,z,r,h,c,sides=14){count+=4*sides},
    put(m,g){count+=(g.index?.count??g.attributes.position.count)/3},
    beam(){count+=12},sign(){count+=2}});
  for(const mesh of Object.values(meshes)){
    count+=mesh.ni/3;
    assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
  }
  assert.ok(count<7000,count);
  assert.ok(plants.length<110);
});

test('the crescent flares over water, with low planting and a bow anchored on dry land',()=>{
  for(const compact of [false,true]){
    const meshes={};
    const plants=clubPool({compact,buf:m=>meshes[m]??=new W.Buf(),lin:W.lin,mats:{},walls:[],
      box(){},beam(){},ball(){},cyl(){},sign(){}});
    assert.ok(!plants.some(p=>p.k===2&&p.x>747.5&&p.x<750&&p.z< -783&&p.z> -803));
    const beds=plants.filter(p=>p.k===2&&Math.abs(p.y-34.26)<.001);
    assert.equal(beds.length,8);
    for(const p of beds)assert.ok(p.s<.9&&!W.inside(canal,p.x,p.z));
    const {P,N,nv}=meshes.canalStone;
    const points=Array.from({length:nv},(_,i)=>P.subarray(3*i,3*i+3));
    assert.ok(N.subarray(0,nv*3).every(Number.isFinite));
    const has=(x,y,z)=>points.some(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.001);
    assert.ok(has(758.77,34.58,-790.84));
    // Check the actual edges, not just the silhouette. Each upright
    // spans the deck and handrail, including the two raised tips.
    const upright=[];
    const {I,ni}=meshes.canalStone;
    for(let i=0;i<ni;i+=3){
      const tri=Array.from(I.subarray(i,i+3),j=>points[j]);
      const bottom=tri.filter(([x,y,z])=>x>756&&Math.abs(y-34.12)<.001&&Math.abs(z+790.84)<2.4);
      const top=tri.filter(([x,y,z])=>x>756&&y>34.55&&Math.abs(z+790.84)<2.7);
      for(const b of bottom)for(const t of top)upright.push([b,t]);
    }
    assert.ok(upright.length>=(compact?80:400));
    for(const side of [-1,1]){
      const a=side*7*Math.PI/12;
      const at=(p,x,y,z)=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<.001;
      assert.ok(upright.some(([bottom,top])=>
        at(bottom,756.71+1.74*Math.cos(a),34.12,-790.84+2.31*Math.sin(a))&&
        at(top,756.71+2.06*Math.cos(a),35.34,-790.84+2.63*Math.sin(a))));
      for(const [x,y,z] of [[752.35,34.26,-797.28],[748.6,33.62,-808.77]]){
        const X=x+side*.12,Z=z-side*.12*.326;
        assert.ok(has(X,y,Z)&&!W.inside(canal,X,Z));
      }
    }
    assert.ok(has(750.355,38.495,-802.98588));
  }
});
