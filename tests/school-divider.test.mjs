import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {schoolStreet} from '../college-road.js';
import {squareCover,xueyuanSlabs} from '../xueyuan-slabs.js';
import {roadSample} from '../road-brush.js';
import {schoolDivider,collegeLids} from '../school-divider.js';
import {schoolLaneX} from '../school-garage.js';
import {carriageOffset} from '../xueyuan-ride.js';
import {laneMarks} from '../road-markings.js';
import {reflector} from '../road-wear.js';
import {zebraCrossings} from '../tactile.js';
import {seg} from '../navigation.js';

W.setData(data);W.prepRoads();
const r=W.roads[192],estate=W.pts(W.D.estate[0]);
const crossings=zebraCrossings(W.roads).get(r);
const tables=[16.5,184.5,433.5,481.5,658.5,694.5,754.5,838.5,913.5];

test('学院路 clears all tables and the unmarked turn at Lakeside Point',()=>{
  assert.deepEqual(W.roads.filter(schoolStreet),[r]);
  assert.deepEqual(crossings,[10.5,291.5,468.5]);
  assert.ok(!schoolStreet({...r,p:r.p.slice(0,-1)}));
  schoolDivider({}, {...r,one:1});
  const marks=laneMarks(r,crossings,true);
  assert.ok(marks.length>145&&marks.at(-1)[1]<898);
  for(const [a,b] of marks){
    assert.ok(b-a<=2.021);
    assert.ok(crossings.every(d=>b<d-3.24||a>d+3.24));
    assert.ok(tables.every(d=>b<d-1||a>d+1));
  }
  assert.equal(collegeLids.length,34);
  assert.deepEqual(collegeLids[2],[182.86,3.72]);
  for(const [d,v] of collegeLids){
    assert.ok(Math.abs(v)<r.w/2-.46&&Math.abs(v)>.55);
    assert.ok(tables.every(t=>Math.abs(t-d)>1.42));
  }
});

test('two castings step away from the blue bicycle before the parasol bay',()=>{
  const lids=collegeLids.filter(([d,o])=>o<0&&d>482&&d<498).map(([d,o])=>{
    const [x,z,u,v]=W.at(r,d);
    return [x-v*o,z+u*o];
  });
  assert.equal(lids.length,2);
  const [[x,z],[X,Z]]=lids;
  assert.ok(Math.abs(z+103.59)<1&&Math.abs(Z+102.1)<2);
  assert.ok(x+.46<244.58&&x-X>1&&Z-z>1);
});

function build(compact){
  const n=W.broadRibbon(r,compact)?1:5,cols=Array.from({length:n+1},(_,i)=>[r.w*(i/n-.5)]);
  const stations=r.L.slice();
  for(let i=3;i<r.len;i+=3)stations.push(i);
  stations.sort((a,b)=>a-b);
  const batch=new W.Buf(),walls=[],mesh={};
  for(const d of stations){
    const [x,z,u,v]=W.at(r,d);
    for(const [t] of cols){
      const X=x-v*t,Z=z+u*t;
      batch.v(X,W.ground(X,Z)+W.roadY(r.c),Z,0,1,0,t,d,1,1,1);
    }
  }
  const surface={batch,first:0,cols,stations};
  schoolDivider({...W,walls,mats:{hedge:true},buf:m=>mesh[m]??=new W.Buf()},r,surface,compact);
  return {walls,mesh,surface};
}

