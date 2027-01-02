import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin} from '../world.js';
import {villas} from '../garden-lane.js';
import {compactBlocks} from '../compact-blocks.js';
import roofs from '../data/compact.json' with {type:'json'};

// The renderer only needs the drawing commands and dimensions for these
// geometry tests. Do not allocate a DOM or a native canvas for every sheet.
function build(tops,ground=()=>0,D){
  const mats={},night=[],batches={};
  const buf=name=>batches[name]??=new Buf();
  const noop=()=>{};
  const g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  const before=globalThis.document;
  try{
    globalThis.document={createElement:()=>({getContext:()=>g})};
    compactBlocks(tops,{buf,lin,ground,mats,night,D});
  }finally{
    if(before===undefined)delete globalThis.document;
    else globalThis.document=before;
  }
  return {mats,night,...batches};
}

test('all compact blocks share three materials within the mobile geometry and texture budgets',()=>{
  const {mats,night,compactHome,compactTower,compactRoof}=build(roofs);
  assert.equal(Object.keys(mats).length,3);
  assert.equal(night.length,2);
  let bytes=0,n=0;
  for(const {map,emissiveMap} of Object.values(mats)){
    for(const t of [map,emissiveMap])if(t){
      const {width,height}=t.image;
      assert.ok(width<=512&&height<=512);
      bytes+=4*width*height;
    }
  }
  assert.ok(bytes<=3*1024*1024);
  for(const {P,U,I,nv,ni} of [compactHome,compactTower,compactRoof]){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    assert.equal(ni%3,0);
    n+=nv;
  }
  assert.ok(n<350000);
  assert.ok(compactHome.nv+compactTower.nv+compactRoof.nv>=roofs.reduce((s,t)=>s+4*t.p.length,0));
});

const rect=[[0,0],[0,8],[12,8],[12,0]];
const home={st:0,lo:1,top:11.5,floors:3,p:rect,gardenVilla:true};
function heights(b){
  const y=b.P.subarray(0,b.nv*3).filter((_,i)=>i%3===1);
  return [Math.min(...y),Math.max(...y)];
}

test('both ring windings face outward, meet sloping terrain and keep the original ridge elevation',()=>{
  for(const p of [rect,[...rect].reverse()]){
    const {compactHome:h,compactRoof:r}=build([{...home,p}],x=>.5-x*.25);
    assert.equal(h.nv,16);
    assert.ok(heights(h)[0]<-2.5);
    assert.ok(heights(h)[1]<home.top);
    assert.equal(heights(r)[1],home.top);
    for(let j=0;j<h.nv;j++){
      const dx=h.P[j*3]-6,dz=h.P[j*3+2]-4;
      assert.ok(dx*h.N[j*4]+dz*h.N[j*4+2]>0);
    }
  }
});

test('flat courtyard roofs preserve the concave plan without spanning the courtyard',()=>{
  const p=[[0,0],[12,0],[12,6],[8,6],[8,2],[4,2],[4,6],[0,6]];
  const {compactRoof:b}=build([{...home,p,flat:true}]);
  assert.deepEqual(heights(b),[home.top,home.top]);
  let area=0;
  for(let j=0;j<b.ni;j+=3){
    const [a,c,d]=[b.I[j]*3,b.I[j+1]*3,b.I[j+2]*3],V=b.P;
    area+=.5*Math.abs((V[c]-V[a])*(V[d+2]-V[a+2])-(V[d]-V[a])*(V[c+2]-V[a+2]));
  }
  assert.equal(area,12*6-4*4);
});

test('A and B terrace slope finishes face north and south independently of entrance direction',()=>{
  for(const [a,b] of [[8,0],[0,8]]){
    const p=[[0,a],[5,a],[5,b],[0,b]];
    const {compactRoof:r}=build([{...home,p,terrace:'kp'}]);
    const tones=new Map();
    for(let j=0;j<r.nv;j++){
      const ny=r.N[j*4+1],nz=r.N[j*4+2];
      if(ny>0&&nz)tones.set(Math.sign(nz),r.C[j*4]);
    }
    assert.ok(tones.get(-1)<tones.get(1));
    assert.equal(heights(r)[1],home.top);
  }
});

test('the shell exclusions match the twelve detailed villas on 十八街 exactly',()=>{
  const street=roofs.filter(r=>r.street18);
  const detailed=villas.filter(v=>v.plan||v.feature);
  assert.equal(street.length,12);
  assert.deepEqual(street.map(r=>r.p),detailed.map(v=>v.p.map(pair=>pair.map(n=>Math.round(n*100)/100))));
  assert.equal(street.filter(r=>r.name==='绿怡花园18街2号').length,1);
});

