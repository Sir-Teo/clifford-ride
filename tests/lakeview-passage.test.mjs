import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {carLow} from '../models.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {hupanModel} from '../hupan-site.js';
import {hupanPathFloor} from '../hupan-paths.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {obstructedParking} from '../parking-clearance.js';
import {lakeviewPassagePlan,lakeviewPassage,passageCut,passageLift} from '../lakeview-passage.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),inside=(x,z)=>W.inside(ring,x,z);
const roads=W.roads.slice(),path=roads[720],street=roads[621];
const {roadH}=roadIndex(roads);
const cars=W.D.items.filter(([x,z,k])=>k===4&&x>2200&&x<2500&&z>=6810&&z<=7140);

test('the overlay keeps the survey, relocates two parked cars and skips changed routes',()=>{
  const raw=hupanModel(data),site=lakeviewPassagePlan(raw);
  assert.ok(W.D.lakeviewPassage);
  assert.equal(lakeviewPassagePlan(site),site);
  assert.equal(lakeviewPassagePlan(data),data);
  assert.equal(site.roads,data.roads);
  for(const i of [621,720]){
    const changed={...raw,roads:raw.roads.with(i,raw.roads[719])};
    assert.equal(lakeviewPassagePlan(changed),changed);
  }
  assert.equal(site.items.length,data.items.length);
  for(const [i,row] of site.items.entries())if(row!==data.items[i]){
    assert.deepEqual(row.slice(2),data.items[i].slice(2));
    for(const [x,z] of [row,data.items[i]])assert.ok(inside(x/10,z/10));
  }
  assert.deepEqual(cars,[[2411,6891,4,0],[2411,7015,4,0]]);
  const blocked=obstructedParking(W.D.items);
  for(const [X,Z] of cars){
    const x=X/10,z=Z/10;
    assert.ok(Math.abs(z-697)>4);
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,0));
    for(const h of [-1.2,1.2])for(const d of [-2.6,2.6]){
      assert.ok(inside(x+h,z+d));
      assert.ok(Math.abs(x+h-W.at(street,z-369.9)[0])>2);
    }
  }
  assert.ok(passageCut(233.32,697,621));
  assert.ok(!passageCut(242.4,697,621)&&!passageCut(233.32,716,621));
  const closed=W.kerbCuts([]);
  for(const z of [695.9,697.1,698.3])assert.ok(closed(233.3,z,street,-.05));
});

test('both gate approaches match the existing villa walk and street heights',()=>{
  const floor=hupanPathFloor(W.D.hupan.sites,roads,W.ground);
  for(const off of [-1,-.69,0,.69,1]){
    const z=697+.9*(237.8-222)/51.2+off;
    assert.ok(Math.abs(floor(222,z)-W.ground(222,z)-passageLift(222,z))<.001);
    assert.ok(Math.abs(passageLift(233.31,697.08+off)-W.roadY(5))<.005);
  }
  assert.equal(passageLift(221.95,697.2),0);
  assert.equal(passageLift(233.5,697.08),0);
  for(let d=0;d<=path.len;d+=.15){
    const [x,z,u,v]=W.at(path,d);
    for(const k of [-1,1])assert.ok(inside(x-v*k,z+u*k));
  }
});

