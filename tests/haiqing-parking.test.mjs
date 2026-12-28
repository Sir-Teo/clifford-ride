import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {carLow} from '../models.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {haiqingParking} from '../haiqing-parking.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),roads=W.roads.slice(),{roadH}=roadIndex(roads);
const source={...data,haiqing:W.D.haiqing},graded=new Set(),d=haiqingParking(source,graded);
const bays=[...W.D.haiqingBays];
const cars=d.items.filter((t,i)=>t[2]===4&&data.items[i]!==t);

test('469 only relocates existing 海晴居 vehicles and planting inside the estate',()=>{
  assert.deepEqual([...graded],bays);
  assert.equal(haiqingParking(d,graded),d);
  assert.equal(cars.length,18);
  assert.equal(bays.length,18);
  assert.equal(d.bays.length,data.bays.length+1);
  assert.equal(d.items.length,data.items.length);
  let shrubs=0,trees=0;
  for(const [i,t] of d.items.entries()){
    const old=data.items[i];
    if(t===old)continue;
    for(const [X,Z] of [old,t])assert.ok(W.inside(ring,X/10,Z/10));
    const [X,Z,k,A]=t,x=X/10,z=Z/10;
    assert.ok(!haiqingBlocked({x,z,k,s:A/100}));
    if(k===4)continue;
    if(k===0)trees++;
    else{shrubs++;assert.equal(k,2)}
    const radius=k===0?.35:A/100;
    assert.deepEqual(t.slice(2),old.slice(2));
    assert.ok(W.roadGap(x,z)>radius+.3);
    for(const [u,v,a] of bays){
      const p=(X-u)/10,q=(Z-v)/10,s=Math.sin(a/100),c=Math.cos(a/100);
      assert.ok(Math.hypot(Math.max(0,Math.abs(p*s+q*c)-2.9),Math.max(0,Math.abs(p*c-q*s)-1.75))>radius);
    }
  }
  assert.equal(shrubs,25);
  assert.equal(trees,2);
  for(const changed of [{...source,roads:data.roads.with(469,data.roads[468])},
    {...source,items:data.items.filter(([x,z])=>x!==-7251||z!==2036)}]){
    const g=new Set();
    assert.equal(haiqingParking(changed,g),changed);
    assert.equal(g.size,0);
  }
});

test('the entire drive, both court approaches and the eight entry walks clear the slabs',()=>{
  const cuts=W.kerbCuts(bays),blocked=obstructedParking(W.D.items);
  const sites=d.haiqing.sites.filter(s=>s.lane.i===469);
  assert.equal(sites.length,8);
  for(const [X,Z,,A] of cars){
    const x=X/10,z=Z/10,a=A/100;
    const bay=bays.find(([u,v])=>u===X&&v===Z);
    assert.ok(bay&&W.D.bays.includes(bay)&&!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,a));
    assert.ok(Math.abs(Math.cos(a-bay[2]/100))>.999);
    const [U,V]=W.D.parkingMouth.get(bay);
    assert.ok(Math.abs(W.roadGap(U/10,V/10))<.18);
    for(const dx of [-2,0,2])assert.ok(cuts(U/10+dx,V/10,roads[469],0));
    for(const [L,B,angle,gap] of [[2.6,1.2,a,.45],[2.9,1.75,bay[2]/100,0]]){
      const s=Math.sin(angle),c=Math.cos(angle);
      for(const l of [-L,L])for(const b of [-B,B]){
        const p=x+s*l+c*b,q=z+c*l-s*b;
        assert.ok(W.inside(ring,p,q)&&W.roadGap(p,q)>gap);
        assert.ok(p< -728||p> -682);
        for(const site of sites){
          const dx=p-site.x,dz=q-site.z;
          assert.ok(Math.abs(dx*site.fz-dz*site.fx)>1.5||dx*site.fx+dz*site.fz>site.reach+.2);
        }
      }
    }
  }
});

for(const compact of [true,false])test('469 tyres and aprons meet the graded paving in '+(compact?'compact':'full'),()=>{
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene();
  W.roads.splice(0,W.roads.length,...[457,458,469].map(id=>roads[id]));
  try{W.makeRoads(bays,compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100}));
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground);
  const tyres=[];
  a.forEach((_,i)=>{
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  });
  const heights=points=>parkingHeights(points.map(p=>p.x),points.map(p=>p.z),scene,W.mats,W.ground);
  heights(tyres).forEach((y,i)=>assert.ok(Math.abs(y-tyres[i].y)<.001));
  const mouths=bays.map(([X,Z,A])=>{
    const l=Z>1920?-3.4:3.4;
    return {x:X/10+l*Math.sin(A/100),z:Z/10+l*Math.cos(A/100)};
  });
  heights(mouths).forEach((y,i)=>assert.ok(Math.abs(y-W.ground(mouths[i].x,mouths[i].z)-.115)<.02));
});
