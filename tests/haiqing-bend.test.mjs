import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {bendPlan,bendLine,bendEntry} from '../haiqing-bend-plan.js';
import {haiqingBendGarden,haiqingBendLift} from '../haiqing-bend.js';
import {fitHaiqing,approach} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {segmentDistance,rideable,cruiseRoad} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,r=W.roads[470],sites=D.haiqing.sites;
const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
function inside(x,z){
  assert.ok(zones.every(p=>W.inside(p,x,z)),[x,z].join());
}

test('the northern walk keeps its ends and puts parking on both arms of the fork',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.equal(bendPlan(D,approach),D);
  assert.equal(bendPlan(data,approach),data);
  const changed={...D,bendCourt:null};
  assert.equal(bendPlan(changed,approach),changed);
  assert.deepEqual(D.roads[470],data.roads[470]);
  assert.ok(rideable(r)&&!cruiseRoad(r));
  assert.deepEqual([r.c,r.w],[8,3]);
  assert.deepEqual([r.p[0],r.p.at(-1)],[[-908,142.1],[-787.7,151.3]]);
  assert.deepEqual(r.p,bendLine);
  const q=map.roads[470];
  assert.deepEqual([q.c,q.w,q.p],[r.c,r.w,r.p]);
  assert.ok(Math.abs(r.len-122.621)<.001);
  const {bays,paint,narrow}=D.bendCourt;
  assert.deepEqual([bays.size,paint.size,narrow.size],[9,9,13]);
  assert.equal([...paint.values()].reduce((v,p)=>v+(p.samplePaint??0),0),15);
  const inLane=([x,z])=>x<=-8063&&x>=-8870&&z>=1366&&z<=1484;
  assert.ok(!D.bays.some(inLane)&&!D.items.some(t=>t[2]===4&&inLane(t)));
  for(const b of bays){
    const [X,Z]=b,car=D.items.find(t=>t[0]===X&&t[1]===Z&&t[2]===4);
    assert.ok(car&&paint.has(car)&&D.bays.includes(b)&&narrow.has(b));
    assert.ok(car[3]===471||car[3]===157);
    for(const u of [-2.9,2.9])for(const v of [-1.398,1.398]){
      inside(X/10+u,Z/10+v);
      assert.ok(!W.inside(sites[5].p,X/10+u,Z/10+v));
    }
  }
  const cut=W.kerbCuts(D.bays);
  for(let x=-792.38;x<=-789.83;x+=.1)assert.ok(cut(x,149.2,W.roads[457],0));
  // The hillside fitter needs the original survey signature even
  // though only the revised curve appears on the map.
  assert.deepEqual(D.roads[470][5],[-9080,1421,-7995,1428,-7877,1513]);
});

test('all ten entrances have supported sills and meet the paving, including the angled corner',()=>{
  const entries=sites.filter(bendEntry);
  assert.deepEqual(entries.map(s=>s.index),[0,1,2,3,4,5,13,14,15,16]);
  const steps=[];
  for(const d of entries){
    const s=fitHaiqing(d,ground),{flights,door}=entryLevels(s,ground);
    for(const p of s.p)inside(...p);
    assert.ok(Math.abs(s.reach-approach(s,data.roads).reach)<4);
    const ns=flights.filter(t=>t[4]).map(t=>t[4]);
    steps.push(ns);
    assert.ok(flights[2][1]-flights[2][0]>=1);
    for(const [a,b,y,h,n] of flights)if(n){
      assert.ok((y-h)/n<.171&&(b-a)/n>.295);
    }
    for(const u of [-1.26,-.65,0,.65,1.26]){
      let last;
      const lip=s.reach+s.lane.slope*u+.039;
      for(let j=0;j<=840;j++){
        const v=door+(lip-door)*j/840;
        const x=s.x+s.fx*v+s.fz*u,z=s.z+s.fz*v-s.fx*u;
        const h=gardenEntryLift(x,z,sites,ground),y=h+ground(x,z);
        inside(x,z);
        assert.ok(h>.1,[s.index,u,j,x,z,h].join());
        if(j)assert.ok(Math.abs(y-last)<.016);
        else assert.ok(Math.abs(y-s.base)<.0001);
        if(j===840)assert.ok(Math.abs(h-haiqingBendLift(x,z))<.005);
        last=y;
      }
    }
  }
  assert.deepEqual(steps,[[1],[1,1],[1,1],[1,1],[2,1],[1,3],[7,7],[8,8],[9,9],[6,6]]);
});

