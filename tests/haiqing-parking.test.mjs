import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {carLow} from '../models.js';
import {roadIndex,blocksTravelLane,segmentDistance,cruiseRoad} from '../navigation.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {entryLevels,gardenEntryLift} from '../haiqing-south-entry.js';
import {waveEnds,waveLift} from '../haiqing-wave-walk.js';
import map from '../data/map.json' with {type:'json'};
import {haiqingBlocked,fitHaiqing,approach} from '../haiqing-site.js';
import {haiqingParking,waveEntry,wavePlan} from '../haiqing-parking.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),roads=W.roads.slice(),{roadH,nearRoad}=roadIndex(roads);
const source={...data,haiqing:W.D.haiqing},graded=new Set(),d=haiqingParking(source,graded);
const bays=[...W.D.haiqingBays],lane=roads[469];
const district=W.pts(W.D.zones[3][3]);
const inside=(x,z)=>assert.ok(W.inside(ring,x,z)&&W.inside(district,x,z),[x,z].join());
const cars=d.items.filter((t,i)=>t[2]===4&&data.items[i]!==t);

test('469 only relocates existing 海晴居 vehicles and planting inside the estate',()=>{
  assert.deepEqual([...graded],bays);
  assert.equal(haiqingParking(d,graded),d);
  assert.equal(cars.length,18);
  assert.equal(bays.length,23);
  assert.equal(d.bays.length,data.bays.length+6);
  assert.equal(d.items.length,data.items.length);
  let shrubs=0,trees=0;
  for(const [i,t] of d.items.entries()){
    const old=data.items[i];
    if(t===old)continue;
    for(const [X,Z] of [old,t])inside(X/10,Z/10);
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
      assert.ok(Math.hypot(Math.max(0,Math.abs(p*s+q*c)-2.9),Math.max(0,Math.abs(p*c-q*s)-1.398))>radius,[X,Z,u,v,A].join());
    }
  }
  assert.equal(shrubs,36);
  assert.equal(trees,12);
  for(const changed of [{...source,roads:data.roads.with(469,data.roads[468])},
    {...source,items:data.items.filter(([x,z])=>x!==-7251||z!==2036)}]){
    const g=new Set();
    assert.equal(haiqingParking(changed,g),changed);
    assert.equal(g.size,0);
  }
});

