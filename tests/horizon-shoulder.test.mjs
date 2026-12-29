import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {segmentDistance} from '../navigation.js';
import {compactTerrain} from '../static-vertices.js';
import {cutMingwang} from '../mingwang-terrace.js';
import {cutRamps} from '../hongfu-cut.js';
import {garageRing} from '../yihu-garage-plan.js';
import {northCuts,parkingGround} from '../horizon-north.js';
import {parkPoint as p,parkStation,southCuts,stepped,runs} from '../horizon-shoulder.js';
import {shoulderPiers} from '../horizon-piers.js';
import {southCut} from '../horizon-south-drive.js';
import {parkLift,parkSurface} from '../horizon-parking.js';
import {driveCut} from '../horizon-drive.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {carLow} from '../models.js';

W.setData(raw);
W.prepRoads();
const {D,ground}=W,r=W.roads[241],bed=parkingGround(ground);
const estate=W.pts(D.estate[0]),district=W.pts(D.zones[14][3]);

test('both shoulders stay below a two percent crossfall, with the cart and end gaps unchanged',()=>{
  assert.deepEqual(runs.map(r=>r.length),[3,3]);
  assert.equal(southCuts.length,4);
  let peak=0;
  for(const [a,b]of stepped){
    for(let s=a+.02;s<b;s+=.05){
      const outer=p(s,5.066),inner=p(s,2.31);
      assert.ok(Math.abs((bed(...outer)-bed(...inner))/(5.066-2.31)-.018)<.0001);
      peak=Math.max(peak,ground(...outer)-bed(...outer));
    }
    for(const t of [a-.01,b+.01])for(const d of [2.3,3.58,4.874]){
      const q=p(t,d);
      assert.equal(bed(...q),ground(...q));
    }
  }
  assert.ok(peak>.84&&peak<1.02,peak.toFixed(3));
  for(let s=238;s<=251.85;s+=.05){
    const q=p(s,3.64);
    assert.equal(bed(...q),ground(...q));
  }
});

test('the four cut faces leave lane level, hillside, and both other garage openings intact',()=>{
  const terrain=W.terrainGeometry(W.terr,W.box);
  cutMingwang(terrain,W.terr.step,W.box);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  const mesh=new T.Mesh(terrain,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const hit=(x,z)=>{
    ray.ray.origin.set(x,77,z);
    return ray.intersectObject(mesh)[0]?.point.y;
  };
  const points=stepped.flatMap(([a,b])=>[p(a-.08,4.57),p(b+.08,4.57)]);
  const open=[driveCut,southCut,garageRing,...northCuts].map(poly=>poly[0].map((v,i)=>(v+poly[2][i])*.5));
  for(const stations of runs)for(let i=1;i<stations.length;i++){
    const s=stations[i-1]*.6+stations[i]*.4;
    for(const t of [5.28,2.38,0])points.push(p(s,t));
    for(const t of [2.64,3.88,5.05])open.push(p(s,t));
  }
  const previous=points.map(q=>hit(...q));
  cutRamps(terrain,W.tunnel,garageRing,driveCut,southCut,...northCuts,...southCuts);
  for(const compact of [false,true]){
    if(compact)compactTerrain(terrain);
    for(const q of open)assert.equal(hit(...q),undefined);
    for(const [i,q] of points.entries())assert.ok(Math.abs(hit(...q)-previous[i])<.001);
  }
  terrain.dispose();
});

test('all 40 tyre contacts in the two lowered rows meet the same triangles as the rider',()=>{
  const deck=[],scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  const buf=m=>({quad(a,b,c,d){
    if(m==='lane'&&a[0]>1278&&a[0]<1346&&a[2]>405&&a[2]<434)deck.push(...a,...b,...c,...a,...c,...d);
  }});
  parkSurface({buf,ground});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(deck,3));
  g.setIndex(Array.from({length:deck.length/3},(_,i)=>i));
  scene.add(new T.Mesh(g,mats.lane));
  const cars=D.tianhuPark.cars.slice(2).map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100}));
  const m=new Float32Array(cars.length*16);
  for(const [i,{x,z,s}] of cars.entries())
    new T.Matrix4().makeRotationY(s).setPosition(x,ground(x,z),z).toArray(m,i*16);
  const low=carLow().g;
  poseParkedCars({a:cars,m},Array(8).fill([low]),scene,mats,bed);
  const tyres=[];
  for(let i=0;i<cars.length;i++)for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
    const {x,z,y}=new T.Vector3(u,0,v).applyMatrix4(new T.Matrix4().fromArray(m,16*i));
    tyres.push([x,z,y]);
  }
  assert.equal(tyres.length,40);
  const samples=[...tyres];
  for(const [start,end]of stepped)for(let d=start+.06;d<end;d+=.129)for(const t of [2.311,3.813,5.042])samples.push(p(d,t));
  const Y=parkingHeights(samples.map(q=>q[0]),samples.map(q=>q[1]),scene,mats,bed);
  for(const [i,[x,z,y]] of samples.entries()){
    if(y!=null)assert.ok(Math.abs(y-Y[i])<.013,[x,z,y-Y[i]].join());
    assert.ok(Math.abs(Y[i]-bed(x,z)-parkLift(x,z))<.006);
  }
});


test('the slotted piers and hedge stay inside the two boundaries, with a break by the bins',()=>{
  const walls=[],items=[],slots=[],v=p=>new T.Vector3(...p);
  let rails=0,brass=0;
  const inside=(x,z)=>{
    assert.ok(W.inside(estate,x,z)&&W.inside(district,x,z),[x,z].join());
    assert.ok(W.roadGap(x,z)>.04);
  };
  shoulderPiers({ground,walls,box(m,x,y,z,w,h,l,c,a){
    for(const i of [-1,1])for(const j of [-1,1])
      inside(x+i*w*.5*Math.cos(a)+j*l*.5*Math.sin(a),z+j*l*.5*Math.cos(a)-i*w*.5*Math.sin(a));
    if(c==='#484640')slots.push(parkStation(x,z));
  },buf:m=>({quad(a,b,c,d,n,uv,colour){
    for(const [x,,z] of [a,b,c,d])inside(x,z);
    for(const [q,r]of [[b,c],[c,d]])
      assert.ok(v(q).sub(v(a)).cross(v(r).sub(v(a))).dot(v(n))>1e-8,[a,n].join());
    if(m==='metal'){
      const s=[a,b,c,d].map(([x,,z])=>parkStation(x,z)[0]);
      assert.ok(Math.max(...s)<285.65||Math.min(...s)>287.86);
      if(colour[0]===.83){
        assert.ok(s.every(t=>t>298.9&&t<304.8));
        brass++;
      }else rails++;
    }
  }})},items);
  assert.equal(slots.length,10);
  assert.equal(brass,52);
  assert.ok(rails>330&&rails<450,String(rails));
  assert.equal(walls.length,8);
  assert.equal(items.length,5);
  for(const {x,z}of items){
    inside(x,z);
    assert.equal(parkLift(x,z),0);
    assert.ok(slots.every(([s])=>Math.abs(s-parkStation(x,z)[0])>1));
  }
  for(const [x,z,X,Z]of walls){
    for(const [U,V]of D.tianhuPark.cars)assert.ok(segmentDistance(U/10,V/10,[x,z],[X,Z])>1.285);
  }
});
