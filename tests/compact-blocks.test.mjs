import assert from 'node:assert/strict';
import test from 'node:test';
import {Buf,lin} from '../world.js';
import {villas} from '../garden-lane.js';
import {compactBlocks} from '../compact-blocks.js';
import roofs from '../data/compact.json' with {type:'json'};

// The renderer only needs the drawing commands and dimensions for these
// geometry tests. Do not allocate a DOM or a native canvas for every sheet.
function build(tops,ground=()=>0){
  const mats={},night=[],batches={};
  const buf=name=>batches[name]??=new Buf();
  const noop=()=>{};
  const g=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  const before=globalThis.document;
  try{
    globalThis.document={createElement:()=>({getContext:()=>g})};
    compactBlocks(tops,{buf,lin,ground,mats,night});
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