test('the entire walk, both court approaches and the eight entry walks clear the slabs',()=>{
  const cuts=W.kerbCuts(bays),blocked=obstructedParking(W.D.items);
  const sites=d.haiqing.sites.filter(s=>s.lane.i===469);
  assert.equal(sites.length,8);
  for(const [X,Z,,A] of cars){
    const x=X/10,z=Z/10,a=A/100;
    const bay=bays.find(([u,v])=>u===X&&v===Z);
    assert.ok(bay&&W.D.bays.includes(bay)&&!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,a));
    assert.ok(Math.abs(Math.cos(a-bay[2]/100))>.999);
    const {r,x:u,z:v}=nearRoad(x,z,r=>r.c<8);
    assert.equal(r.i,x< -700?457:458);
    for(const dz of [-1.24,0,1.24])assert.ok(cuts(u+(x< -700?3.8:-3.8),v+dz,r,0));
    for(const [L,B,angle,gap] of [[2.6,1.2,a,.45],[2.9,1.398,bay[2]/100,0]]){
      const s=Math.sin(angle),c=Math.cos(angle);
      for(const l of [-L,L])for(const b of [-B,B]){
        const p=x+s*l+c*b,q=z+c*l-s*b;
        inside(p,q);
        assert.ok(W.roadGap(p,q)>gap,[p,q,gap,W.roadGap(p,q)].join());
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
  const joins=bays.map(([X,Z])=>({x:X/10+(X< -7000?-3:3),z:Z/10}));
  heights(joins).forEach((y,i)=>assert.ok(Math.abs(y-W.ground(joins[i].x,joins[i].z)-.115)<.024));
  // Include the herringbone as a contact surface for the wheel-line probe.
  const points=[];
  for(let d=4.1;d<lane.len-4.1;d+=.09){
    const [x,z,u,v]=W.at(lane,d);
    for(const t of [-.65,.65])points.push([x-v*t,z+u*t]);
  }
  const h=parkingHeights(points.map(p=>p[0]),points.map(p=>p[1]),scene,
    {...W.mats,westPaver:W.mats.yihuBond},W.ground);
  for(const [i,[x,z]] of points.entries())
    assert.ok(Math.abs(h[i]-W.ground(x,z)-.136)<.022,[x,z,h[i]-W.ground(x,z)].join());
});

test('the two entrances retain the survey line, original grades and clear riding tracks',()=>{
  assert.deepEqual(W.D.roads[469],data.roads[469]);
  assert.equal(wavePlan(W.D,approach),W.D);
  assert.equal(wavePlan(data,approach),data);
  assert.deepEqual(lane.p,W.pts(data.roads[469][5]));
  assert.deepEqual([lane.c,lane.w],[9,2.8]);
  assert.ok(!cruiseRoad(lane));
  const {L,len,...record}=lane;
  assert.deepEqual(map.roads[469],record);
  assert.equal(W.D.wavePaint.size,18);
  assert.equal([...W.D.wavePaint.values()].reduce((s,t)=>s+t.samplePaint,0),18);
  for(const t of W.D.wavePaint.keys())assert.ok(W.D.items.includes(t));
  for(const [x,z] of bays){
    for(const X of [-2.9,2.9])for(const Z of [-1.398,1.398])inside(x/10+X,z/10+Z);
  }
  for(const compact of [true,false]){
    const cells={},walls=[];
    waveEnds({...W,walls,buf:k=>cells[k]??=new W.Buf(),V:(...p)=>new T.Vector3(...p),
      box:(m,x,y,z,w,h,d)=>{inside(x-w/2,z-d/2);inside(x+w/2,z+d/2)},
      cyl:(m,x,y,z,r)=>{inside(x-r,z-r);inside(x+r,z+r)},
      beam:(m,a,b)=>{inside(a.x,a.z);inside(b.x,b.z)}},compact);
    assert.equal(walls.length,12);
    for(const {P,nv} of Object.values(cells))for(let j=0;j<nv*3;j+=3)inside(P[j],P[j+2]);
    for(let d=4;d<len-4;d+=.08){
      const [x,z,u,v]=W.at(lane,d);
      for(const t of [-.65,.65]){
        const a=x-v*t,b=z+u*t;
        inside(a,b);
        assert.ok(waveLift(a,b,lane));
        for(const [x,z,X,Z] of walls)assert.ok(segmentDistance(a,b,[x,z],[X,Z])>.62);
      }
    }
  }
});

test('the four low north porches and four south stairs meet the walk',()=>{
  const {ground}=W,sites=W.D.haiqing.sites,rises=[];
  for(const q of sites.filter(waveEntry)){
    const s=fitHaiqing(q,ground),{door,flights,stops}=entryLevels(s,ground);
    for(const p of s.p)inside(...p);
    rises.push(flights.reduce((k,t)=>k+t[4],0));
    for(const [a,b,y,h,n] of flights)if(n)assert.ok((y-h)/n<.171&&(b-a)/n>.295);
    for(const [u,,lip] of stops){
      let last;
      for(let i=0;i<=660;i++){
        const v=door+(lip-door)*i/660;
        const x=s.x+s.fx*v+s.fz*u,z=s.z+s.fz*v-s.fx*u;
        inside(x,z);
        const h=gardenEntryLift(x,z,sites,ground),y=h+ground(x,z);
        assert.ok(h>.128,[s.index,u,i,h].join());
        if(i)assert.ok(Math.abs(y-last)<.016);
        else assert.ok(Math.abs(y-s.base)<1e-5);
        if(i===660)assert.ok(waveLift(x,z,lane)&&Math.abs(h-.136)<.001);
        last=y;
      }
    }
  }
  assert.deepEqual(rises,[0,0,0,0,7,7,10,11]);
});
