import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {acrossKangyiEntry} from '../kangyi-ride.js';
import {kangyiStreets,kangyiStreetLift,kangyiParkingCut} from '../kangyi-streets.js';

W.setData(data);
W.prepRoads();
const roads=W.roads.slice(),ids=[488,490,492,494,496];
const ring=W.pts(W.D.estate[0]);
const items=W.D.items.map(([X,Z,k,A])=>({x:X/10,z:Z/10,k,s:A/100}));
const avenue=items.filter(t=>t.k===4&&t.x===-159.4&&t.z>549&&t.z<824&&!acrossKangyiEntry(t,roads));

const bays=[...W.D.kangyiBays];
const local=bays.map(([X,Z])=>items.find(t=>t.k===4&&X===t.x*10&&Z===t.z*10));
const cars=[...avenue,...local];

test('all five carriageways stay within the estate and mismatched records are skipped',()=>{
  for(const id of ids){
    const r=roads[id];
    for(let d=0;d<r.len;d+=.25){
      const [x,z,a,b]=W.at(r,d);
      for(const t of [-r.w/2,0,r.w/2])assert.ok(W.inside(ring,x+b*t,z-a*t));
    }
    const stale=roads.with(id,{...r,p:r.p.slice(1)});
    assert.equal(kangyiStreets({D:W.D,roads:stale},true),undefined);
  }
  assert.equal(kangyiStreetLift(-164.42,570,false),0);
  assert.equal(kangyiStreetLift(-164.42,570,true),.096);
  assert.equal(kangyiStreetLift(-443,473.04,true),0);
  assert.equal(kangyiStreetLift(-438.9,473.04,true),.084);
  assert.equal(kangyiStreetLift(-435,473.04,true),0);
});

test('the walk and hardstanding retain the surrounding trees and only clear shrubs within the surfaces',()=>{
  const removed=items.filter(t=>t.k<3&&acrossKangyiEntry(t,roads));
  assert.equal(removed.filter(t=>t.x< -390).length,0);
  assert.equal(removed.filter(t=>t.x> -170).length,10);
  for(const {x,z,k} of removed){
    assert.equal(k,2);
    assert.ok(W.inside(ring,x,z));
    assert.ok(kangyiParkingCut(x,z)||kangyiStreetLift(x,z,true));
  }
  for(const t of items.filter(t=>t.k<3&&!acrossKangyiEntry(t,roads))){
    assert.equal(kangyiParkingCut(t.x,t.z),false);
    assert.equal(kangyiStreetLift(t.x,t.z,true),0);
  }
});

for(const compact of [true,false])test('fenced ends, open leaves, bench positions and tyre support in '+(compact?'compact':'full'),()=>{
  const walls=[],solids=[],batches={},boxes=[];
  const site=kangyiStreets({...W,roads,walls,box:(...args)=>boxes.push(args),cyl(){},
    solid:(...a)=>solids.push(a),buf:k=>batches[k]??=new W.Buf()},compact);
  assert.ok(site);
  for(const b of Object.values(batches)){
    for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(Number.isFinite(y)&&W.inside(ring,x,z));
    }
  }
  for(const [,x,,z] of boxes)assert.ok(W.inside(ring,x,z));
  const across=z=>walls.some(([x,a,X,b])=>x===X&&a<z&&b>z);
  for(const id of [488,492]){
    const [,z]=roads[id].p.at(-1);
    assert.ok(across(z));
    assert.ok(solids.some(([x,Z,w,d])=>Math.abs(z-Z)<1&&d>1.8&&W.roadGap(x,Z)>1.8));
  }
  for(const id of [490,494]){
    const r=roads[id];
    assert.equal(across(r.p.at(-1)[1]),false);
    for(let d=r.len-19;d<r.len-4;d+=.1){
      const [x,z,a,b]=W.at(r,d);
      for(const t of [-r.w/2,0,r.w/2]){
        assert.equal(kangyiStreetLift(x+b*t,z-a*t,site),0);
        assert.ok(!kangyiParkingCut(x+b*t,z-a*t));
      }
    }
  }
  for(const [x,z,X,Z] of walls)for(const t of [0,.25,.5,.75,1])
    assert.ok(W.roadGap(x+t*(X-x),z+t*(Z-z))>.25);
  for(const [x,z,w,d] of solids)assert.ok(W.roadGap(x,z)>Math.hypot(w,d)/2);

  // Use the same rendered triangles that the wheel sampler sees, including
  // both edges of the avenue where the generic pavement formerly crossed.
  for(const k of ['road','lane','kerb','pave','plain','paint'])W.mats[k]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  try{
    W.roads.splice(0,W.roads.length,...[18,...ids].map(i=>roads[i]));
    W.makeRoads(bays,compact);
    kangyiStreets({...W,roads,walls:[],box(){},cyl(){},solid(){},
      buf:(k,x,z)=>W.mats[k]?W.buf(k,x,z):batches[k]},compact);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  assert.equal(avenue.length,33);
  assert.equal(local.length,31);
  const tyres=[],m=new Float32Array(cars.length*16);
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a:cars,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(m,i*16);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  for(const [i,t] of tyres.entries()){
    const street=i>=avenue.length*4;
    assert.equal(kangyiParkingCut(t.x,t.z),!street);
    assert.ok(Math.abs(t.y-y[i])<(street?.001:.004));
    const lift=y[i]-W.ground(t.x,t.z);
    assert.ok(street?lift>.06&&lift<.17:Math.abs(lift-.138)<.006);
  }
});

test('58 fence piers share their trim tile with the coping and retain all exposed faces',()=>{
  const panels=new W.Buf(),centres=[],other={};
  const details={batch(m,x,z){
    assert.equal(m,'plain');
    assert.equal(x,-167.19);
    centres.push([x,z]);
    return panels;
  }};
  kangyiStreets({...W,roads,details,walls:[],box(){},cyl(){},solid(){},
    buf:m=>other[m]??=new W.Buf()},true);
  assert.equal(centres.length,58);
  assert.equal(panels.ni/3,58*18);
  assert.equal(panels.nv,58*36);
  for(const [i,[x,z]] of centres.entries()){
    const y=W.ground(x,z);
    for(let f=0;f<9;f++){
      const k=i*36+4*f;
      const points=Array.from({length:4},(_,j)=>new T.Vector3().fromArray(panels.P,(k+j)*3));
      const n=T.Triangle.getNormal(...points.slice(0,3),new T.Vector3());
      const mid=points[0].lerp(points[2],.5);
      if(f===8){
        assert.ok(Math.abs(mid.y-y-.29)<.0001);
        assert.equal(n.y,1);
      }else assert.ok(n.x*(mid.x-x)+n.z*(mid.z-z)>.14);
    }
  }
});
