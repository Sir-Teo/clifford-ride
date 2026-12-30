import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {palmEntry,palmPlan} from '../haiqing-palm-plan.js';
import {palmMouth,palmLift} from '../haiqing-palm.js';
import {circlePlan} from '../haiqing-circle-plan.js';
import {gardenPlants} from '../haiqing-north.js';
import {gardenCar} from '../garden-cars.js';
import {approach,fitHaiqing,haiqingBlocked} from '../haiqing-site.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {segmentDistance,rideable,cruiseRoad,roadIndex,blocksTravelLane} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,ground}=W,roads=W.roads.slice(),path=roads[466],{roadH}=roadIndex(roads);
const zone=W.pts(D.zones[3][3]),estate=W.pts(D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(zone,x,z)&&W.inside(estate,x,z),[x,z].join());
const gap=(x,z,r=path)=>Math.min(...r.p.slice(1).map((p,j)=>segmentDistance(x,z,r.p[j],p)));
const cells={},boxes=[],cylinders=[];
const env={...W,walls:[],box:(...p)=>boxes.push(p),
  cyl:(...p)=>cylinders.push(p),buf:m=>cells[m]??=new W.Buf()};
const plants=palmMouth(env),bikes=plants.filter(t=>t.k===5);
const clear=(x,z)=>Math.min(...env.walls.map(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))));
const {paint,bays}=D.palmWalk;
const cars=[...paint].map(([row,t])=>({x:row[0]/10,z:row[1]/10,s:row[3]/100,...t}));
const blocked=obstructedParking(D.items);
const near=D.items.filter(([x,z])=>x>=-6500&&x<=-5100&&z>=1370&&z<=1600)
  .map(([X,Z,k,S])=>({x:X/10,z:Z/10,k,s:S/100})).filter(t=>!haiqingBlocked(t)&&!(t.k===4&&blocked(t.x*10,t.z*10)));


test('466 retains the three survey nodes and both directions through the stainless posts',()=>{
  assert.equal(D.zones[3][0],'海晴居');
  assert.ok(rideable(path)&&!cruiseRoad(path));
  assert.deepEqual(path.p,W.pts(data.roads[466][5]));
  const {L,len,...record}=path;
  assert.deepEqual(record,map.roads[466]);
  assert.equal(path.w,3);
  assert.ok(len>121&&len<122);
  for(let d=0;d<len;d+=.082){
    const [X,Z,tx,tz]=W.at(path,d);
    for(const u of [-2.026,-.65,0,.65,2.49]){
      const x=X-tz*u,z=Z+tx*u;
      inside(x,z);
      if(Math.abs(u)>.65)continue;
      assert.ok(clear(x,z)>.82);
      for(const t of near.concat(bikes)){
        if(Math.abs(t.z-z)>4)continue;
        const a=x-t.x,b=z-t.z;
        if(t.k===4)assert.ok(Math.abs(a*Math.cos(t.s)-b*Math.sin(t.s))>1.39||
          Math.abs(a*Math.sin(t.s)+b*Math.cos(t.s))>2.97);
        else assert.ok(Math.hypot(a,b)>(t.k===2?t.s+.27:t.k===5?1.42:.49),[x,z,t.x,t.z,t.s]);
      }
    }
  }
});

test('all eight entries retain a continuous route from the gate to the apartment',()=>{
  const sites=D.haiqing.sites;
  assert.deepEqual(sites.filter(palmEntry).map(s=>s.index),[21,22,23]);
  for(const site of sites.filter(s=>s.lane.i===466)){
    const s=fitHaiqing(site,ground);
    const {door,flights,stops,floor}=entryLevels(s,ground);
    const pt=(u,v)=>[s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v];
    if(s.row==='B'){
      assert.equal(flights.length,3);
      for(const [a,b,h,H,n] of flights){
        assert.ok(a<b&&h>=H);
        if(n)assert.ok((h-H)/n<=.164);
        else assert.equal(h,H);
      }
    }
    for(const [u,y,v] of stops){
      const [x,z]=pt(u,v);
      inside(x,z);
      assert.ok(Math.abs(W.roadGap(x,z))<.12);
      assert.ok(Math.abs(gardenEntryLift(x,z,sites,ground)-(y-floor(u,v)))<1e-5);
    }
    for(const u of [-1.24,-.65,0,.65,1.24]){
      let last;
      for(let v=door+.56;v<s.reach+u*s.lane.slope-.12;v+=.044){
        const [x,z]=pt(u,v);
        inside(x,z);
        const h=gardenEntryLift(x,z,sites,ground);
        assert.ok(h>.128);
        if(last!==undefined)assert.ok(Math.abs(last-h-ground(x,z))<.03);
        last=h+ground(x,z);
      }
    }
    for(const t of near.concat(bikes)){
      if(Math.abs(t.x-s.x)>5)continue;
      const d=segmentDistance(t.x,t.z,pt(0,door),pt(0,s.reach));
      assert.ok(d>1.27+(t.k===2?t.s:t.k===4?2.93:t.k===5?1.11:.42),[s.index,t.x,t.z]);
    }
  }
});

