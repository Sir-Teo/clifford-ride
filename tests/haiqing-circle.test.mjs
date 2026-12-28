import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {roadIndex,rideable,cruiseRoad,segmentDistance,blocksTravelLane} from '../navigation.js';
import {compactHaiqing} from '../haiqing.js';
import {remainingBlocks} from '../compact-grounds.js';
import {haiqingBlocked} from '../haiqing-site.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {byCircle,circlePlan,circleWalk,center,outer} from '../haiqing-circle-plan.js';
import {roundGarden,gardenPaving} from '../haiqing-circle.js';
import {obstructedParking} from '../parking-clearance.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),path=roads[465],{nearRoad,roadH}=roadIndex(roads);
const bays=[...D.eastGardenBays],cars=bays.map(([X,Z])=>D.items.find(([x,z,k])=>k===4&&x===X&&z===Z));
const zone=W.pts(data.zones[3][3]),estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
const distance=(x,z)=>Math.min(...circleWalk.slice(1).map((b,i)=>segmentDistance(x,z,circleWalk[i],b)));
const sites=D.haiqing.sites.filter(byCircle);
const rest=new Set(remainingBlocks(roofs,sites)),cells={},boxes=[],cylinders=[];
const pane=new T.MeshStandardMaterial();
const env={...W,tops:[],fits:[],walls:[],night:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args),
  cyl:(...args)=>cylinders.push(args),V:(...args)=>args,beam:()=>{}};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const plants=roundGarden(env);
const clear=(x,z)=>Math.min(...env.walls.map(q=>segmentDistance(x,z,q.slice(0,2),q.slice(2))));

test('465 retains both nodes, map access and tyre clearance around the Haiqing grass disk',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[465][5]));
  assert.deepEqual(path.p,circleWalk);
  assert.deepEqual(map.roads[465].p,path.p);
  assert.equal(map.roads[465].c,8);
  assert.ok(rideable(path)&&!cruiseRoad(path));
  assert.equal(path.w,2.6);
  assert.ok(path.len>113&&path.len<114);
  assert.ok(distance(...center)>1.89+path.w/2);
  for(let d=0;d<=path.len;d+=.12){
    const [a,b,u,v]=W.at(path,d);
    for(const offset of [-1.3,-.65,0,.65,1.3]){
      const x=a-v*offset,z=b+u*offset;
      inside(x,z);
      assert.ok(clear(x,z)>.69);
      if(Math.hypot(x-center[0],z-center[1])<outer)assert.ok(gardenPaving(x,z));
    }
    const [x,z]=W.at(path,d+.12);
    assert.ok(Math.abs(ground(x,z)-ground(a,b))<.012);
  }
  const cuts=W.kerbCuts(bays);
  assert.ok(cuts(-620,182.4,roads[458],0));
});

test('both garden ends, the stepped plinth and the stone seats are entirely inside both boundaries',()=>{
  assert.deepEqual(sites.map(s=>s.index),[21,22,23,33,34,35,36]);
  assert.equal(env.tops.length,7);
  assert.equal(cells.tile.nv,588);
  assert.equal(cells.walkupIron.nv,4336);
  assert.equal(env.walls.length,7*20+2*3+12+2+1+7*6);
  assert.equal(cylinders.filter(p=>p[1]===center[0]&&p[3]===center[1]).length,9);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
  }
  assert.ok(vertices<104000&&boxes.length<2250);
  for(const [,x,,z,w,h,d,,yaw=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
  for(const [k,x,,z] of env.fits){inside(x,z);assert.ok(k===3&&W.roadGap(x,z)>.49)}
  for(const [,x,,z,r] of cylinders)for(const i of [-1,1])for(const j of [-1,1])inside(x+i*r,z+j*r);
});

test('only the verified garden and verge fleet move into the two rows on 458',()=>{
  const seed={...data,haiqingWalk:true},graded=new Set(),trial=circlePlan(seed,graded);
  assert.equal(circlePlan(D,new Set()),D);
  const missing={...seed,items:seed.items.filter(t=>t[0]!==-6139||t[1]!==1794)};
  assert.equal(circlePlan(missing,new Set()),missing);
  assert.equal(graded.size,14);
  assert.equal(trial.items.length,data.items.length);
  assert.equal(trial.bays.length,data.bays.length+1);
  for(const [i,t] of trial.items.entries()){
    const original=seed.items[i];
    if(original===t)continue;
    assert.equal(t[2],original[2]);
    for(const [X,Z] of [original,t])inside(X/10,Z/10);
    assert.ok(!haiqingBlocked({x:t[0]/10,z:t[1]/10,k:t[2],s:t[3]/100}));
  }
  assert.equal(bays.length,14);
  assert.equal(new Set(cars).size,14);
  const cut=W.kerbCuts(bays),blocked=obstructedParking(D.items);
  for(const [i,[X,Z,A]] of bays.entries()){
    const x=X/10,z=Z/10;
    assert.ok(cars[i]&&Math.abs(Math.cos((cars[i][3]-A)/100))>.99);
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,A/100));
    const n=nearRoad(x,z);
    assert.equal(n.r.i,458);
    for(const d of [-1.6,0,1.6])assert.ok(cut(n.x+3.8,n.z+d,n.r,0));
    for(const u of [-2.91,2.91])for(const v of [-1.76,1.76]){
      inside(x+u,z+v);
      assert.ok(W.roadGap(x+u,z+v)>-.12&&clear(x+u,z+v)>.4);
    }
    for(const [a,b] of bays.slice(0,i))assert.ok(Math.hypot(X-a,Z-b)>35);
  }
  const extra=haiqingGardens(D.haiqing.sites,roads,D.items).concat(plants);
  const list=D.items.filter(([x,z,k])=>x>=-6230&&x<=-5120&&z>=1510&&z<2200&&k<4)
    .map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100})).filter(t=>!haiqingBlocked(t));
  for(const {x,z,s,k} of list.concat(extra)){
    if(x< -623||x> -512||z<151||z>220)continue;
    const r=k===2?s:k===3?.19:.39;
    assert.ok(Math.hypot(x-center[0],z-center[1])>outer+r);
    assert.ok(distance(x,z)>1.4+r);
    for(const [X,Z] of bays){
      const u=Math.max(0,Math.abs(X/10-x)-2.9),v=Math.max(0,Math.abs(Z/10-z)-1.75);
      assert.ok(Math.hypot(u,v)>r+.025);
    }
  }
  for(const {x,z} of plants){inside(x,z);assert.ok(clear(x,z)>.48&&!gardenPaving(x,z))}
});

for(const compact of [true,false])test('tyres sit on all fourteen grass-block bays, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[458],path);
  try{W.makeRoads(bays,compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=cars.map(([X,Z,,A])=>({x:X/10,z:Z/10,s:A/100})),m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,ground);
  const tyres=[];
  for(let i=0;i<a.length;i++){
    const mat=new T.Matrix4().fromArray(m,16*i);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  tyres.forEach((p,i)=>assert.ok(Math.abs(p.y-H[i])<.004));
});
