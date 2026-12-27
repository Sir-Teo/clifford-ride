import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {compactBlocks} from '../compact-blocks.js';
import {compactStreets} from '../compact-streets.js';
import {frontageIndex} from '../compact-frontages.js';
import {rideStart} from '../ride-starts.js';
import {seg} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D}=W;

function build(){
  const cells={},walls=[],mats={},night=[],canopyLamps=[];
  const buf=m=>cells[m]??=new W.Buf();
  const noop=()=>{};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  const previous=globalThis.document;
  try{
    globalThis.document={createElement:()=>({getContext:()=>ctx})};
    compactBlocks(roofs,{D,buf,ground:W.ground,lin:W.lin,walls,mats,night,canopyLamps});
  }finally{
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  }
  return {cells,walls,mats,night,canopyLamps};
}

test('the compact survey binds exact street rings and skips replacement homes on 18th Street',()=>{
  const lookup=frontageIndex(D,roofs),count={};
  for(const t of roofs){
    const row=lookup(t);
    if(t.street18)assert.equal(row,undefined);
    if(!row)continue;
    count[row.kind]=(count[row.kind]??0)+1;
    const changed=structuredClone(t);
    changed.p[1][1]+=.01;
    assert.equal(lookup(changed),undefined);
  }
  assert.deepEqual(count,{aqu:1035,bqu:738,cqu:590,equ:68,hujing:366,hupan:78,garden:124});
});

test('the entire compact export including gate panels and garage bays stays within budget',()=>{
  const {mats,cells,walls,night,canopyLamps}=build();
  assert.ok(canopyLamps.length>800&&canopyLamps.length<1350,canopyLamps.length);
  for(const {x,z,h} of canopyLamps)assert.ok(Number.isFinite(x+z+h)&&h>1&&h<3.3,[x,z,h]);
  assert.equal(Object.keys(mats).length,3);
  assert.equal(night.length,2);
  assert.ok(mats.compactHome.alphaTest>0);
  let vertices=0,bytes=0;
  for(const m of Object.values(mats))for(const t of [m.map,m.emissiveMap])if(t){
    const {width,height}=t.image;
    assert.ok(width<=512&&height<=512);
    bytes+=4*width*height;
  }
  for(const {P,U,I,nv,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
  }
  assert.ok(vertices<350000,vertices+' vertices');
  assert.ok(bytes<=3*1024*1024,bytes);
  const {U,C,nv}=cells.compactHome;
  const switches=[0,0,0,0];
  let gates=0,garages=0;
  for(let i=0;i<nv;i+=4){
    if(U[2*i+1]<.75)continue;
    if(U[2*i]===1/512){gates++;switches[C[i*4+3]&3]++}
    if(U[2*i]===417/512)garages++;
  }
  assert.equal(gates,1035+(738-2)+590+366+208); // Two modeled gates at 福临十一街
  assert.equal(garages,78);
  assert.ok(switches.every(n=>n>100),switches);
  for(const hash of ['#aqu','#bqu','#cqu','#equ','#ride9','#hujing','#haojing']){
    const {x,z,h}=rideStart(hash);
    for(const [a,b,c,d] of walls){
      assert.ok([a,b,c,d].every(Number.isFinite));
      if(Math.hypot(x-a,z-b)>68)continue;
      for(let i=0;i<45;i+=.75)
        assert.ok(seg(x+i*Math.sin(h),z-i*Math.cos(h),[a,b],[c,d])[0]>1.35,hash);
    }
  }
});

test('the lakeside approaches and E parking share surveyed trees, paths and car pads',()=>{
  const cells={},noop=()=>{};
  const buf=name=>cells[name]??=new W.Buf();
  const env={D,buf,ground:W.ground,lin:W.lin,roads:W.roads,rng:W.rng,mats:{},walls:[],
    box:noop,sign:noop,cyl:noop};
  const {hupanPlants,equGround}=compactStreets(env);
  const cars=equGround.items.filter(t=>t.k===4);
  assert.ok(cars.length>20);
  assert.ok(hupanPlants.filter(t=>t.hupanPlanter).length>40);
  for(const {x,z} of cars)assert.ok(equGround.lift(x,z)>=.056);
  for(const {P,nv} of Object.values(cells))assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
  // Ninth Street uses one private casement on each detached porch and
  // two per paired entrance. The public globe follows these strips, with
  // both switches always on. The garage jambs remain at the end.
  const casements=(6+8*2)*4;
  const {C,nv}=cells.compactHome;
  assert.ok(nv>casements+78*8);
  assert.ok(new Set(Array.from({length:casements/4},(_,i)=>C[16*i+3]&3)).size>1);
  for(let i=casements;i<nv-78*8;i++)assert.equal(C[4*i+3]&3,3);
  assert.ok(cells.pave.nv>5000&&cells.pave.nv<50000,cells.pave.nv);
});
