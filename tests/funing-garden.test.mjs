import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {speedHumps,humpField,wheelResponse} from '../speed-humps.js';
import {zebraCrossings} from '../tactile.js';
import {funingGarden,funingGardenLift} from '../funing-garden.js';
import {funingGardenCut,funingGardenPlan} from '../funing-garden-grade.js';

const ref=(20+1900)/12*392+(1178+2350)/12;
W.setData({...data,terrain:{...data.terrain,h:data.terrain.h.with(ref,530)}});
const old=W.terr.H;
old[ref]=531/20;
assert.ok(!W.D.funingGarden);
W.setData(data);W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),{roadH}=roadIndex(roads),ring=W.pts(D.estate[0]);
const cross=[];
for(const [r,marks] of zebraCrossings(roads))
  for(const d of marks)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
const cars=D.items.filter(([x,z,k])=>k===4&&x>=11750&&x<=11753&&z>0&&z<678);

test('the entire support of the twelve edited vertices is within Clifford Estates',()=>{
  assert.ok(D.funingGarden);
  let changes=0,lo=0,hi=0;
  for(let i=0;i<old.length;i++){
    const delta=W.terr.H[i]-old[i];
    if(!delta)continue;
    const x=i%392*12-2350,z=Math.floor(i/392)*12-1900;
    assert.ok(x>=1154&&x<=1214&&(z===8||z===20));
    for(let j=-12;j<=12;j++)for(let k=-12;k<=12;k++)
      assert.ok(W.inside(ring,x+j,z+k));
    lo=Math.min(lo,delta);hi=Math.max(hi,delta);changes++;
  }
  assert.equal(changes,12);assert.ok(lo> -1.12&&hi<.71);
  const stale={...D,roads:D.roads.with(48,null)};
  assert.equal(funingGardenPlan(stale,W.terr,W.box),stale);
  for(const [i,b] of D.buildings.entries()){
    const p=W.pts(b[4]);
    if(!p.some(([x,z])=>x>=1142&&x<=1226&&z>=-4&&z<=32))continue;
    const ys=p.map(([x,z])=>ground(x,z));
    assert.ok(Math.max(...ys)-Math.min(...ys)<2,'corner spread at '+i);
  }
});

function grades(i,start,end){
  const r=roads[i];let slope=0,cross=0;
  for(let d=start;d<end-2;d+=.25){
    const p=(a,v)=>{const [x,z,u,w]=W.at(r,a);return [x-w*v,z+u*v]};
    cross=Math.max(cross,Math.abs(ground(...p(d,-r.w/2))-ground(...p(d,r.w/2)))/r.w);
    for(const v of [-r.w/2,0,r.w/2]){
      const a=p(d,v),b=p(d+2,v);
      slope=Math.max(slope,Math.abs(ground(...b)-ground(...a))/Math.hypot(b[0]-a[0],b[1]-a[1]));
    }
  }
  return {slope,cross};
}
test('the east and west edges descend together from 17th to 18th',()=>{
  const current=W.terr.H;
  try{
    W.terr.H=old;
    assert.ok(grades(48,602,664).slope>.228);
  }finally{W.terr.H=current}
  const g=grades(48,602,664);
  assert.ok(g.slope<.107&&g.cross<.026);
  for(const [i,start,end] of [[708,0,60],[709,700,810]]){
    const g=grades(i,start,end);
    assert.ok(g.slope<.06&&g.cross<.035);
  }
});

test('both side streets have two separate wheel contacts, in either direction',()=>{
  const strips=speedHumps(roads,roadH,cross).filter(s=>[258,709].includes(s.r.i)&&s.x>1156&&s.x<1162);
  const lift=humpField(strips);
  assert.equal(strips.length,2);
  for(const s of strips){
    assert.ok(!s.table&&s.count===22);
    for(const dir of [-1,1]){
      const hits=[],wheel=wheelResponse(lift,()=>hits.push(d));
      const h=Math.atan2(s.tx,-s.tz);
      let d=-3;
      for(;d<4;d+=.575)wheel({x:s.x+dir*d*s.tx,z:s.z+dir*d*s.tz,h},.05);
      assert.equal(hits.length,2);
    }
  }
});

