import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {cruiseRoad,roadIndex,roadLift,seg} from '../navigation.js';
import {routePlanner} from '../routing.js';
import {motorRoad} from '../traffic-turns.js';
import {parkingHeights} from '../parking-pose.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {oldKangyiPlant} from '../kangyi-site.js';
import {haiqingBlocked,haiqingSites} from '../haiqing-site.js';
import {laneTrees,laneGardens} from '../kornville-corner.js';
import {laneWidth,fitKornvilleLane} from '../kornville-lane.js';

W.setData(data);
W.prepRoads();
const {roads,D}=W,r=roads[474],turn=roads[461],index=roadIndex(roads);
const {nearRoad,roadH}=index;
const raw=W.pts(data.roads[474][5]);
const estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(x>=-619&&x<=-497&&z>=337&&z<=365&&W.inside(estate,x,z),[x,z].join());

test('the narrow return starts on the original tangent and meets the unchanged one-way exit',()=>{
  assert.deepEqual(r.p.slice(0,8),raw.slice(0,8));
  assert.deepEqual(r.p.at(-1),raw.at(-1));
  assert.ok(seg(...r.p[8],...raw.slice(-2))[0]<1e-9);
  assert.deepEqual(turn.p.slice(-5),[[-512.9,342.9],[-509,349.4],[-505.8,354.7],[-492.2,353.3],[-476.2,354.7]]);
  assert.equal(turn.one,1);
  assert.ok(cruiseRoad(r)&&!motorRoad(r)&&motorRoad(turn));
  assert.deepEqual(roads.filter(t=>t.widths).map(t=>t.i),[474]);
  assert.equal(fitKornvilleLane({...D,haiqingCorner:null},raw),undefined);
  assert.deepEqual(r.widths,r.p.map(([x])=>laneWidth(x)));
  assert.ok(r.widths.every((w,i)=>i<=8?w===10:i<14?w<r.widths[i-1]:w===4.1));
  const points=[W.at(r,r.len-44),W.at(turn,turn.len-11),W.at(turn,turn.len-58)];
  const plan=routePlanner(roads,points.map(([x,z],i)=>({en:'point'+i,x,z})),index);
  for(const [a,b] of [[0,1],[2,0]]){
    const trip=plan(a,b);
    assert.equal(trip.turns.length,1);
    assert.ok(Math.abs(trip.turns[0].change-Math.PI/2)<.01);
    assert.ok(trip.segments.every(s=>s.r===r||s.r===turn&&s.dir===1));
    const {x,z}=trip.pose;
    assert.ok(nearRoad(x,z).e< -1.2);
  }
});

test('both rail lines leave the shoulders, canopies and parked cars clear inside the estate',()=>{
  for(const x of [-619,-497])for(const z of [337,365]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>492);
  }
  const trees=laneTrees(),solids=[],blocks=[];
  laneGardens({...W,buf:()=>new W.Buf(),solid:(...q)=>solids.push(q),box:(...q)=>blocks.push(q)});
  assert.equal(solids.filter(q=>q[3]===.455).length,18);
  assert.equal(solids.filter(q=>q[3]===.302).length,21);
  for(const [,x,y,z,w,h,d,c,t=0] of blocks){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(t)+v*Math.sin(t),Z=z-u*Math.sin(t)+v*Math.cos(t);
      inside(X,Z);
      assert.ok(nearRoad(X,Z).e>.15);
    }
  }
  for(const {x,z,s} of trees)for(const home of haiqingSites){
    const u=Math.abs((x-home.x)*home.fz-(z-home.z)*home.fx);
    const v=Math.abs((x-home.x)*home.fx+(z-home.z)*home.fz);
    assert.ok(Math.hypot(Math.max(0,u-home.width/2),Math.max(0,v-home.depth/2))>6.25*s+.35);
  }
  const plants=D.items.filter(t=>t[2]<2).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(D.kangyi.sites,roads),...trees);
  for(const {x,z,k} of plants)if(k<2&&x>=-615&&x< -514&&z>=344&&z<360){
    assert.ok(W.roadGap(x,z)>.7);
    for(const [X,Z,w,d,t] of solids){
      const u=Math.abs((x-X)*Math.cos(t)-(z-Z)*Math.sin(t));
      const v=Math.abs((x-X)*Math.sin(t)+(z-Z)*Math.cos(t));
      assert.ok(Math.hypot(Math.max(0,u-w/2),Math.max(0,v-d/2))>.5);
    }
  }
  const cars=D.items.filter(([x,z,k])=>k===4&&x>=-6190&&x< -5100&&z>3410&&z<3560);
  assert.equal(cars.length,9);
  for(const [x,z,k,s] of cars)assert.ok(haiqingBlocked({x:x/10,z:z/10,k,s}));
});

for(const compact of [true,false])test('every quarter metre has road, fitted kerbs and a clear turn in '+(compact?'compact':'full'),()=>{
  let previous;
  const X=[],Z=[],lifts=[],errors=[];
  function sample([x,z],h,error){X.push(x);Z.push(z);lifts.push(h);errors.push(error)}
  for(let i=423;i>=0;i--){
    const [x,z,u,v]=W.at(r,r.len-i*.25),half=laneWidth(x)/2;
    const edge=o=>[x-v*o,z+u*o],ground=o=>W.ground(...edge(o));
    if(previous!=null)assert.ok(Math.abs(ground(0)-previous)<.071*.25);
    assert.ok(Math.abs(ground(half)-ground(-half))<.093*2*half);
    previous=ground(0);
    for(const o of [-half+.17,-.69,0,.69,half-.17]){
      const p=edge(o),h=roadLift(roadH,...p,W.roadY);
      inside(...p);
      assert.ok(h===W.roadY(7)||h===W.roadY(5));
      if(x< -516)assert.ok(Math.abs(nearRoad(...p).e+half-Math.abs(o))<.06);
      sample(p,h,.014);
    }
    if(x< -518)for(const s of [-1,1])
      sample(edge((half+.08)*s),W.roadY(7)+(compact?.009:.12),compact?.014:.005);
  }
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);
  W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries())assert.ok(Math.abs(y-W.ground(X[i],Z[i])-lifts[i])<errors[i],[i,X[i],Z[i]].join());
});
