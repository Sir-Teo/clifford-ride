import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {seg} from '../navigation.js';
import {parkingHeights} from '../parking-pose.js';
import {zebraCrossings,warningStrip} from '../tactile.js';
import {northZebra,turnParking,stripedPosts,turnLift,parallelLift,turnPaving,turnStations,turnFurniture} from '../fuyi-turn.js';
import {westZebra} from '../qingyi-west.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,r=roads[224],east=roads[6],cut=W.kerbCuts(D.bays);
const curve=W.pts(data.estate[0]);
const distance=(x,z)=>Math.min(...curve.map((p,i)=>seg(x,z,p,curve[(i+1)%curve.length])[0]));
const passage=(r,d,t)=>{
  const [x,z,dx,dz]=W.at(r,d);
  return [x-dz*t,z+dx*t];
};

test('both approaches remain inside the estate and the new crossing requires the surveyed junction',()=>{
  const marks=zebraCrossings(roads);
  assert.ok(marks.get(r).includes(northZebra));
  assert.ok(!zebraCrossings(roads.with(6,{...east,p:east.p.with(3,[-474,91])})).get(r).includes(northZebra));
  for(const [x,z] of [[-493,63],[-452,63],[-493,102],[-452,102],[-480,30],[-466,30]]){
    assert.ok(W.inside(curve,x,z)&&distance(x,z)>370);
  }
  for(const [arm,d] of [[east,westZebra],[r,northZebra]]){
    for(const side of [-1,1])assert.ok(warningStrip(arm,d,side,cut,()=>false));
    const [cx,cz,tx,tz]=W.at(arm,d);
    for(const [x,z] of stripedPosts){
      const u=(x-cx)*tx+(z-cz)*tz,v=(z-cz)*tx-(x-cx)*tz;
      assert.ok(Math.abs(u)>1.75||Math.abs(v)>arm.w*.5+.18);
    }
  }
  assert.deepEqual(stripedPosts.map(p=>p[2]!==0),[false,true,false]);
});

test('both ends of the new brick arc meet the retained paving and lip within 2 cm',()=>{
  const mats={};
  turnPaving({...W,buf:k=>mats[k]??=new W.Buf()});
  for(const [road,d,side] of [[r,758.775,1],[east,244.162,-1]]){
    const n=Math.round(road.len/1.5),step=road.len/n;
    const stations=turnStations(road,[0,road.len]);
    for(const at of [stations[1],Math.round(d/step)*step]){
      for(const [name,t] of [['kerb',-.01],['kerb',.17],['pave',.17],['pave',1.2],['pave',2.1]]){
        const [x,z]=passage(road,at,side*(road.w/2+t));
        const y=W.ground(x,z)+(name==='pave'?.26:.27),b=mats[name];
        let near=Infinity;
        for(let i=0;i<3*b.nv;i+=3)
          near=Math.min(near,Math.hypot(x-b.P[i],y-b.P[i+1],z-b.P[i+2]));
        assert.ok(near<.02,[road.i,at,t,near].join());
      }
    }
  }
  for(let j=1;j<18;j++){
    const a=j*Math.PI/36;
    assert.equal(turnLift(-468.729-2.51*Math.cos(a),80.814+3.35*Math.sin(a)),.26);
  }
});

test('the narrow east row leaves the tested turn clear, with all three car positions accounted for',()=>{
  assert.equal(turnParking(D),D);
  assert.equal(D.qiWest.parallel.length,3);
  const trees=D.items.filter(t=>t[2]<3&&t[0]>-4740&&t[0]< -4660&&t[1]>=330&&t[1]<=627);
  assert.ok(trees.length>6);
  for(const [X,Z] of D.qiWest.parallel){
    const x=X/10,z=Z/10;
    assert.ok(difference(x,z)>4.96);
    for(const [u,v] of trees)assert.ok(Math.abs(u/10-x)>2.1||Math.abs(v/10-z)>3.5);
    assert.ok(data.items.some(([a,b,k])=>a===X-13&&b===Z&&k===4));
    assert.equal(parallelLift(x,z),.148);
  }
  function difference(x,z){return seg(x,z,r.p[4],r.p[5])[0]}
});

for(const compact of [true,false])test('the wheels touch both the lane and fitted recess, compact='+compact,()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z] of D.qiWest.parallel)for(const u of [-.94,.94])for(const v of [-1.63,1.63]){
    X.push(x/10+u);Z.push(z/10+v);
  }
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const lift=parallelLift(X[i],Z[i]);
    assert.equal(lift,i%4<2?0:.148);
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-(lift||.15))<.021);
  }
});

test('three portable posts keep four coloured bands, a cross on the foot and the surveyed lean',()=>{
  const boxes=[],beams=[],solids=[];
  turnFurniture({ground:()=>0,V:(...p)=>new T.Vector3(...p),buf:()=>({quad(){}}),
    box:(...a)=>boxes.push(a),beam:(...a)=>beams.push(a),solid:(...p)=>solids.push(p),cyl(){}});
  const ink='#262829',gold='#e6b83e';
  for(const [j,[x,z,lean]] of stripedPosts.entries()){
    assert.deepEqual(solids[j],[x,z,.286,.286]);
    const [foot,a,b]=boxes.slice(j*3,j*3+3);
    assert.equal(foot[7],ink);
    assert.ok(a[7]===gold&&a[6]>foot[6]&&a[4]<foot[4]);
    assert.ok(b[7]===gold&&b[4]>foot[4]&&b[6]<foot[6]);
    const bands=beams.slice(j*4,j*4+4);
    assert.deepEqual(bands.map(row=>row[5]),[gold,ink,gold,ink]);
    for(let i=1;i<4;i++)assert.ok(bands[i-1][2].equals(bands[i][1]));
    const delta=bands.at(-1)[2].clone().sub(bands[0][1]);
    assert.ok(delta.distanceTo(new T.Vector3(.725*lean,.725,-.725*lean*.72))<1e-8);
  }
  // Two lamp boxes and an arm follow the three seven-piece bollards.
  assert.equal(boxes.length+beams.length,24);
});