for(const compact of [true,false])test('garden furniture and east shoulder support in '+(compact?'compact':'full'),()=>{
  const walls=[];
  for(const key of ['road','lane','kerb','pave','plain','metal','paint'])W.mats[key]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,roads[48]);
    W.makeRoads([],compact);
    const check=(_,x,y,z)=>assert.ok(Number.isFinite(y)&&W.inside(ring,x,z));
    const plants=funingGarden({...W,box:check,cyl:check,ball:check,beam:()=>{},V:()=>{},
      solid:(...args)=>walls.push(args)});
    assert.ok(plants.every(t=>W.inside(ring,t.x,t.z)&&t.x<1160));
    assert.ok(walls.every(([x,z,w,d])=>W.inside(ring,x,z)&&x+Math.max(w,d)/2<1163.97&&z<32));
    assert.equal(walls.filter(([x,z,w,d])=>w===2.04&&d===.59).length,4);
    assert.ok(funingGardenLift(1149.4,6.86)>0);
    assert.equal(funingGardenLift(1169.7,17),0);
    assert.equal(funingGardenLift(1175,35.5),0);
    const scene=new T.Scene();W.flush(scene);
    const X=[],Z=[];
    assert.equal(cars.length,4);
    for(const [X0,Z0,,a] of cars){
      const x=X0/10,z=Z0/10;
      assert.ok(W.inside(ring,x,z)&&funingGardenCut(x,z,48));
      assert.ok(!blocksTravelLane(x,z,roadH,a/100));
      assert.ok(cross.every(([u,v,h])=>Math.hypot(x-u,z-v)>h+4.6));
      for(const dx of [-.85,.85])for(const dz of [-1.5,1.65]){X.push(x+dx);Z.push(z+dz)}
    }
    const y=parkingHeights(X,Z,scene,W.mats,ground);
    for(let i=0;i<X.length;i++){
      const lift=funingGardenLift(X[i],Z[i]);
      assert.ok(lift>.14&&Math.abs(y[i]-ground(X[i],Z[i])-lift)<.014);
    }
  }finally{W.roads.splice(0,W.roads.length,...roads)}
});

import {gardenWalk} from '../funing-walk.js';
import {estateWalkers} from '../estate-life.js';

test('Funing walkers pass behind both rows of cars on supported paving',()=>{
  assert.equal(gardenWalk(-17,-1),undefined);
  for(const [a,b] of [[5,27],[43,74.5]]){
    let last;
    for(let i=Math.round(a*10);i<=Math.round(b*10);i++){
      const z=i/10,x=(z<35.5?1169.6+(z+5.4)/409:1169.7+(z-35.5)/461)+gardenWalk(z,-1).offset;
      for(const dx of [-.09,.09]){
        assert.ok(W.inside(ring,x+dx,z));
        const h=funingGardenLift(x+dx,z);
        assert.ok(h>=.22&&h<=.26);
        if(last)assert.ok(Math.abs(last-h)<.04);
        last=h;
      }
    }
  }
});

test('playground visitors are on the sand in daytime only',()=>{
  const group=d=>estateWalkers(d,c=>c).filter(o=>o.path.area==='sandPlay');
  assert.equal(group({}).length,0);
  const visitors=group(D);
  assert.equal(visitors.length,3);
  for(const {path:{x,z,day}} of visitors){
    assert.equal(day,true);
    assert.equal(funingGardenLift(x,z),.068);
    assert.ok(W.inside(ring,x,z));
  }
});

test('the sand approach descends from the pavement to the play surface',()=>{
  for(const z of [3.8,4.35,4.9]){
    let last=.264;
    for(let i=0;i<=100;i++){
      const x=1163.53-i*.0968,h=funingGardenLift(x,z);
      assert.ok(W.inside(ring,x,z));
      assert.ok(Math.abs(h-last)<.017);
      last=h;
    }
    assert.ok(Math.abs(last-.068)<.017);
  }
});