test('both sides of the bend keep the six visible cars, old inactive records and clear approaches',()=>{
  const seed=circlePlan({...data,items:gardenPlants(data.items),haiqingWalk:true,haiqing:D.haiqing,bridgeWalk:true},new Set());
  const graded=new Set(),trial=palmPlan(seed,approach,graded);
  assert.equal(palmPlan(D,approach,new Set()),D);
  const changed={...seed,roads:seed.roads.with(466,seed.roads[460])};
  assert.equal(palmPlan(changed,approach,new Set()),changed);
  assert.equal(trial.items.length,seed.items.length);
  assert.equal(trial.bays.length,seed.bays.length);
  assert.deepEqual(graded,bays);
  for(const [i,t] of trial.items.entries()){
    const old=seed.items[i];
    if(old===t)continue;
    for(const [x,z] of [old,t])inside(x/10,z/10);
    assert.ok(!haiqingBlocked({x:t[0]/10,z:t[1]/10,k:t[2],s:t[3]/100}));
  }
  const hidden=D.items.filter(([x,z,k])=>x>=-6280&&x<=-5100&&z>=1395&&z<=1420&&k===4);
  assert.equal(hidden.length,8);
  for(const [x,z,k,s] of hidden){
    assert.ok(D.bays.some(([X,Z])=>X===x&&Z===z));
    assert.ok(haiqingBlocked({x:x/10,z:z/10,k,s:s/100})||blocked(x,z));
  }
  assert.equal(cars.length,7);
  assert.equal(bays.size,6);
  assert.equal(D.palmWalk.parallel.size,3);
  assert.ok(cars.some(t=>t.silverCover==='lime'));
  for(const slot of bays){
    const [X,Z,A]=slot,x=X/10,z=Z/10,w=D.palmWalk.parallel.has(slot)?1.18:1.398;
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,A/100));
    assert.equal(cars.filter(t=>t.x===x&&t.z===z).length,1);
    const c=Math.cos(A/100),s=Math.sin(A/100);
    for(const u of [-2.9,2.9])for(const v of [-w,w]){
      const a=x+u*s+v*c,b=z+u*c-v*s;
      inside(a,b);
      assert.ok(W.roadGap(a,b)>.046&&clear(a,b)>.24,[x,z,a,b,W.roadGap(a,b),clear(a,b)]);
    }
    for(const t of near.concat(bikes)){
      if(t.x===x&&t.z===z)continue;
      const a=t.x-x,b=t.z-z;
      const d=Math.hypot(Math.max(0,Math.abs(a*s+b*c)-2.9),Math.max(0,Math.abs(a*c-b*s)-w));
      const radius=t.k===4?1.26:t.k===5?1.09:t.k===2?t.s:t.k===3?.19:.37;
      assert.ok(d>radius+.015,[x,z,t.x,t.z,d,radius]);
    }
  }
});

