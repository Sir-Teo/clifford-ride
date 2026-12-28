import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import {restoreMap} from '../map-snapshot.js';
import {cause,grid} from '../road-surface.js';
import {causewayBanks} from '../causeway-banks.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice();
const spans=[[173,1122,roads[173].len],[145,0,roads[145].len],[163,370,446],[163,862,955]];

test('the west road, east dam and both sides of each fork share a continuous grade',()=>{
  assert.deepEqual(cause.filter(c=>c.bank).map(c=>c.p.length),[187,16,15]);
  for(const [id,d] of [[173,roads[173].len],[145,0]]){
    const [x,z]=W.at(roads[id],d);
    assert.ok(roads[163].p.some(([X,Z])=>x===X&&z===Z));
    assert.ok(W.ground(x,z)>grid(x,z)+4);
  }
  for(const [id,start,end] of spans){
    const r=roads[id],h=r.w/2;
    for(let d=start;d<=end;d+=.1){
      const [x,z,u,v]=W.at(r,d);
      const level=(s,t)=>W.ground(x+u*s+v*t,z+v*s-u*t);
      assert.ok(Math.abs(level(0,h)-level(0,-h))<r.w*.04);
      const grade=t=>Math.abs(level(.05,t)-level(-.05,t))/.1;
      assert.ok(grade(0)<.13);
      for(const t of [-h,h])assert.ok(grade(t)<.21);
    }
  }
});

for(const site of cause.filter(c=>c.bank))test('the bank at x='+site.p[0][0]+' closes down to the underlying terrain',()=>{
  const b=new W.Buf();
  causewayBanks([site],()=>b,grid);
  // The compact kerb budget also includes the rest of the estate.
  // Leave room for those streets and retain detail at the bank edges.
  assert.ok(b.nv*32+b.ni*2<290000);
  let refined=0;
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    if(x%2===0&&z%2===0)continue;
    refined++;
    assert.ok(Math.abs(y-(site.bank.height(x,z)-.07))<.00001);
  }
  assert.ok(refined>0);
  const open=new Set();
  for(let i=0;i<b.ni;i+=3){
    for(let k=0;k<3;k++){
      const a=3*b.I[i+k],c=3*b.I[i+(k+1)%3];
      // Adjacent 16 m cells duplicate vertices on their common edge.
      const key=(b.P[a]+2350)*4096+b.P[a+2],other=(b.P[c]+2350)*4096+b.P[c+2];
      if(!open.delete(other+','+key))open.add(key+','+other);
    }
  }
  assert.ok(open.size>0);
  for(const edge of open)for(const key of edge.split(',')){
    const x=Math.floor(key/4096)-2350,z=key%4096;
    assert.ok(site.bank.height(x,z)-.07<=grid(x,z));
  }
});

for(const compact of [true,false])test('both reservoir approaches and the south road stay clear of banks and paving in '+(compact?'compact':'full'),()=>{
  for(const key of ['road','lane','kerb','pave','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,W.roads.length,...[163,145,173,137,1088].map(i=>roads[i]));
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const X=[],Z=[],path=[],inner=[];
  for(const [id,start,end] of [...spans,[163,446,862]]){
    const r=roads[id];
    for(let d=start;d<end;d+=.2){
      const [x,z,u,v]=W.at(r,d);
      for(let a=-r.w/2+.12;a<=r.w/2-.12;a+=.25){
        X.push(x+v*a);Z.push(z-u*a);
        path.push(id===145);
        inner.push(Math.abs(a)<r.w/2-.35);
      }
    }
  }
  const sample=k=>parkingHeights(X,Z,scene,{[k]:W.mats[k]},(x,z)=>W.ground(x,z)-.18);
  const lane=sample('lane'),pave=sample('pave'),bank=sample('kerb');
  for(let i=0;i<X.length;i++){
    const surface=path[i]?pave[i]:lane[i];
    assert.ok(surface>W.ground(X[i],Z[i])+.005);
    assert.ok(surface>bank[i]);
    if(!path[i]&&inner[i])assert.ok(pave[i]<surface+.05);
  }
});

test('the map restores the same reservoir slopes without changing the stored causeway',()=>{
  const points=[];
  for(const [id,a,b] of spans)for(let d=a;d<b;d+=1.5){
    const [x,z]=W.at(roads[id],d);
    points.push([x,z,W.ground(x,z)]);
  }
  restoreMap(structuredClone(baked));
  for(const [x,z,y] of points)assert.equal(W.ground(x,z),y);
  assert.deepEqual(data.cause,baked.cause);
});