for(const compact of [true,false])test('pergola clearance and contact points in '+(compact?'compact':'full'),()=>{
  const solids=[],primitives=[],quads=[],signs=[];
  const rec=(...p)=>primitives.push(p);
  const site={...W,box:rec,cyl:rec,solid:(...p)=>solids.push(p),sign:(...p)=>signs.push(p),
    buf:m=>({quad:(a,b,c,d)=>quads.push({m,p:[a,b,c,d]})})};
  lakeviewPassage(site,compact);
  assert.deepEqual(signs[0][0],['湖 景 居','LAKE VIEW']);
  assert.equal(signs.length,5);
  assert.ok(quads.some(q=>q.m==='hupanStone'&&q.p.every(([x,,z])=>x>223&&Math.abs(z-697)<2)));
  for(const {p} of quads)for(const [x,y,z] of p)assert.ok(inside(x,z)&&Number.isFinite(y));
  for(const [,x,y,z] of [...primitives,...signs])assert.ok(inside(x,z)&&Number.isFinite(y));
  assert.equal(solids.filter(([x])=>x===232.55).length,2);
  for(const [x,z,w,b] of solids){
    for(const h of [-w/2,w/2])for(const d of [-b/2,b/2]){
      const X=x+h,Z=z+d;
      assert.ok(inside(X,Z));
      assert.ok(Math.abs(Z-(697+.9*(237.8-X)/51.2))>1.3);
    }
  }
  // Both rider offsets and the collision radius clear all gate posts.
  for(let d=0;d<20;d+=.08){
    const [X,Z,u,v]=W.at(path,d);
    for(const t of [-.69,0,.69]){
      const x=X-v*t,z=Z+u*t;
      for(const [a,b,w,h] of solids)
        assert.ok(Math.hypot(Math.max(0,Math.abs(x-a)-w/2),Math.max(0,Math.abs(z-b)-h/2))>.6);
    }
  }
  for(const key of ['road','lane','pave','kerb','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,W.roads.length,street,path);
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([x,z])=>({x:x/10,z:z/10,s:0})),m=new Float32Array(16*a.length),tyres=[];
  a.forEach(({x,z},i)=>new T.Matrix4().setPosition(x,0,z).toArray(m,16*i));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  for(const [i,p] of tyres.entries()){
    assert.ok(Math.abs(p.y-y[i])<.01);
    assert.ok(Math.abs(y[i]-W.ground(p.x,p.z)-.15)<.025);
  }
});

test('the grass shoulder keeps the open Hupan walk clear across to 621',()=>{
  const floor=hupanPathFloor(W.D.hupan.sites,roads,W.ground);
  const solids=[],signs=[];
  lakeviewPassage({...W,buf:()=>({quad(){}}),box(){},cyl(){},
    sign:(...args)=>signs.push(args),solid:(...args)=>solids.push(args)},false);
  const boards=signs.filter(([,x,,z])=>x>229&&z>740);
  assert.deepEqual(boards.map(s=>s[3]),[765.2,819.7]);
  assert.equal(boards[0][7].draw,boards[1][7].draw);
  assert.ok(passageCut(233.3,778.5,621));
  assert.ok(!passageCut(242.2,778.5,621));
  assert.ok(!passageCut(233.3,778.5,620));
  assert.ok(Math.abs(floor(222,778.5)-W.ground(222,778.5)-.075)<.001);
  const nearby=W.D.items.filter(([x,z,k])=>k<=4&&k!==2&&x>=2200&&x<=2360&&z>=7730&&z<=7840);
  for(let x=221;x<235;x+=.125)for(const z of [777.9,778.5,779.1]){
    for(const [X,Z,w,d] of solids)
      assert.ok(Math.hypot(Math.max(0,Math.abs(x-X)-w/2),Math.max(0,Math.abs(z-Z)-d/2))>.58);
    for(const [X,Z,k] of nearby){
      assert.ok(Math.hypot(x-X/10,z-Z/10)>(k===4?2.9:.6));
    }
  }
  let last=0;
  for(let x=229.6;x<=233.19;x+=.02){
    const h=passageLift(x,778.5);
    assert.ok(Math.abs(h-last)<.02);
    last=h;
  }
  assert.equal(last,.176);
});

test('fieldstone and raised path edges face outward, with the tile grid on grade',()=>{
  let walls=0,edges=0,surfaces=0,short=0,long=0;
  function quad(a,b,c,d,n){
    const p=[a,b,c,d];
    if(!p.every(([x,,z])=>x>=222&&x<=233.4&&z>679&&z<714))return;
    if(n[0]===1&&a[0]===222.148){
      assert.ok((b[1]-a[1])*(c[2]-a[2])-(c[1]-a[1])*(b[2]-a[2])>0);
      walls++;
    }
    if(!p.every(([x,,z])=>Math.abs(z-697-.9*(237.8-x)/51.2)<1.455))return;
    if(Math.abs(n[2])===1){
      assert.ok(n[2]*(b[0]-a[0])*(c[1]-a[1])>0);
      edges++;
    }else if(n[1]===1){
      const h=a[1]-W.ground(a[0],a[2]);
      if(Math.abs(h-.146)<1e-6)surfaces++;
      else if(c[0]-a[0]<.01)short++;
      else long++;
      for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[0,2]]){
        const [x,y,z]=p[i].map((v,k)=>(v+p[j][k])/2);
        assert.ok(Math.abs(y-W.ground(x,z)-h)<.0001,[x,z,h].join());
      }
    }
  }
  lakeviewPassage({...W,buf:m=>m==='hedge'?{quad(){}}:{quad},box(){},cyl(){},solid(){},sign(){}},true);
  assert.deepEqual({walls,edges,surfaces,short,long},{walls:10,edges:12,surfaces:6,short:42,long:50});
});

for(const compact of [true,false])test('pergola vines face both ways and touch their stems, compact='+compact,()=>{
  const stems=[],leaves=[];
  const buf=m=>({quad(a,b,c,d,n,uv,col,seed,shade){
    if(a[0]<226.29||a[0]>226.4)return;
    const vine=m==='plain'&&Math.abs(n[0])===Math.SQRT1_2;
    if(!vine&&!(m==='hedge'&&shade?.[0]===.65))return;
    const u=new T.Vector3(...b).sub(new T.Vector3(...a));
    const v=new T.Vector3(...d).sub(new T.Vector3(...a));
    assert.ok(u.cross(v).normalize().dot(new T.Vector3(...n))>.95);
    if(vine)stems.push([(a[0]+b[0])/2,a[1],(a[2]+b[2])/2,c[1]]);
    else leaves.push([a,n[1]]);
  }});
  lakeviewPassage({...W,buf,box(){},cyl(){},solid(){},sign(){}},compact);
  assert.equal(stems.length,3*(compact?54:91)*2);
  for(let i=0;i<stems.length;i+=2){
    const [x,y,z,top]=stems[i];
    assert.deepEqual(stems[i],stems[i+1]);
    const spray=leaves.filter(([[u,,v]])=>Math.abs(x-u)+Math.abs(z-v)<1e-6);
    assert.equal(spray.length,5);
    assert.equal(spray.filter(([,h])=>h>0).length,3);
    assert.equal(spray[0][0][1],top);
    assert.equal(spray.at(-1)[0][1],y);
  }
});
