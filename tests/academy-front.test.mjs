import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {warningStrip,zebraCrossings} from '../tactile.js';
import {laneMarks} from '../road-markings.js';
import {speedHumps,humpField} from '../speed-humps.js';
import {schoolParking,schoolVerge} from '../college-road.js';
import {academyFront,schoolPlant} from '../academy-front.js';

W.setData(data);W.prepRoads();
const {roads,ground,D}=W,r=roads[192],marks=zebraCrossings(roads),crossings=[];
for(const [road,ds] of marks)for(const d of ds)crossings.push([...W.at(road,d).slice(0,2),road.w/2]);
const {roadH}=roadIndex(roads),cut=W.kerbCuts(D.bays);
const strips=speedHumps(roads,roadH,crossings),lift=humpField(strips);

test('both rows of triangles straddle the crossing without rubber ridges or centre paint',()=>{
  assert.ok(schoolVerge(roads));
  const stale=roads.with(409,roads[408]);
  assert.deepEqual(academyFront({roads:stale}),[]);
  assert.ok(!zebraCrossings(stale).get(r).includes(468.5));
  assert.deepEqual(marks.get(r).filter(d=>d>310&&d<650),[468.5]);
  for(const k of [-1,1])assert.ok(warningStrip(r,468.5,k,cut,()=>false));
  const tables=strips.filter(t=>t.r===r&&t.d>310&&t.d<650);
  assert.deepEqual(tables.map(t=>t.d),[433.5,481.5]);
  for(const t of tables){
    assert.ok(t.table&&t.centred);
    for(const v of [-3,-1,1,3]){
      assert.ok(lift(...t.point(0,v))>.049);
      for(const k of [-1,1])assert.equal(lift(...t.point(k*1.01,v)),0);
    }
    for(const school of [true,false])for(const [a,b] of laneMarks(r,marks.get(r),school))
      assert.ok(b<t.d-.94||a>t.d+.94);
  }
  for(const z of [-243.8,20.2])assert.equal(lift(239.5,z),0);
});

test('the school shoulders and the closed garden door sit inside the estate and clear the footways',()=>{
  const walls=[],rails=[],labels=[],estate=W.pts(D.estate[0]),other=new W.Buf(),noop=()=>{};
  const cars=academyFront({...W,box:noop,cyl:noop,ball:noop,beam:noop,V:(...p)=>new T.Vector3(...p),
    solid:(...p)=>walls.push(p),fence:p=>rails.push(p),buf:()=>other,put:noop,at:noop,sign:(...p)=>labels.push(p)});
  assert.deepEqual(rails.map(p=>p.map(q=>q[0])),Array(2).fill([250.5,253.25,253.25,250.5]));
  assert.ok(walls.some(([x,z,w,d])=>x===231.52&&z===-128.4&&d>1.3));
  for(const mid of [-359,-231])assert.ok(walls.some(([x,z,w,d])=>x===253.25&&z===mid&&d===68));
  assert.equal(labels.length,11);
  for(const [x,z,w,d] of walls){
    assert.ok(W.inside(estate,x,z)&&Math.min(...estate.map((a,i)=>seg(x,z,a,estate[(i+1)%estate.length])[0]))>365);
    if(x<220)assert.ok(W.roadGap(x,z)>.49);
    else assert.ok(x+w/2<232.5||x-w/2>246.55);
  }
  const kept=D.items.map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!schoolPlant(t));
  assert.equal(cars.length,45);
  for(const t of cars){
    assert.ok(schoolParking(t.x,t.z)&&cut(245.2,t.z,r)&&!cut(233.93,t.z,r));
    assert.ok(cars.every(q=>q===t||Math.abs(q.z-t.z)>2.85));
    assert.ok(kept.every(q=>Math.abs(q.x-t.x)>2.86||Math.abs(q.z-t.z)>1.25));
    for(const [x,z,w,d] of walls)assert.ok(Math.abs(t.x-x)>w/2+2.58||Math.abs(t.z-z)>d/2+1.02);
  }
});
