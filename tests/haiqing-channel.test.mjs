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
import {channelSide,channelWalk,channelPlan,channelGround,pavilion,inChannel,crossingLift} from '../haiqing-channel-plan.js';
import {channelGarden,porticoHeight} from '../haiqing-channel.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadFollower} from '../follower.js';
import {makeLife} from '../life.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),path=roads[463],{nearRoad,roadH}=roadIndex(roads);
const bays=[...D.channelBays],cars=bays.map(([X,Z])=>D.items.find(([x,z,k])=>k===4&&x===X&&z===Z));
const zone=W.pts(data.zones[3][3]),estate=W.pts(data.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
const distance=(x,z)=>Math.min(...channelWalk.slice(1).map((b,i)=>segmentDistance(x,z,channelWalk[i],b)));
const sites=D.haiqing.sites.filter(channelSide);
const rest=new Set(remainingBlocks(roofs,sites)),cells={},boxes=[],cylinders=[],beams=[];
const pane=new T.MeshStandardMaterial();
const env={...W,tops:[],fits:[],walls:[],night:[],canopyLamps:[],mats:{glass:pane,dquPane:pane},
  buf:m=>cells[m]??=new W.Buf(),box:(...args)=>boxes.push(args),
  cyl:(...args)=>cylinders.push(args),V:(...args)=>args,beam:(...args)=>beams.push(args)};
compactHaiqing(env,roofs.filter(t=>!rest.has(t)));
const plants=channelGarden(env);
const clear=(x,z)=>Math.min(...env.walls.map(q=>segmentDistance(x,z,q.slice(0,2),q.slice(2))));

test('both junctions remain on 463 with the full rideable width clear of the channel',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.deepEqual([path.p[0],path.p.at(-1)],W.pts(data.roads[463][5]));
  assert.deepEqual(path.p,channelWalk);
  assert.deepEqual(map.roads[463].p,path.p);
  assert.equal(map.roads[463].c,8);
  assert.ok(rideable(path)&&!cruiseRoad(path));
  assert.equal(path.w,2.2);
  assert.ok(path.len>114&&path.len<115);
  for(let d=0;d<=path.len;d+=.09){
    const [a,b,u,v]=W.at(path,d);
    for(const offset of [-1.1,-.65,0,.65,1.1]){
      const x=a-v*offset,z=b+u*offset;
      inside(x,z);
      assert.ok(clear(x,z)>.55&&!channelGround(x,z,.25));
    }
    const [x,z]=W.at(path,d+.09);
    assert.ok(Math.abs(ground(x,z)-ground(a,b))<.009);
  }
  assert.ok(W.kerbCuts(bays)(-618.6,266.8,roads[458],0));
});

test('short bridge is passable in both directions and its deck shares the height function',()=>{
  const b=cells.pave;
  let n=0;
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(i*3,i*3+3);
    if(z<232||z>234.4||x< -609.78||x> -601.22||y-ground(x,z)<.27)continue;
    assert.ok(Math.abs(porticoHeight(x,z,ground)-y)<.001);n++;
  }
  assert.ok(n>40&&inChannel(-605.5,233.2));
  assert.ok(crossingLift(-605.5,233.2)>.53&&crossingLift(-605.5,232)===0);
  for(const z of [232.85,233.2,233.55]){
    let last;
    for(let x=-609.77;x< -601.22;x+=.05){
      const h=porticoHeight(x,z,ground);
      assert.ok(clear(x,z)>.65&&h>ground(x,z)+.139);
      if(last)assert.ok(Math.abs(h-last)<.011);
      last=h;
    }
  }
  for(const x of [-609.77,-601.23])for(let z=228.75;z<233.2;z+=.06){
    assert.ok(clear(x,z)>.89&&crossingLift(x,z)>.14);
  }
  const cut=W.kerbCuts(bays);
  for(const x of [-609.77,-601.23]){
    assert.ok(cut(x,228.86,roads[464],-.05));
    assert.ok(!cut(x,223.17,roads[464],-.05));
  }
  assert.ok(!cut(-605.5,228.86,roads[464],-.05));
  assert.equal(porticoHeight(-602,260,ground),undefined);
  assert.ok(porticoHeight(...pavilion,ground)>ground(...pavilion)+.51);
});

