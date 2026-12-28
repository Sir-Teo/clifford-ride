import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {courtPlan,courtLift,courtTower} from '../fuyi-court.js';
import {courtFurniture} from '../fuyi-mast.js';
import {courtRoads,courtStripes} from '../fuyi-crossings.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {roadIndex,seg,blocksTravelLane,parkedAvoidance,spatialHash} from '../navigation.js';
import {laneTarget} from '../junction-path.js';
import {zebraCrossings} from '../tactile.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const {D,roads}=W,{cars,line}=D.fuyiCourt;
const {roadH}=roadIndex(roads),estate=W.pts(data.estate[0]);
const marks=zebraCrossings(roads),cross=[];
for(const [r,ds] of marks)for(const d of ds)cross.push([...W.at(r,d).slice(0,2),r.w/2]);
const inside=(x,z)=>assert.ok(x>=-545&&x<=-433&&z>=95&&z<=338&&W.inside(estate,x,z),[x,z].join());

test('the mast, entrance, approach, plants and full parking footprint stay inside the estate',()=>{
  for(const x of [-545,-433])for(const z of [95,338]){
    inside(x,z);
    for(const [i,p] of estate.entries())assert.ok(seg(x,z,p,estate[(i+1)%estate.length])[0]>381);
  }
  assert.equal(courtPlan(D),D);
  assert.equal(courtPlan(data),data);
  assert.ok(courtRoads(roads));
  const previous=new Set(cars);
  for(const t of D.items){
    if(t[0]/10< -514||t[0]/10> -460||t[1]/10<97||t[1]/10>207)continue;
    const [x,z,k]=t;
    for(const a of [-1,1])inside(x/10+a*3,z/10+a*(k<=2?2:1));
    previous.delete(t);
    if(k<3){
      assert.ok(!courtLift(x/10,z/10));
      assert.ok(seg(x/10,z/10,...roads[461].p.slice(0,2))[0]>3.8);
    }
  }
  assert.equal(previous.size,0);
  assert.ok(!D.items.some(([x,z,k])=>k===4&&x===-5080&&z===1199));
  const walls=[],signs=[],batch=new W.Buf();
  courtFurniture({...W,walls,buf:()=>batch,box:(k,x,y,z,w,h,d)=>{
    for(const i of [-1,1])for(const j of [-1,1])inside(x+i*w/2,z+j*d/2);
  },cyl(){},sign:t=>signs.push(t),solid:(x,z,w,d)=>walls.push([x-w/2,z,x+w/2,z],[x,z-d/2,x,z+d/2])});
  assert.deepEqual(signs,['P']);
  assert.ok(batch.nv>1200);
  for(let i=0;i<batch.nv;i++)inside(batch.P[3*i],batch.P[3*i+2]);
  assert.ok(walls.some(([x,z])=>Math.hypot(x-courtTower[0],z-courtTower[1])<3.2));
  for(const [id,a,b] of [[224,632,742],[649,970,1080],[461,0,14]])
    for(let d=a;d<=b;d+=.25){
      const [x,z]=W.at(roads[id],d);
      for(const w of walls)assert.ok(seg(x,z,w.slice(0,2),w.slice(2))[0]>4);
    }
});

test('both rows and kerbside pockets clear the bus lane without parking avoidance',()=>{
  const blocked=obstructedParking(D.items),things=spatialHash(8);
  assert.equal(line.length,14);
  assert.equal(cars.length,54);
  for(const t of cars){
    const [X,Z,,a]=t,x=X/10,z=Z/10,s=a/100;
    assert.ok(!blocked(X,Z)&&!blocksTravelLane(x,z,roadH,s));
    assert.ok(cross.every(([u,v,r])=>Math.hypot(x-u,z-v)>r+4.6));
    assert.ok(D.qiBays.paint.has(t));
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=x+i*2.55*Math.sin(s)+j*1.05*Math.cos(s),v=z+i*2.55*Math.cos(s)-j*1.05*Math.sin(s);
      inside(u,v);
      for(const [p,q,r] of roadH.get(u,v))if(r.c<8)assert.ok(seg(u,v,p,q)[0]>2.35);
    }
    things.put(x-3,z-3,x+3,z+3,{x,z,s,k:4});
  }
  const dodge=parkedAvoidance(things,x=>x);
  for(const [id,a,b] of [[224,632,742],[649,970,1080]]){
    for(let d=a;d<=b;d+=.125){
      const [X,Z,u,v,x,z]=laneTarget({r:roads[id],d,dir:1,plan:{}});
      assert.deepEqual(dodge(X,Z,u,v,x,z,2.4),[X,Z]);
    }
  }
});

test('the two halves align while the gate drive has only the westbound arrow at its mouth',()=>{
  const stale=roads.with(461,{...roads[461],p:[[0,0]]});
  assert.ok(!courtRoads(stale));
  assert.deepEqual(marks.get(roads[461]),[roads[461].len-9.7]);
  for(const [i,d] of courtStripes){
    assert.ok(marks.get(roads[i]).includes(d));
    assert.ok(Math.abs(W.at(roads[i],d)[1]-103.9)<.002);
    assert.ok(!zebraCrossings(stale).get(roads[i])?.includes(d));
  }
  const all=speedHumps(roads,roadH,cross),lift=humpField(all);
  const t=all.find(t=>t.r.i===224&&t.d===727.5);
  assert.ok(t.centred&&t.table&&t.count===12);
  for(const v of [-3.82,0,3.82]){
    assert.equal(lift(...t.point(0,v)),.05);
    assert.equal(lift(...t.point(8.202,v)),0);
  }
  assert.ok(!speedHumps(roads,roadH,[[t.x,t.z,4.7]]).some(s=>s.r===t.r&&s.d===t.d));
});

for(const compact of [true,false])test('all 216 wheel samples land on paved triangles in '+(compact?'compact':'full'),()=>{
  const X=[],Z=[],scene=new T.Scene();
  for(const [x,z,,s] of cars)for(const u of [-.94,.94])for(const v of [-1.65,1.65]){
    X.push(.1*x+u*Math.cos(s/100)+v*Math.sin(s/100));
    Z.push(.1*z-u*Math.sin(s/100)+v*Math.cos(s/100));
  }
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const Y=parkingHeights(X,Z,scene,W.mats,W.ground);
  for(const [i,y] of Y.entries()){
    const h=courtLift(X[i],Z[i])||.15;
    assert.ok(Math.abs(y-W.ground(X[i],Z[i])-h)<.022,[i,X[i],Z[i],h,y-W.ground(X[i],Z[i])]);
  }
});
