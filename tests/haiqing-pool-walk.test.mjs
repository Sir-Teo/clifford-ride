import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {poolPlan,poolSteps} from '../haiqing-pool-plan.js';
import {poolMouths,poolLift} from '../haiqing-pool-walk.js';
import {haiqingBlocked,fitHaiqing,approach} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {obstructedParking} from '../parking-clearance.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {carLow} from '../models.js';
import {segmentDistance,roadIndex,rideable,cruiseRoad,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),walk=roads[468];
const zones=[W.pts(D.estate[0]),W.pts(D.zones[3][3])];
const inside=(x,z)=>assert.ok(zones.every(p=>W.inside(p,x,z)),[x,z].join());
const {bays,paint,empty}=D.poolWalk;
const row=[...paint.keys()];

test('468 keeps its junctions, source survey and crossing to the rear garden',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.equal(poolPlan(data,approach),data);
  assert.equal(poolPlan(D,approach),D);
  const partial={...D,poolWalk:null};
  assert.equal(poolPlan(partial,approach),partial);
  assert.deepEqual(D.roads[468],data.roads[468]);
  assert.deepEqual(walk.p,W.pts(data.roads[468][5]));
  const {L,len,...record}=walk;
  assert.deepEqual(record,map.roads[468]);
  assert.deepEqual([walk.c,walk.w],[9,2.8]);
  assert.ok(!rideable(walk)&&!cruiseRoad(walk));
  assert.ok(poolLift(-717.5,237.6));
  const cut=W.kerbCuts(D.bays);
  for(const t of [-1.39,0,1.39]){
    assert.ok(cut(-786.2,236.6+t,roads[457],0));
    assert.ok(cut(-626.7,236.1+t,roads[458],0));
  }
});

test('all fourteen occupied and two open stalls are clear of trunks and through traffic',()=>{
  assert.deepEqual([bays.size,paint.size,empty.length],[16,14,2]);
  const blocked=obstructedParking(D.items),{roadH}=roadIndex(roads);
  const old=([x,z])=>x>=-7810&&x<=-6340&&z>=2310&&z<=2350;
  assert.ok(!D.bays.some(old)&&!D.items.some(t=>t[2]===4&&old(t)));
  assert.equal([...paint.values()].filter(t=>t.silverCover).length,5);
  assert.equal([...paint.values()].reduce((n,t)=>n+t.samplePaint,0),14);
  for(const b of bays){
    assert.ok(D.bays.includes(b));
    const [X,Z]=b,t=row.find(([a,c])=>X===a&&Z===c),x=X/10,z=Z/10;
    assert.equal(!t,empty.includes(b));
    if(t){
      assert.ok(D.items.includes(t)&&!blocked(X,Z));
      assert.ok(!blocksTravelLane(x,z,roadH,t[3]/100));
      assert.ok(!haiqingBlocked({k:4,x,z}));
    }
    for(const u of [-2.9,2.9])for(const v of [-1.398,1.398]){
      inside(x+u,z+v);
      assert.ok(!poolLift(x+u,z+v));
    }
    for(const q of bays)if(q!==b&&Math.abs(q[0]-X)<58)assert.ok(Math.abs(q[1]-Z)>=28);
  }
});

test('five split flights reach the south edge opposite the two-step pool entry',()=>{
  const sites=D.haiqing.sites;
  assert.deepEqual(sites.filter(poolSteps).map(s=>s.index),[41,42,43,44,45]);
  const rises=[];
  for(const q of sites.filter(s=>s.lane.i===468)){
    const s=fitHaiqing(q,ground),{door,flights,stops}=entryLevels(s,ground);
    for(const p of s.p)inside(...p);
    rises.push(flights.reduce((k,t)=>k+t[4],0));
    for(const [a,b,y,h,n] of flights)if(n)assert.ok((y-h)/n<.171&&(b-a)/n>.295);
    for(const [u,,lip] of stops){
      let last;
      for(let i=0;i<=640;i++){
        const v=door+(lip-door)*i/640;
        const x=s.x+s.fx*v+s.fz*u,z=s.z+s.fz*v-s.fx*u;
        inside(x,z);
        const h=gardenEntryLift(x,z,sites,ground),y=h+ground(x,z);
        assert.ok(h>.128,[s.index,u,i,h].join());
        if(i)assert.ok(Math.abs(y-last)<.016);
        else assert.ok(Math.abs(y-s.base)<1e-5);
        if(i===640)assert.ok(poolLift(x,z)&&Math.abs(h-.136)<.016);
        last=y;
      }
    }
  }
  assert.deepEqual(rises,[2,10,9,10,12,12]);
});

test('both openings, the plates and all posts stay inside and clear of riders',()=>{
  const cells={},walls=[];
  poolMouths({...W,walls,buf:k=>cells[k]??=new W.Buf(),
    box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},
    cyl:(m,x,y,z,r)=>{inside(x-r,z-r);inside(x+r,z+r)}});
  assert.equal(walls.length,5);
  for(const {P,nv} of Object.values(cells))for(let j=0;j<nv*3;j+=3)inside(P[j],P[j+2]);
  for(let d=3.82;d<walk.len-3.82;d+=.05){
    const [x,z]=W.at(walk,d);
    for(const u of [-.65,0,.65]){
      inside(x,z+u);
      assert.ok(poolLift(x,z+u));
      for(const [a,b,c,e] of walls)assert.ok(segmentDistance(x,z+u,[a,b],[c,e])>.61);
    }
  }
});

for(const compact of [true,false])test('all occupied stalls and wheel lines have paving, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const k of ['pave','plain','road','lane','paint','kerb','laneIron','haiqingLawn'])W.mats[k]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[457],roads[458],walk);
  try{W.makeRoads([...bays],compact);W.flush(scene)}
  finally{W.roads.splice(0,W.roads.length,...roads)}
  const a=row.map(([x,z,,s])=>({x:x/10,z:z/10,s:s/100})),m=new Float32Array(a.length*16);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,W.mats,ground);
  const tyres=[];
  for(const i of a.keys()){
    const matrix=new T.Matrix4().fromArray(m,i*16);
    for(const x of [-.82,.82])for(const z of [-1.35,1.35])tyres.push(new T.Vector3(x,0,z).applyMatrix4(matrix));
  }
  for(let d=4;d<walk.len-4;d+=.13){
    const [x,z]=W.at(walk,d);
    for(const t of [-.65,.65])tyres.push(new T.Vector3(x,0,z+t));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  for(const [i,p] of tyres.entries()){
    if(i<4*a.length)assert.ok(Math.abs(p.y-H[i])<.004);
    else assert.ok(Math.abs(H[i]-ground(p.x,p.z)-.136)<.022,[p.x,p.z,H[i]-ground(p.x,p.z)].join());
  }
});