test('the spiral descends from the deck to a supported north exit facing 十七街',()=>{
  const floors=[],walls=[],ends=[],posts=[];
  const noop=()=>{};
  funingGarden({ground,lin:c=>c,ball:noop,beam:noop,V:noop,
    cyl:(m,x,y,z,r)=>{if(m==='metal')posts.push([x,z,r])},
    solid:(...args)=>walls.push(args),
    box:(_,x,y,z,w,h,d,c)=>{if(c==='#d62f27'&&d===.51)ends.push([x,y+h,z,w])},
    buf:()=>({nv:0,v(){this.nv++},tri:noop,quad(a,b,c,d,n,uv,col){
      if(col==='#d62f27'&&n[1]===1&&Math.abs(a[2]-b[2])+Math.abs(a[0]-b[0])>.4)
        floors.push([a,b,c,d]);
    }})});
  assert.equal(floors.length,18);
  const [x,z,w,d]=walls[1];
  for(const [a,b,c,e] of floors){
    assert.ok(a[1]<e[1]);
    for(const [u,h,v] of [a,b,c,e]){
      assert.ok(Math.abs(u-x)<=w/2+1e-6&&Math.abs(v-z)<=d/2+1e-6);
      assert.ok(h>ground(u,v)+funingGardenLift(u,v));
    }
  }
  assert.equal(ends.length,2);
  assert.ok(ends[0][2]<6.86&&ends[1][2]>6.86);
  for(const [[u,h,v,width],a,b] of [[ends[0],...floors[0].slice(0,2)],[ends[1],...floors.at(-1).slice(2)]]){
    assert.ok(Math.abs(h-a[1])<1e-6&&Math.abs(u-a[0])<=width/2);
    assert.ok(Math.abs((a[2]+b[2])/2-v)<1e-6);
    for(const [X,Z,r] of posts)
      assert.ok(Math.abs(X-u)>width/2+r||Math.abs(Z-v)>.255+r,'post in slide opening');
  }
});

test('garden batches have no collapsed faces, the coil is closed and the slide exit meets the sand',()=>{
  const buffers={},boxes=[],beams=[],noop=()=>{};
  funingGarden({...W,details:null,box:(...args)=>boxes.push(args),
    beam:(...args)=>beams.push(args),V:(...p)=>p,solid:noop,cyl:noop,ball:noop,
    buf:k=>buffers[k]??=new W.Buf()});
  // The pole and globe primitives are unchanged. Count the boxes, beams
  // and indexed surfaces on the same basis as the original 3,820 triangles.
  let cost=(boxes.length+beams.length)*12;
  for(const {P,I,ni,nv} of Object.values(buffers)){
    cost+=ni/3;
    for(let j=0;j<ni;j+=3){
      const [a,b,c]=I.subarray(j,j+3);
      assert.ok(a<nv&&b<nv&&c<nv);
      const delta=i=>[0,1,2].map(k=>P[3*i+k]-P[3*a+k]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c);
      assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-8);
    }
  }
  assert.ok(cost<=3506);
  const {P,I,ni,nv}=buffers.metal,edges=new Set();
  for(let i=0;i<ni;i+=3)for(let j=0;j<3;j++){
    const a=I[i+j],b=I[i+(j+1)%3];
    if(!edges.delete(b*nv+a)){
      assert.ok(!edges.has(a*nv+b));
      edges.add(a*nv+b);
    }
  }
  assert.equal(edges.size,0);
  // Five full turns, with the centre of the rail climbing steadily.
  const x=1149.4+.91,z=6.86-.893;
  let turns=0,lastAngle,lastHeight;
  for(let i=0;i<nv;i+=4){
    const angle=Math.atan2(P[i*3+2]-z,P[i*3]-x);
    assert.ok(Math.abs(Math.hypot(P[i*3]-x,P[i*3+2]-z)-.246)<.0001);
    if(i){
      turns+=(angle-lastAngle+2*Math.PI)%(2*Math.PI);
      assert.ok(P[i*3+1]>lastHeight);
    }
    lastAngle=angle;
    lastHeight=P[i*3+1];
  }
  assert.ok(Math.abs(turns/(2*Math.PI)-5)<.001);
  const [,X,Y,Z,,H]=boxes.find(([,a,,b,w])=>a<1149&&b<6.5&&w===.19);
  const sand=ground(X,Z)+funingGardenLift(X,Z);
  assert.ok(Y<sand&&Y+H>sand);
  const mouth=boxes.find(([,a,,b,w])=>a===X&&b===Z&&w===.44);
  assert.ok(Y+H>=mouth[2]&&Y+H<mouth[2]+mouth[5]);
});
