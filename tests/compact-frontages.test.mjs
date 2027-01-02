import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import {compactBlocks} from '../compact-blocks.js';
import {compactStreets} from '../compact-streets.js';
import {bquAprons,bquApproaches,bquGate,fulinEntrance} from '../bqu-gardens.js';
import {cquAprons,cquGate,cquApproaches} from '../cqu-gardens.js';
import {frontage,frontageIndex} from '../compact-frontages.js';
import {hujingAprons,hujingPaths,hujingGate} from '../hujing-gardens.js';
import {hujingCompactRoof} from '../hujing-apron.js';
import {rideStart} from '../ride-starts.js';
import {seg} from '../navigation.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {D}=W;

function build(tops=roofs,reference){
  const cells={},walls=[],mats={},night=[],canopyLamps=[];
  const buf=m=>cells[m]??=new W.Buf();
  if(reference){
    const home=cells.compactHome=new W.Buf();
    home.quad=function(...args){
      reference.quad(...args);
      W.Buf.prototype.quad.call(this,...args);
    };
  }
  const noop=()=>{};
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  const previous=globalThis.document;
  try{
    globalThis.document={createElement:()=>({getContext:()=>ctx})};
    compactBlocks(tops,{D,buf,ground:W.ground,lin:W.lin,walls,mats,night,canopyLamps});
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

test('Lake View corners have square casements, mirrored AC shelves and blind tiled ends',()=>{
  const lookup=frontageIndex(D,roofs);
  const corners=roofs.filter(t=>{
    const row=lookup(t);
    return row?.kind==='hujing'&&[650,667].includes(row.s.road)&&t.p[0][0]>100;
  });
  assert.equal(corners.length,4);
  for(const t of corners){
    const {compactHome:gate,compactRoof:tile,compactTower:front}=build([t]).cells;
    // Keep the iron gate and glass garden boundary on their original
    // sheet, but never sample the arched window cells below that strip.
    assert.ok(gate.nv>0);
    for(let j=0;j<gate.nv;j++)assert.ok(gate.U[j*2+1]>.75);
    const edges=new Map();
    for(let j=0;j<front.nv;j+=4){
      const i=t.p.findIndex(([x,z])=>Math.hypot(x-front.P[3*j],z-front.P[3*j+2])<.001);
      edges.set(i,front.C[4*j+3]&15);
      assert.equal(front.U[2*j+5],4);
      const top=front.P[j*3+7];
      assert.ok(Math.abs(top-(i>=8&&i<=18?t.top-.848:t.top))<.001);
      if(i===2||i===24)assert.equal(front.U[j*2]<front.U[j*2+2],i===2);
    }
    assert.deepEqual([...edges],[[2,5],[5,4],[9,9],[11,9],[13,2],[15,9],[17,9],[21,4],[24,5],[27,5]]);
    for(const [i,type] of edges)if(type===9){
      const [[x,z],[X,Z]]=t.p.slice(i,i+2);
      assert.ok(Math.abs(X-x)>1.3&&Math.abs(Z-z)<.08,'balcony faces the street');
    }
    for(const i of [0,26]){
      const [x,z]=t.p[i];
      let tiled=false;
      for(let j=0;j<tile.nv;j++){
        if(Math.hypot(x-tile.P[j*3],z-tile.P[j*3+2])<.001&&tile.U[j*2]>15&&
           Math.abs(tile.P[j*3+1]-t.top)<.001)tiled=true;
      }
      assert.ok(tiled,'blank tiled end '+i);
    }
  }
});

test('all Lake View aprons remain inside the estate with upward tiles and closed ends',()=>{
  const lookup=frontageIndex(D,roofs),estate=W.pts(data.estate[0]),streets=new Set();
  let total=0;
  for(const t of roofs){
    const row=lookup(t);
    if(row?.kind!=='hujing')continue;
    const {s}=row;
    streets.add(D.roads[s.road][4]);
    for(const ring of [t.p,s.p])for(const [x,z] of ring)assert.ok(W.inside(estate,x,z));
    const b=new W.Buf(),eave=hujingCompactRoof(b,s,t,W.lin);
    assert.ok(Math.abs(eave-(t.top-.848))<.001);
    assert.equal(b.nv,t.p.length);
    assert.equal(b.ni,26*3);
    const {P,I}=b;
    const diff=(i,j)=>[0,1,2].map(k=>P[3*i+k]-P[3*j+k]);
    for(let i=0;i<b.ni;i+=3){
      const [x,y,z]=diff(I[i+1],I[i]),[X,Y,Z]=diff(I[i+2],I[i]);
      const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
      if(i<48)assert.ok(ny>0);
      else if(i<54)assert.ok(ny>0&&nz*s.side>0);
      else if(i<60)assert.ok(nz*s.side>0);
      else if(i<66)assert.ok(ny<0);
      else assert.ok(i<72?nx<0:nx>0);
    }
    total++;
  }
  assert.equal(total,366);
  assert.equal(streets.size,23);
});

for(const id of [766,767])test('the compact roof of '+id+' covers only the narrow survey cuts and leaves three courts open',()=>{
  const t=roofs.find(t=>t.academy===id);
  for(const p of [t.p,t.p.slice().reverse()]){
    const {P,I,ni,nv}=build([{...t,p}]).cells.compactRoof;
    const delta=(l,r,x,z)=>(P[3*r]-P[3*l])*(z-P[3*l+2])-(P[3*r+2]-P[3*l+2])*(x-P[3*l]);
    const roof=(x,z)=>{
      for(let i=0;i<ni;i+=3){
        const [a,b,c]=I.subarray(i,i+3);
        if([a,b,c].some(k=>Math.abs(P[3*k+1]-t.top)>.001))continue;
        const d=[delta(a,b,x,z),delta(b,c,x,z),delta(c,a,x,z)];
        if(Math.min(...d)>=0||Math.max(...d)<=0)return true;
      }
      return false;
    };
    if(id===767){
      for(const z of [-105.4,-86.9]){
        assert.ok(roof(287,z));
        assert.ok(!roof(305,z));
      }
      assert.ok(!roof(352,-42));
      assert.ok(!roof(362.45,-25)); // separate bridge and soffit
      assert.ok(roof(359,-25)&&roof(366,-25));
      continue;
    }
    for(const z of [5.6,23.1,41.5]){
      assert.equal(roof(262,z),true);
      assert.equal(roof(282,z),false);
    }
    for(const z of [-10,5.6,18])assert.ok(roof(272.7,z));
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      const along=[a,b,c].map(k=>P[k*3+2]),height=[a,b,c].map(k=>P[k*3+1]);
      if(Math.max(...height)-Math.min(...height)<.1)continue;
      for(const seam of [5.5,5.7,23,23.2,41.4,41.6])
        assert.ok(along.some(z=>Math.abs(z-seam)>.001),'interior wall at '+seam);
    }
    assert.ok(nv<=146,'compact shell used '+nv+' vertices');
  }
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
  // Count openings and paving together. Splitting the Lake View leaves
  // adds one quad per gate and shorter returns remove two from each path.
  // Blocks plus all four districts' approaches previously used 523,172 vertices.
  const aprons={},env={...W,buf:k=>aprons[k]??=new W.Buf()};
  bquAprons(env,D.aqu.sites);
  bquAprons(env,D.bqu.sites);
  cquAprons(env,D.cqu.sites);
  hujingAprons(env,D.hujing.sites);
  const combined=vertices+Object.values(aprons).reduce((sum,b)=>sum+b.nv,0);
  const split=1035+738-2+590+366,piers=758+163;
  assert.ok(vertices-4*(split+piers)<350000,vertices+' block vertices');
  // Shared Lüyi gate corners and 56 single partitions save 640 vertices.
  // The rear doorway from Lower Elementary to the kindergarten walk adds 14.
  // The set-back base and kitchen dock behind the theatre add 30.
  // The corrected fall of 福荫路 splits one more apron across the slope.
  // The low front of the mall on 鸿福路 and its roof edge add 76.
  assert.ok(combined<=521206,combined+' block and apron vertices');
  assert.ok(bytes<=3*1024*1024,bytes);
  const {U,C,I,ni}=cells.compactHome;
  const switches=[0,0,0,0];
  let gates=0,garages=0;
  // Read the start of each indexed quad. Wall ends may share a post.
  for(let j=0;j<ni;j+=6){
    const i=I[j];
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

test('compact roof sheet separates pitched clay, rough slabs and all 498 C区 stair terraces',()=>{
  const {mats,cells}=build(),{image,generateMipmaps}=mats.compactRoof.map;
  assert.equal(generateMipmaps,true);
  assert.equal(image.data.length,256*256*2);
  const byte=(x,y,k)=>image.data[2*(256*y+x)+k];
  assert.equal(byte(38,38,0),255);
  assert.ok(byte(5,0,0)<byte(5,8,0)); // shadow under the overlapping course
  assert.ok(byte(16,8,0)<byte(21,8,0)); // trough and crown
  const {U,P,nv}=cells.compactRoof;
  const roof=new Map(),counts=new Map();
  for(let i=0;i<nv;i++){
    const u=U[i*2],v=U[i*2+1];
    if(u<200)continue;
    if(u===256){
      assert.equal(v,0);
      continue;
    }
    assert.ok(Math.abs(u-512)<8);
    const key=[P[3*i].toFixed(2),P[3*i+2].toFixed(2)].join();
    const band=Math.floor(v/32);
    const hatch=[5.36,8.42,8.26][band];
    counts.set(hatch,(counts.get(hatch)||0)+1);
    const values=roof.get(key)||[];
    values.push([u-512,v-32*band,hatch]);
    roof.set(key,values);
  }
  let n=0;
  for(const s of D.cqu.sites){
    if(s.pitched)continue;
    n++;
    const h=[34,39,44,49].includes(s.index)?8.26:s.n>=9&&s.n<=11?8.42:5.36;
    for(const [i,[x,z]] of s.p.entries()){
      const key=[Math.round(x*100)/100,Math.round(z*100)/100].map(a=>a.toFixed(2)).join();
      const u=(i===1||i===2?1:-1)*s.width/2;
      assert.ok(roof.get(key)?.some(([a,b,c])=>
        Math.abs(a-u)<.001&&Math.abs(b-(i<2?0:11.4))<.001&&c===h),s.index+' '+key);
    }
  }
  assert.equal(n,498);
  assert.equal(counts.get(8.26),4*4);
  assert.equal([...counts.values()].reduce((a,b)=>a+b),n*4);
});


test('shared garden posts preserve every packed triangle corner in the compact home batch',()=>{
  const raw=new W.Buf(),actual=build(roofs,raw).cells.compactHome;
  assert.equal(raw.ni,actual.ni);
  assert.ok(raw.nv-actual.nv>1600);
  for(const [name,width] of [['P',3],['N',4],['U',2],['C',4]]){
    const a=raw[name],b=actual[name];
    for(let j=0;j<raw.ni;j++){
      const src=raw.I[j]*width,dst=actual.I[j]*width;
      for(let c=0;c<width;c++)if(a[src+c]!==b[dst+c])
        assert.fail(name+' changed at index '+j+' channel '+c);
    }
  }
});

test('all 590 compact C approaches have two inward leaves and a clear path to the stair',()=>{
  const match=frontageIndex(D,roofs),{entries}=cquApproaches(D.cqu.sites,W.ground);
  let count=0;
  for(const t of roofs){
    const row=match(t);
    if(row?.kind!=='cqu')continue;
    const {s}=row,{v,half}=cquGate(s),walls=[],canopyLamps=[],b=new W.Buf();
    frontage(row,t,b,new W.Buf(),{...W,walls,canopyLamps});
    const {surface}=entries[s.index];
    for(const [i,side] of [-1,1].entries()){
      const u=side*half,x=s.x+u,z=s.z+s.slope*u+s.side*v;
      assert.deepEqual(walls[i],[x,z,x,s.z+s.slope*u+s.side*(v-.96)]);
      const j=i*4;
      assert.equal(b.N[4*j],-side*127);
      const [a,h,p,X,H,P]=b.P.slice(3*j,3*j+6);
      assert.ok(Math.abs(a-x)<.0001&&a===X&&h===H);
      assert.ok((P-p)*(b.P[3*j+7]-h)*side>0);
      const y=Math.min(h,b.P[3*j+7]);
      assert.ok(Math.abs(y-Math.max(surface(u,v),surface(u,v-.96))-.08)<.0001);
    }
    for(const {x,z} of canopyLamps){
      assert.ok(Math.abs(Math.abs(x-s.x)-half)<.001);
      assert.ok(Math.abs(s.side*(z-s.z-s.slope*(x-s.x))-v+.14)<.001);
    }
    for(let d=11.4;d<=v+.5;d+=.1)for(const [a,b,c,e] of walls)
      assert.ok(seg(s.x,s.z+s.side*d,[a,b],[c,e])[0]>=half-.001);
    count++;
  }
  assert.equal(count,590);
});

test('compact A and B ironwork clears the slope and leaves the two custom entrances alone',()=>{
  const match=frontageIndex(D,roofs),counts={aqu:0,bqu:0},piers=new Set();
  let paired=0;
  for(const t of roofs){
    const row=match(t);
    if(!row||!(row.kind in counts))continue;
    const {kind,s}=row,{u,v,half}=bquGate(s),walls=[],b=new W.Buf(),cover=new W.Buf();
    frontage(row,t,b,cover,{...W,walls});
    if(kind==='bqu'&&fulinEntrance(s)){
      assert.equal(walls.length+b.ni+cover.ni,0);
      continue;
    }
    const {surface}=bquApproaches(D[kind].sites,W.ground).entries[s.index];
    if(s.width<7&&(u>0||s.first)){
      const [x,z,X,Z]=walls[2],pair=u>0&&!s.last;
      assert.ok(Math.abs(X-x-(pair?.42:.21))<.00001);
      assert.ok(Math.abs(Z-z-(X-x)*s.slope)<.00001);
      const key=[x.toFixed(2),z.toFixed(2)].join();
      assert.ok(!piers.has(key));
      piers.add(key);
      if(pair)paired++;
    }
    for(const [i,side] of [-1,1].entries()){
      const [x,z,X,Z]=walls[i],centre=s.x+u;
      assert.ok((x-centre)*side>=half-1e-6&&Math.abs(x-s.x)<=s.width/2+1e-6);
      assert.ok(Math.abs(X-centre-side*.71)<1e-6);
      assert.ok(Math.abs((Z-z-s.slope*(X-x))*s.side+.71)<1e-6);
      const j=i*12,h=b.P[j+1],H=b.P[j+7];
      assert.ok((b.P[j+5]-b.P[j+2])*(H-h)*side>0);
      const edge=u+side*half,base=Math.max(surface(edge,v),surface(edge,v-.71))+.08;
      assert.ok(Math.abs(Math.min(h,H)-base)<.0001);
      for(let k=1;k<cover.nv*3;k+=3)assert.ok(cover.P[k]>Math.max(h,H)+.05);
    }
    for(let i=0;i<=14;i++)for(const [a,b,c,d] of walls){
      const z=s.z+s.slope*u+s.side*(v+.3-.08*i);
      assert.ok(seg(s.x+u,z,[a,b],[c,d])[0]>.65);
    }
    counts[kind]++;
  }
  assert.deepEqual(counts,{aqu:1035,bqu:736});
  assert.deepEqual([paired,piers.size-paired],[758,163]);
});

test('Lake View leaves follow the sloping sill edges and preserve the paired light switches',()=>{
  const match=frontageIndex(D,roofs),{entries}=hujingPaths(D.hujing.sites,W.ground);
  let count=0,tight=0;
  for(const t of roofs){
    const row=match(t);
    if(row?.kind!=='hujing')continue;
    const {s}=row,{v}=hujingGate(s),{surface}=entries[s.index];
    const walls=[],b=new W.Buf();
    frontage(row,t,b,new W.Buf(),{...W,walls});
    for(const [i,side] of [-1,1].entries()){
      const u=.905*side,x=s.x+u,z=s.z+s.slope*u;
      assert.deepEqual(walls[i],[x,z+s.side*v,x,z+s.side*(v-.84)]);
      for(let j=i*4;j<i*4+4;j++){
        const [X,y,Z]=b.P.slice(3*j,3*j+3);
        const depth=Math.abs(Z-(z+s.side*v))<.0001?v:v-.84;
        assert.ok(Math.hypot(X-x,Z-z-s.side*depth)<.0001);
        assert.equal(b.N[4*j],-side*127);
        const expected=b.U[2*j+1]<.9?surface(u,depth)+.085:s.base+1.85;
        assert.ok(Math.abs(y-expected)<.0001);
        assert.equal(b.C[4*j+3],b.C[3]);
      }
    }
    assert.ok([0,3].includes(b.C[3]&3));
    for(let i=0;i<=10;i++)for(const [a,b,c,d] of walls)
      assert.ok(seg(s.x,s.z+s.side*(v-.084*i),[a,b],[c,d])[0]>.9);
    count++;
    if(s.road===647)tight++;
  }
  assert.deepEqual([count,tight],[366,9]);
});
