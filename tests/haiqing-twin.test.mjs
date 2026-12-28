import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {twinPlan,twinLine,twinStairs} from '../haiqing-twin-plan.js';
import {twinGarden,twinLift} from '../haiqing-twin.js';
import {fitHaiqing,approach} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import {segmentDistance,rideable,cruiseRoad} from '../navigation.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,r=W.roads[472],sites=D.haiqing.sites;
const zones=[W.pts(data.estate[0]),W.pts(data.zones[3][3])];
function inside(x,z){
  assert.ok(zones.every(p=>W.inside(p,x,z)),[x,z].join());
}

test('the twin garden strips keep both map nodes and move the parking onto 457',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.equal(twinPlan(D,approach),D);
  assert.equal(twinPlan(data,approach),data);
  const changed={...D,twin:null};
  assert.equal(twinPlan(changed,approach),changed);
  assert.deepEqual(D.roads[472],data.roads[472]);
  assert.ok(rideable(r)&&!cruiseRoad(r));
  assert.deepEqual([r.c,r.w],[8,3]);
  assert.deepEqual([r.p[0],r.p.at(-1)],W.pts(data.roads[472][5]));
  assert.deepEqual(r.p,twinLine);
  const q=map.roads[472];
  assert.deepEqual([q.c,q.w,q.p],[r.c,r.w,r.p]);
  assert.ok(Math.abs(r.len-106.458)<.001);
  const {bays,paint,narrow}=D.twin;
  assert.deepEqual([bays.size,paint.size,narrow.size],[6,7,10]);
  assert.equal([...paint.values()].reduce((v,p)=>v+(p.samplePaint??0),0),14);
  const covered=D.items.find(t=>t[0]===-7965&&t[1]===2547&&t[2]===4);
  assert.deepEqual(paint.get(covered),{parkModel:0,silverCover:true});
  const inLane=([x,z])=>x<=-8008&&x>=-8753&&z>=2254&&z<=2370;
  assert.ok(!D.bays.some(inLane)&&!D.items.some(t=>t[2]===4&&inLane(t)));
  for(const b of bays){
    const [X,Z]=b,car=D.items.find(t=>t[0]===X&&t[1]===Z&&t[2]===4);
    assert.ok(car&&paint.has(car)&&D.bays.includes(b)&&narrow.has(b));
    assert.equal(car[3],157);
    for(const u of [-2.9,2.9])for(const v of [-1.398,1.398]){
      inside(X/10+u,Z/10+v);
      assert.equal(twinLift(X/10+u,Z/10+v),0);
    }
  }
  const cut=W.kerbCuts(D.bays);
  for(let z=230;z<=233;z+=.1)assert.ok(cut(-794.1,z,W.roads[457],0));
});

test('four stair flights have intermediate landings, supported sills and flush joins to the garden',()=>{
  const entries=sites.filter(twinStairs);
  assert.deepEqual(entries.map(s=>s.index),[37,38,39,40]);
  const steps=[];
  for(const d of entries){
    const s=fitHaiqing(d,ground),{flights,door}=entryLevels(s,ground);
    for(const p of s.p)inside(...p);
    assert.ok(Math.abs(s.reach-approach(s,data.roads).reach)<.006);
    const ns=flights.filter(t=>t[4]).map(t=>t[4]);
    steps.push(ns);
    assert.ok(flights[2][1]-flights[2][0]>=1);
    for(const [a,b,y,h,n] of flights)if(n){
      assert.ok((y-h)/n<.171&&(b-a)/n>.295);
    }
    for(const u of [-1.26,-.65,0,.65,1.26]){
      let last;
      const lip=s.reach+s.lane.slope*u+.039;
      for(let j=0;j<=600;j++){
        const v=door+(lip-door)*j/600;
        const x=s.x+s.fx*v+s.fz*u,z=s.z+s.fz*v-s.fx*u;
        const h=gardenEntryLift(x,z,sites,ground),y=h+ground(x,z);
        inside(x,z);
        assert.ok(h>.1);
        if(j)assert.ok(Math.abs(y-last)<.016);
        else assert.ok(Math.abs(y-s.base)<.0001);
        if(j===600)assert.ok(Math.abs(h-twinLift(x,z))<.005);
        last=y;
      }
    }
  }
  assert.deepEqual(steps,[[3,2],[4,4],[6,5],[6,5]]);
});

function garden(){
  const cells={},walls=[],canopyLamps=[];
  const env={...W,walls,canopyLamps,buf:k=>cells[k]??=new W.Buf(),
    V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>{inside(a.x,a.z);inside(b.x,b.z)},
    box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},
    cyl:(m,x,y,z)=>inside(x,z)};
  return {scooters:twinGarden(env),cells,walls,canopyLamps};
}

test('raised turnout supports six scooters and the post leaves both strips accessible',()=>{
  const {cells,walls,canopyLamps,scooters}=garden();
  assert.equal(scooters.length,6);
  assert.equal(canopyLamps.length,3);
  assert.equal(walls.length,9);
  for(const {nv,P} of Object.values(cells)){
    for(let i=0;i<3*nv;i+=3){
      inside(P[i],P[i+2]);
      assert.ok(Number.isFinite(P[i+1]));
    }
  }
  for(const {x,z,k} of scooters){
    inside(x,z);
    assert.equal(k,5);
    assert.equal(twinLift(x,z),.106);
  }
  for(let d=4.1;d<r.len-.08;d+=.04){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,0,.65]){
      const X=x-v*t,Z=z+u*t;
      inside(X,Z);
      assert.equal(twinLift(X,Z),.106,[d,t,X,Z].join());
      for(const [a,b,c,e] of walls)
        assert.ok(segmentDistance(X,Z,[a,b],[c,e])>.64);
      for(const p of scooters)assert.ok(Math.hypot(X-p.x,Z-p.z)>1.75);
    }
  }
});

for(const compact of [true,false])test('both wheel tracks and the scooter turnout have raised paving, compact='+compact,()=>{
  const scene=new T.Scene(),roads=W.roads.slice(),{scooters}=garden();
  for(const k of ['pave','plain','road','lane','paint','kerb','laneIron','haiqingLawn'])W.mats[k]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,r);
  try{
    W.makeRoads([],compact);
    const {nv,P,U}=W.buf('haiqingLawn',-798,231);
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
  for(let d=4.1;d<r.len-.075;d+=.16){
    const [x,z,u,v]=W.at(r,d);
    for(const t of [-.65,.65])tyres.push(new T.Vector3(x-v*t,0,z+u*t));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  for(const [i,p] of tyres.entries()){
    assert.ok(H[i]-ground(p.x,p.z)>.055, [i,p.x,p.z,H[i]-ground(p.x,p.z)].join());
    if(i<12)assert.ok(Math.abs(p.y-H[i])<.002);
  }
});
