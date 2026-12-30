import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {sixthLine,sixthPlan} from '../haiqing-sixth-plan.js';
import {sixthMouth} from '../haiqing-sixth.js';
import {approach,haiqingBlocked} from '../haiqing-site.js';
import {haiqingGardens} from '../haiqing-gardens.js';
import {segmentDistance,rideable,cruiseRoad,roadIndex} from '../navigation.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {ground,D}=W,roads=W.roads.slice(),walk=roads[460],drive=roads[457];
const estate=W.pts(D.estate[0]),zone=W.pts(D.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z));
const gap=(x,z,r=walk)=>Math.min(...r.p.slice(1).map((p,j)=>segmentDistance(x,z,r.p[j],p)));
const cells={},boxes=[],cylinders=[],beams=[];
const env={...W,walls:[],mats:{sixthOval:true},V:(...p)=>p,box:(...p)=>boxes.push(p),
  cyl:(...p)=>cylinders.push(p),beam:(...p)=>beams.push(p),buf:m=>cells[m]??=new W.Buf()};
const bikes=sixthMouth(env);
const clear=(x,z)=>Math.min(...env.walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));

test('海晴六街 is a non-traffic map path inside both boundaries with both original nodes',()=>{
  assert.ok(rideable(walk)&&!cruiseRoad(walk));
  assert.equal(walk.n,'海晴六街');
  assert.deepEqual(walk.p,sixthLine);
  assert.deepEqual([walk.p[0],walk.p.at(-1)],W.pts(data.roads[460][5]));
  const {L,len,...record}=walk;
  assert.ok(len>98.5&&len<98.8);
  assert.deepEqual(record,map.roads[460]);
  assert.equal(sixthPlan(D,approach),D);
  const other={...D,haiqingSixth:false,roads:D.roads.with(460,data.roads[463])};
  assert.equal(sixthPlan(other,approach),other);
  assert.deepEqual(sixthMouth({D:other}),[]);
  const {nearRoad}=roadIndex(roads);
  for(let d=0;d<=len;d+=.086){
    const [X,Z,u,v]=W.at(walk,d);
    if(d>7)assert.equal(nearRoad(X,Z,rideable).r.i,460);
    for(const t of [-2.026,-.65,0,.65,2.026]){
      const x=X-v*t,z=Z+u*t;
      inside(x,z);
      if(Math.abs(t)<=.65)assert.ok(clear(x,z)>.56);
    }
  }
});

test('the sign, three stone bowls, four posts and five parked scooters clear the bend and trees',()=>{
  assert.equal(cells.sixthOval.nv,12);
  assert.equal(env.walls.length,44);
  assert.equal(bikes.length,5);
  assert.equal(cylinders.filter(p=>p[4]===.579).length,3);
  assert.equal(cylinders.filter(p=>p[4]===.048).length,4);
  for(const [x,z,X,Z] of env.walls)for(const [u,v] of [[x,z],[X,Z]]){
    inside(u,v);
    assert.ok(gap(u,v,drive)>drive.w/2+.87);
  }
  for(const [,x,,z,r,h] of cylinders){
    assert.ok(r>0&&h>0);
    for(const i of [-r,r])for(const j of [-r,r])inside(x+i,z+j);
  }
  for(const [,x,,z,w,h,d,,a] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const [,p,q] of beams)for(const [x,,z] of [p,q])inside(x,z);
  for(const {P,nv,U} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite)&&U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<nv;j++)inside(P[j*3],P[j*3+2]);
  }
  const near=D.items.filter(([x,z])=>x>=-8900&&x<=-7760&&z>2980&&z<3150)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!haiqingBlocked(t));
  const added=haiqingGardens(D.haiqing.sites,roads,D.items);
  for(const {x,z,k,s} of near.concat(added)){
    if(x< -890||x> -776||z<=298||z>=315)continue;
    const r=k===2?s:k===4?2.8:.31;
    assert.ok(gap(x,z)>r+2.026);
    if(k<2)assert.ok(clear(x,z)>.42);
  }
  for(const [i,{x,z,s}] of bikes.entries()){
    inside(x,z);
    for(const t of [-.98,-.62,0,.67,.98]){
      const X=x+t*Math.sin(s),Z=z+t*Math.cos(s);
      assert.ok(gap(X,Z)>2.29&&clear(X,Z)>.53);
      for(const {x:u,z:v,s:a} of bikes.slice(0,i))
        assert.ok(segmentDistance(X,Z,[u-.76*Math.sin(a),v-.76*Math.cos(a)],
          [u+.76*Math.sin(a),v+.76*Math.cos(a)])>.476);
    }
  }
});

for(const compact of [true,false])test('grass-block strips remain finite as the buffers grow and support parked tyres, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const key of ['pave','plain','road','lane','paint','kerb','laneIron','haiqingLawn'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,walk);
  try{
    W.makeRoads([],compact);
    const {P,U,nv}=W.buf('haiqingLawn',-795,305);
    assert.ok(nv>350&&nv<920);
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite)&&U.subarray(0,nv*2).every(Number.isFinite));
    let far=0;
    for(let j=0;j<nv;j++){
      const [x,y,z]=P.subarray(3*j,3*j+3);
      inside(x,z);
      const h=y-ground(x,z);
      assert.ok(h>.05&&h<.17);
      if(x< -880)far++;
    }
    assert.ok(far>=5);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const m=new Float32Array(bikes.length*16);
  bikes.forEach(({x,z,s},j)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,j*16));
  poseParkedCars({a:[],m:[]},[],scene,W.mats,ground,{a:bikes,m});
  const tread=[];
  for(const [i] of bikes.entries()){
    const matrix=new T.Matrix4().fromArray(m,i*16);
    for(const [y,d] of [[0,.662],[.027075,-.57]])tread.push(new T.Vector3(0,y,d).applyMatrix4(matrix));
  }
  const heights=parkingHeights(tread.map(p=>p.x),tread.map(p=>p.z),scene,W.mats,ground);
  for(const [i,p] of tread.entries()){
    assert.ok(heights[i]-ground(p.x,p.z)>.068,'bare ground at '+i);
    assert.ok(Math.abs(p.y-heights[i])<.002);
  }
});

test('lower dishes flank the high dish, with a two-step foot below each column',()=>{
  const rims=cylinders.filter(p=>p[4]===.579);
  const heights=rims.map(([,x,y,z])=>y-ground(x,z));
  assert.ok(heights[1]>heights[0]+.3&&heights[1]>heights[2]+.3);
  for(let i=1;i<rims.length;i++){
    const [,x,,z]=rims[i], [,a,,b]=rims[i-1];
    assert.ok(Math.hypot(x-a,z-b)>2*.579);
  }
  const shafts=cylinders.filter(p=>p[4]===.1&&p[0]==='plain');
  assert.equal(shafts.length,12);
  for(const [,x,y,z] of shafts){
    const feet=boxes.filter(b=>b[1]===x&&b[3]===z);
    assert.equal(feet.length,2);
    assert.equal(feet[0][4],feet[0][6]);
    assert.ok(feet[0][4]>feet[1][4]);
    assert.ok(Math.abs(feet[0][2]+feet[0][5]-feet[1][2])<1e-7);
    assert.ok(Math.abs(feet[1][2]+feet[1][5]-y)<1e-7);
  }
});