test('both rows, retaining rails, colonnade and channel fit the two polygons and batches',()=>{
  assert.deepEqual(sites.map(s=>s.index),[46,47,48,57,58,59,60]);
  assert.equal(env.tops.length,7);
  assert.equal(cells.tile.nv,588);
  assert.equal(cells.walkupIron.nv,4336);
  assert.equal(env.walls.length,336);
  assert.equal(env.canopyLamps.length,9);
  assert.equal(cylinders.filter(p=>p[5]===2.435).length,8);
  let vertices=0;
  for(const {P,nv,U,I,ni} of Object.values(cells)){
    vertices+=nv;
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite));
    assert.ok(U.subarray(0,nv*2).every(Number.isFinite));
    assert.ok(I.subarray(0,ni).every(i=>i<nv));
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
  }
  assert.ok(vertices<112000&&boxes.length<2400&&beams.length<310);
  for(const [,x,,z,w,h,d,,yaw=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(yaw)+j*d*Math.sin(yaw),z+j*d*Math.cos(yaw)-i*w*Math.sin(yaw));
  }
  for(const [,a,b] of beams)for(const [x,y,z] of [a,b]){inside(x,z);assert.ok(Number.isFinite(y))}
  for(const [k,x,,z] of env.fits){inside(x,z);assert.ok(k===3&&W.roadGap(x,z)>.98)}
  for(const [,x,,z,r] of cylinders)for(const i of [-1,1])for(const j of [-1,1])inside(x+i*r,z+j*r);
});

test('all cars and plants kept in the district, free of the new path, channel and parked cars',()=>{
  const seed={...data,eastGardenBays:new Set()},graded=new Set(),trial=channelPlan(seed,graded);
  assert.equal(channelPlan(D,new Set()),D);
  const missing={...seed,items:seed.items.filter(t=>t[0]!==-6126||t[1]!==2663)};
  assert.equal(channelPlan(missing,new Set()),missing);
  assert.equal(graded.size,12);
  assert.equal(trial.items.length,data.items.length);
  assert.equal(trial.bays.length,data.bays.length+1);
  const changed=[0,0,0,0,0];
  for(const [i,t] of trial.items.entries()){
    const original=seed.items[i];
    if(original===t)continue;
    assert.equal(t[2],original[2]);
    changed[t[2]]++;
    for(const [X,Z] of [original,t])inside(X/10,Z/10);
    assert.ok(!haiqingBlocked({x:t[0]/10,z:t[1]/10,k:t[2],s:t[3]/100}));
  }
  assert.deepEqual(changed,[22,1,59,1,12]);
  assert.equal(bays.length,12);
  assert.equal(new Set(cars).size,12);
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
  const list=D.items.filter(([x,z,k])=>x>=-6230&&x<=-5120&&z>=2270&&z<3020&&k<4)
    .map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100})).filter(t=>!haiqingBlocked(t));
  const trees=list.filter(t=>t.k===0&&t.x===pavilion[0]&&t.z===pavilion[1]);
  assert.equal(trees.length,1);
  for(const t of list.concat(extra)){
    const {x,z,s,k}=t;
    if(x< -623||x> -512||z<227||z>302||trees.includes(t))continue;
    const r=k===2?s:k===3?.19:.39;
    assert.ok(!channelGround(x,z,r+.09));
    assert.ok(distance(x,z)>1.33+r);
    for(const [X,Z] of bays){
      const u=Math.max(0,Math.abs(X/10-x)-2.9),v=Math.max(0,Math.abs(Z/10-z)-1.75);
      assert.ok(Math.hypot(u,v)>r+.025);
    }
  }
  for(const {x,z,s} of plants){inside(x,z);assert.ok(clear(x,z)>s+.1)}
});
for(const compact of [true,false])test('tyres sit on all twelve channel entrance bays, compact='+compact,()=>{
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

test('both directions of the east walk on 458 follow the parking rows through the 462 bend',()=>{
  const r=roads[458],spaces=[...bays,...D.eastGardenBays,...D.eastLane.bays,...D.bridgeWalk.bays];
  const life=makeLife({W,veh:[],S:new T.Scene(),advance:roadFollower([r]),
    blocked:()=>false,surf:()=>0,dodge:(x,z)=>[x,z],
    scoot:{scoot:[new T.BufferGeometry()],scootM:new T.MeshBasicMaterial()}});
  const o=life.people[2];
  life.people.splice(0,life.people.length,o);
  for(const dir of [-1,1]){
    Object.assign(o,{r,d:dir>0?2:157,dir,side:1,sp:1.36,x:null,out:0});
    const passed=new Set();
    for(let j=0;j<2280;j++){
      life.update(.05,-575,232,true,26,null);
      for(const pair of spaces){
        if(Math.abs(o.z-pair[1]/10)>1.55)continue;
        assert.ok(o.x<pair[0]/10-2.95);
        passed.add(pair);
      }
    }
    assert.equal(passed.size,36);
  }
});