test('only the matched club shell stops at the clock parapet, retaining the survey height for the map',()=>{
  const club=roofs.find(t=>t.p[0][0]===654.2&&t.p[0][1]===-875);
  const D={waterClub:true};
  const {compactRoof,compactTower}=build([club],undefined,D);
  for(const mesh of [compactRoof,compactTower])assert.ok(Math.abs(heights(mesh)[1]-49.826)<.001);
  assert.equal(club.top,58.3);
  assert.ok(Math.abs(heights(build([club]).compactRoof)[1]-club.top)<.001);
  const moved=structuredClone(club);
  moved.p[5][1]+=.01;
  assert.ok(Math.abs(heights(build([moved],undefined,D).compactRoof)[1]-club.top)<.001);
  const lobby=build([{...club,clubLobby:true}],undefined,D).compactTower;
  assert.equal(compactTower.nv-lobby.nv,8*4);
  for(let j=0;j<lobby.nv;j+=4){
    const x=lobby.P[j*3],z=lobby.P[j*3+2];
    assert.ok(![...club.p.slice(5,12),club.p[17]].some(([X,Z])=>Math.hypot(x-X,z-Z)<.001));
  }
  const fallback=build([{...moved,clubLobby:true}],undefined,D).compactTower;
  assert.equal(fallback.nv,compactTower.nv);
});

test('the compact terminal leaves exactly its south wall open for the boarding bays',()=>{
  const terminal=roofs.find(t=>t.terminal);
  const {compactRoof,compactTower}=build([terminal]);
  const generic=build([{...terminal,terminal:false}]);
  assert.equal(compactRoof.ni,generic.compactRoof.ni);
  assert.equal(compactTower.nv,generic.compactTower.nv-4);
  const wallEdges=[];
  for(let i=0;i<compactTower.nv;i+=4){
    const [x,,z]=compactTower.P.subarray(i*3,i*3+3);
    wallEdges.push(terminal.p.findIndex(([a,b])=>Math.hypot(x-a,z-b)<.001));
  }
  assert.deepEqual(wallEdges,[0,1,3,4,5]);
});

test('compact shops replace only the two exact 福怡路 rings and shade the south mall reveals',async()=>{
  const {default:data}=await import('../data/world.json',{with:{type:'json'}});
  const D={fuyi:true,buildings:data.buildings};
  const rows=structuredClone(roofs.filter(t=>t.st===3&&t.floors===2));
  const original=structuredClone(rows);
  build(rows,undefined,D);
  const fitted=rows.filter(t=>t.fuyi);
  assert.deepEqual(fitted.map(t=>t.fuyi).sort(),[1710,1713]);
  assert.deepEqual(fitted.map(t=>t.p),original.filter((_,i)=>rows[i].fuyi).map(t=>t.p));
  const shifted=structuredClone(original);
  for(const t of shifted)t.p[0][0]+=.01;
  build(shifted,undefined,D);
  assert.ok(!shifted.some(t=>t.fuyi));
  const centre=roofs.find(t=>t.mall);
  const fittedMall=build([centre]),generic=build([{...centre,mall:false}]);
  assert.equal(fittedMall.compactTower.nv,generic.compactTower.nv-8);
  // Extra slab corners over the west arcade and one opaque bevel, then the
  // low front: its roof panels with their back walls and the parapet faces
  // that the lowered storeys add along 鸿福路.
  assert.equal(fittedMall.compactRoof.nv,generic.compactRoof.nv+84);
});

test('coincident party walls keep the deeper face and preserve differing parapet heights',()=>{
  const a={...home,gardenVilla:false,flat:true,floors:4,lo:-.8};
  const b={...a,p:rect.map(([x,z])=>[x+12,z]),lo:-.3};
  for(const pair of [[a,b],[b,a]]){
    const h=build(pair).compactHome;
    assert.equal(h.nv,28);
    const edge=[];
    for(let i=0;i<h.nv*3;i+=12){
      const p=h.P.slice(i,i+12);
      if([0,3,6,9].every(j=>p[j]===12))edge.push(Math.min(p[1],p[4]));
    }
    assert.equal(edge.length,1);
    assert.ok(Math.abs(edge[0]-(a.lo-.18))<1e-5);
  }
  assert.equal(build([a,{...b,top:b.top+.1}]).compactHome.nv,32);
  // With ground below both foundations the taller wall spans both.
  for(const pair of [[a,{...b,top:b.top+.1}],[{...b,top:b.top+.1},a]]){
    const h=build(pair,()=>-1).compactHome;
    assert.equal(h.nv,28);
    for(let i=0;i<h.nv*3;i+=12){
      const p=h.P.slice(i,i+12);
      if([0,3,6,9].every(j=>p[j]===12))assert.ok(Math.abs(p[7]-b.top-.1)<1e-5);
    }
  }
  assert.equal(build([a,{...b,p:b.p.map(([x,z])=>[x+.01,z])}]).compactHome.nv,32);
});