function garden(){
  const cells={},walls=[],canopyLamps=[];
  const env={...W,walls,canopyLamps,buf:k=>cells[k]??=new W.Buf(),
    V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>{inside(a.x,a.z);inside(b.x,b.z)},
    box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},
    cyl:(m,x,y,z)=>inside(x,z)};
  const plants=haiqingBendGarden(env);
  for(const {x,z,k} of plants){
    inside(x,z);
    if(k===0)assert.ok(W.roadGap(x,z)>.8,[x,z].join());
  }
  return {scooters:plants.filter(t=>t.k===5),cells,walls,canopyLamps};
}

test('raised turnout supports seven scooters and the post leaves both strips accessible',()=>{
  const {cells,walls,canopyLamps,scooters}=garden();
  assert.equal(scooters.length,7);
  assert.equal(canopyLamps.length,1);
  assert.equal(walls.length,8);
  for(const {nv,P} of Object.values(cells)){
    for(let i=0;i<3*nv;i+=3){
      inside(P[i],P[i+2]);
      assert.ok(Number.isFinite(P[i+1]));
    }
  }
  for(const {x,z,k} of scooters){
    inside(x,z);
    assert.equal(k,5);
    assert.equal(haiqingBendLift(x,z),.094);
  }
  for(let d=.08;d<r.len-4.8;d+=.04){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,0,.65]){
      const X=x-v*t,Z=z+u*t;
      inside(X,Z);
      assert.equal(haiqingBendLift(X,Z),.106,[d,t,X,Z].join());
      for(const [a,b,c,e] of walls)
        assert.ok(segmentDistance(X,Z,[a,b],[c,e])>.64);
      for(const p of scooters)assert.ok(Math.hypot(X-p.x,Z-p.z)>1.75);
    }
  }
});

for(const compact of [true,false])test('both wheel tracks and the scooter turnout have raised paving, compact='+compact,()=>{
  const scene=new T.Scene(),roads=W.roads.slice(),{scooters}=garden();
  for(const k of ['pave','plain','road','lane','paint','kerb','laneIron','dquFoliage','haiqingLawn'])W.mats[k]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,r);
  try{
    W.makeRoads([],compact);
    haiqingBendGarden({...W,walls:[],box(){},cyl(){},beam(){},V:(...p)=>new T.Vector3(...p)});
    const {nv,P,U}=W.buf('haiqingLawn',-844,143);
    assert.ok(nv>350&&U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<3*nv;j+=3){
      inside(P[j],P[j+2]);
      const h=P[j+1]-ground(P[j],P[j+2]);
      assert.ok(h>.05&&h<.17,h);
    }
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const m=new Float32Array(scooters.length*16);
  scooters.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  poseParkedCars({a:[],m:[]},[],scene,W.mats,ground,{a:scooters,m});
  const tyres=[];
  for(const i of scooters.keys()){
    const pose=new T.Matrix4().fromArray(m,16*i);
    for(const [y,d] of [[0,.662],[.027075,-.57]])tyres.push(new T.Vector3(0,y,d).applyMatrix4(pose));
  }
  for(let d=.08;d<r.len-4.8;d+=.16){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,.65])tyres.push(new T.Vector3(x-v*t,0,z+u*t));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  for(const [i,p] of tyres.entries()){
    assert.ok(H[i]-ground(p.x,p.z)>.055, [i,p.x,p.z,H[i]-ground(p.x,p.z)].join());
    if(i<2*scooters.length)assert.ok(Math.abs(p.y-H[i])<.002);
  }
});
