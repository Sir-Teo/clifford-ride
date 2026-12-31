import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {seg,roadIndex} from '../navigation.js';
import {sunFloor,sunGarden,sunPlants} from '../qianse-sun.js';
import {playFloor} from '../qianse-play.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);W.prepRoads();
const ring=W.pts(W.D.estate[0]),{nearRoad}=roadIndex(W.roads);
const walls=[],boxes=[],globes=[],signs=[],B={},noop=()=>{};
const site={...W,walls,box:(...p)=>boxes.push(p),solid:(x,z,w,d,angle=0)=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2*c+j*d/2*s,z-i*w/2*s+j*d/2*c]);
  for(let j=0;j<4;j++)walls.push([...p[j],...p[(j+1)%4]]);
},sign:(...p)=>signs.push(p),buf:m=>B[m]??=new W.Buf(),cyl:noop,V:noop,beam:noop,
ball:(...p)=>globes.push(p)};
const plants=sunGarden(site);
const inside=(x,z)=>assert.ok(W.inside(ring,x,z)&&ring.every((a,i)=>
  seg(x,z,a,ring[(i+1)%ring.length])[0]>400),[x,z].join());

test('the stepped play terrace stays within the gardens, clear of the road and both crossings',()=>{
  const roads=W.roads.slice();roads[580]={...roads[580],n:''};
  assert.deepEqual(sunGarden({...site,roads}),[]);
  assert.equal(globes.length,5);
  assert.equal(plants.filter(t=>t.k===1).length,8);
  for(const t of plants)inside(t.x,t.z);
  for(const [x,z,X,Z] of walls)for(const p of [[x,z],[X,Z]]){
    inside(...p);
    assert.ok(nearRoad(...p).e>1);
  }
  const r=W.roads[580],crossings=zebraCrossings(W.roads).get(r).filter(t=>t<40);
  assert.deepEqual(crossings,[10,36.85]);
  for(const d of crossings){
    const [x,z,tx,tz]=W.at(r,d);
    for(let u=-1.6;u<=1.6;u+=.1){
      const X=x+u*tx-tz*5.22,Z=z+u*tz+tx*5.22;
      assert.ok(walls.every(([a,b,c,e])=>seg(X,Z,[a,b],[c,e])[0]>.55));
    }
  }
  assert.equal(playFloor(115,38),26.794);
  assert.equal(sunFloor(115,38),undefined);
});

test('the 7 + 3 treads and landings match the ride heights and have a clear centre',()=>{
  const {P,N,ni,nv}=B.pave;
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`);
  assert.equal(ni,64*3);
  let X=117.25,Y=25.69,risers=0,nosings=0,treads=0;
  for(let i=0;i<nv;i+=4){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    near(x,X);near(y,Y);near(z,68.38-1.2335);
    X=P[i*3+6];Y=P[i*3+7];
    near(P[i*3+8],68.38+1.2335);
    if(x===X){
      assert.equal(N[i*4],-127);
      near(Y,26.217+.167*++risers);
      continue;
    }
    assert.equal(N[i*4+1],127);
    near(y,Y);
    if(X-x<.1){near(X-x,.063);nosings++}
    else treads++;
    for(const side of [-.69,0,.69])for(const k of [.01,.5,.99]){
      const u=x+(X-x)*k,v=68.38+side;
      near(sunFloor(u,v),y);
      if(u<123.69)assert.ok(walls.every(([a,b,c,d])=>seg(u,v,[a,b],[c,d])[0]>.45));
    }
  }
  assert.deepEqual([risers,nosings,treads],[10,10,12]);
  near(X,124.26);near(Y,27.887);
  assert.equal(sunFloor(124.3,68.38),undefined);
  assert.equal(sunFloor(119,70.15),undefined);
  assert.equal(sunFloor(117.24,68.38),undefined);
});

test('the arches have deep returns and the art and stairs stay clear of the street trees',()=>{
  assert.equal(signs.length,4);
  const [,x,y,z,a,w,H,o]=signs[0];
  assert.ok(x>124.2&&y>30.6&&z===68.38&&a===-Math.PI/2&&w>2&&H>1);
  assert.equal(o.draw.name,'sun');
  assert.equal(signs.at(-1).at(-1).draw.name,'family');
  assert.ok(B.parkTiles.nv>150);
  for(const b of Object.values(B))assert.ok(b.P.every(Number.isFinite));
  const t=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})),before=t.map(o=>({...o}));
  sunPlants(t,W.ground);
  for(const [i,q] of t.entries()){
    const p=before[i];
    if(p.k>2||p.z<42.39||p.z>77.79||p.x<110||p.x>125)assert.deepEqual(q,p);
    if(q.k<2&&Math.abs(q.z-z)<4.8)assert.ok(q.x<119||q.x>129.5);
    if(q.k<=2)assert.equal(sunFloor(q.x,q.z),undefined);
  }
});

test('the pointed crowns have mirrored colour bands and the triangular panels share a plane',()=>{
  const {plain,white}=B;
  const bands=[];
  for(let i=0;i<plain.nv;i+=4){
    const [x,y,z]=plain.P.subarray(3*i,3*i+3);
    if(Math.abs(x-124.25)<.001&&y>31.48)bands.push([z,...plain.C.subarray(4*i,4*i+3)]);
  }
  assert.equal(bands.length,6);
  for(let i=0;i<3;i++){
    const [z,...left]=bands[i],[Z,...right]=bands[i+3];
    assert.ok(Math.abs(z+Z+.48-2*68.38)<.001);
    assert.deepEqual(left,right);
  }
  assert.equal(new Set(bands.slice(0,3).map(v=>v.slice(1).join())).size,3);
  assert.equal(white.ni,2*4*2*3);
  for(let i=0;i<white.nv;i++)assert.equal(white.P[i*3],white.P[0]);
  assert.ok(plain.ni+white.ni<=280*3);
});