test('mouth, barrier and scooter shelter remain inside both polygons',()=>{
  assert.equal(env.walls.length,5);
  const [x,z]=[-628.4,143.36];
  assert.equal(clear(x,z),0);
  assert.ok(cylinders.some(c=>c[1]===x&&c[3]===z&&c[6]==='#ad352b'));
  assert.equal(cells.metal.nv,2*7*4);
  for(const t of near)assert.ok(Math.hypot(t.x-x,t.z-z)>(t.k===4?3.2:t.k===2?t.s+.3:.55));
  assert.equal(cylinders.filter(c=>c[4]===.045).length,2);
  for(const [x,z,X,Z] of env.walls)for(const [u,v] of [[x,z],[X,Z]]){
    inside(u,v);
    assert.ok(gap(u,v)>1.51,[u,v,gap(u,v)]);
    assert.ok(gap(u,v,roads[458])>roads[458].w/2+.84);
  }
  for(const [,x,,z,r,h] of cylinders){
    assert.ok(r>0&&h>0);
    for(const i of [-r,r])for(const j of [-r,r])inside(x+i,z+j);
  }
  for(const [,x,,z,w,h,d,,a=0] of boxes){
    assert.ok(w>0&&h>0&&d>0);
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      inside(x+i*w*Math.cos(a)+j*d*Math.sin(a),z+j*d*Math.cos(a)-i*w*Math.sin(a));
  }
  for(const {P,nv,U} of Object.values(cells)){
    assert.ok(P.subarray(0,nv*3).every(Number.isFinite)&&U.subarray(0,nv*2).every(Number.isFinite));
    for(let j=0;j<nv;j++)inside(P[j*3],P[j*3+2]);
  }
  for(const t of near.filter(t=>t.k===1)){
    for(const u of [-1,1])for(const v of [-1,1])inside(t.x+u*3.11*t.s,t.z+v*3.11*t.s);
  }
  assert.equal(bikes.length,6);
  for(const {x,z} of bikes)assert.equal(palmLift(x,z),.106);
  for(const [i,{x,z,s}] of bikes.entries()){
    for(const t of [-.98,-.62,0,.67,.98]){
      const X=x+t*Math.sin(s),Z=z+t*Math.cos(s);
      inside(X,Z);
      assert.ok(gap(X,Z)>2.06&&clear(X,Z)>.53);
      for(const {x:u,z:v,s:a} of bikes.slice(0,i))
        assert.ok(segmentDistance(X,Z,[u-.76*Math.sin(a),v-.76*Math.cos(a)],
          [u+.76*Math.sin(a),v+.76*Math.cos(a)])>.49);
    }
  }
});

test('soft top, glazed screens, lamp inserts and all four wheels share the local contact plane',()=>{
  const body=gardenCar('roadster');
  const skin=new Map(body.children.map(t=>[t.material.name,t.geometry.attributes.position]));
  for(const m of ['glass','amber','plate','rubber','paint'])assert.ok(skin.has(m));
  const contacts=new Set();
  let vertices=0;
  for(const [key,p] of skin){
    vertices+=p.count;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      assert.ok(Math.abs(x)<1.07&&Math.abs(z)<2.13&&y>=-.00001&&y<1.31);
      if(Math.abs(y)>.00001)continue;
      assert.equal(key,'rubber');
      assert.ok(Math.abs(Math.abs(z)-1.24)<1e-5);
      contacts.add(Math.sign(x)+','+Math.sign(z));
    }
  }
  assert.equal(contacts.size,4);
  assert.ok(vertices<26000);
});

for(const compact of [true,false])test('all seven vehicles and the scooter row rest on their pads, compact='+compact,()=>{
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain','haiqingLawn'])W.mats[key]=new T.MeshBasicMaterial();
  W.roads.splice(0,W.roads.length,roads[458],path);
  try{
    W.makeRoads([...bays,...D.eastGardenBays],compact);
    const {P,nv,U}=W.buf('haiqingLawn',-614,144);
    assert.ok(P.subarray(0,3*nv).every(Number.isFinite)&&U.subarray(0,2*nv).every(Number.isFinite));
    assert.ok(nv>310&&nv<390);
    for(let i=0;i<nv;i++)inside(P[i*3],P[i*3+2]);
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  const instances=a=>{
    const m=new Float32Array(16*a.length);
    a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
    return {a,m};
  };
  const bodies=instances(cars),row=instances(bikes);
  poseParkedCars(bodies,Array(8).fill([carLow().g]),scene,W.mats,ground,row);
  const tyres=[];
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(bodies.m,16*i);
    const {half=.82,front=1.35,rear=-1.35}=cars[i].axles??{};
    for(const x of [-half,half])for(const z of [rear,front])tyres.push(new T.Vector3(x,0,z).applyMatrix4(mat));
  }
  for(let i=0;i<bikes.length;i++){
    const mat=new T.Matrix4().fromArray(row.m,16*i);
    for(const [y,d] of [[0,.662],[.027075,-.57]])tyres.push(new T.Vector3(0,y,d).applyMatrix4(mat));
  }
  const H=parkingHeights(tyres.map(p=>p.x),tyres.map(p=>p.z),scene,W.mats,ground);
  tyres.forEach((p,i)=>{
    assert.ok(H[i]-ground(p.x,p.z)>.068);
    assert.ok(Math.abs(p.y-H[i])<.004);
  });
});