for(const compact of [true,false])test('the school divider, both drive turns and the zebra, compact='+compact,()=>{
  const {walls,mesh}=build(compact);
  const markers=walls.filter(([x,z,X,Z])=>z> -250&&Math.hypot(x-X,z-Z)<.17);
  assert.equal(markers.length,44);
  for(const [x,z] of walls){
    assert.ok(W.inside(estate,x,z));
    for(const h of [0,Math.PI]){
      const lane=schoolLaneX(x,z,h);
      assert.ok(Math.cos(h)*(lane-x)>1.34);
      assert.equal(schoolLaneX(lane,z,h),lane);
    }
  }
  for(const d of [r.L[3],r.L[4],468.5]){
    for(let t=-1.6;t<=1.61;t+=.1){
      const [x,z]=W.at(r,d+t);
      assert.equal(schoolLaneX(x,z,0),x);
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>1.1);
    }
  }
  const {kerb,laneIron}=mesh;
  let stripes=0;
  for(let i=0;i<kerb.nv;i++)if(kerb.C[i*4+3]===reflector)stripes++;
  assert.ok(stripes>=45*8&&stripes<=45*(compact?10:16));
  assert.ok(kerb.ni/3<(compact?1820:2580));
  assert.ok(laneIron.nv>=4*collegeLids.length);
  for(const b of Object.values(mesh))assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
});

test('the tapered bed clears the bus tail as its nose turns in beside the parked row',()=>{
  const bed=build(true).walls.filter(([x,z])=>z< -500&&z> -520.3);
  assert.equal(bed.length,24);
  let clearance=Infinity;
  for(const sign of [-1,1])for(const fps of [15,30,60])for(const speed of [1,5,7,12]){
    const k=1-Math.exp(-5/fps);
    let z=sign>0?-540:-489,u=2.53;
    for(let p=z;p>=-540&&p<=-489;p+=sign*speed/fps){
      const target=carriageOffset(p,2.53);
      z+=(p-z)*k;u+=(target-u)*k;
      for(const [x,a,X,b] of bed){
        if(z-5.3>b||z+5.3<a)continue;
        const h=t=>Math.abs(x+(X-x)*(t-a)/(b-a)-(240.4-.4*(t+590.3)/194.5));
        clearance=Math.min(clearance,u-1.5-h(Math.max(z-5.3,a)),u-1.5-h(Math.min(z+5.3,b)));
      }
    }
  }
  assert.ok(clearance>.05&&Number.isFinite(clearance),clearance);
});


for(const compact of [true,false])test('north hatch marks, divider fittings and southern repairs follow both road meshes, compact='+compact,()=>{
  xueyuanSlabs({}, {...r,one:true});
  const {walls,mesh,surface}=build(compact),point=roadSample(surface);
  const {lane,plain}=mesh;
  assert.ok(lane.ni/3<5000&&plain.ni/3<810);
  const [d,v]=squareCover;
  let hatches=0,studs=0,plate=0;
  for(let i=0;i<lane.nv;i++){
    const [x,y,z]=lane.P.subarray(3*i,3*i+3);
    const s=z+590.3,[a,b,u,w]=W.at(r,s),p=(z-b)*u-(x-a)*w;
    const distance=s+(x-a)*u+(z-b)*w;
    const delta=y-point(distance,p,0)[1];
    assert.ok(Number.isFinite(delta)&&delta>.002&&delta<.18);
    assert.ok(W.inside(estate,x,z)&&Math.abs(p)<5.464);
    assert.ok(tables.every(t=>Math.abs(t-distance)>1.02));
    assert.ok(crossings.every(t=>Math.abs(t-distance)>2.75));
    if(distance<28&&p<-4.4){
      assert.ok(distance>20.8);
      hatches++;
    }
    if(distance>340&&distance<510&&Math.abs(p)<.1&&delta>.026)studs++;
    if(Math.abs(distance-d)<.4&&Math.abs(p-v)<.4&&lane.C[4*i]>24000)plate++;
  }
  assert.ok(hatches>100&&studs>250&&plate>5);
  const cords=walls.filter(([x,z,X,Z])=>z>-250&&Math.hypot(x-X,z-Z)>1);
  assert.ok(cords.length>30);
  for(const [x,z,X,Z] of cords){
    assert.ok(Math.abs(x-X)<.04);
    for(const t of [r.L[3],r.L[4],468.5]){
      const p=W.at(r,t)[1];
      assert.ok(Z<p-2.9||z>p+2.9);
    }
  }
});
