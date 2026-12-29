import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {compactSite} from '../landmarks.js';
import {carLow} from '../models.js';
import {avenueApproach,avenueStreet,avenueMoped,avenueCut,avenueLift} from '../avenue-approach.js';
import {roadIndex,blocksTravelLane,seg} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {speedHumps} from '../speed-humps.js';
import {obstructedParking} from '../parking-clearance.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);
W.prepRoads();
const ring=W.pts(data.estate[0]),roads=W.roads.slice(),lane=roads[7];
const {roadH}=roadIndex(roads);
const cars=W.D.items.filter(([x,z,k])=>k===4&&x>=-1665&&x<= -1330&&z>=-2050&&z<=345)
  .map(([x,z,,a])=>({x:x/10,z:z/10,s:a/100}));

test('the southbound approach rejoins the next circle node without moving the northern junction',()=>{
  const changed={...data,roads:data.roads.with(7,data.roads[8])};
  assert.equal(avenueApproach(changed),changed);
  const d=avenueApproach(data);
  assert.equal(avenueApproach(d),d);
  assert.deepEqual(d.roads.filter((q,i)=>q!==data.roads[i]),[d.roads[7]]);
  assert.equal(d.items.length,data.items.length);
  for(const [i,t] of d.items.entries())if(t!==data.items[i]){
    for(const [x,z] of [t,data.items[i]]){
      assert.ok(z>=-2060&&z<=345&&W.inside(ring,x/10,z/10));
    }
    assert.equal(t[2],data.items[i][2]);
  }
  const [a,b,c]=W.pts(data.roads[7][5]);
  assert.deepEqual(lane.p.slice(0,2),[a,b]);
  assert.ok(seg(...lane.p[2],b,c)[0]<1e-9);
  assert.deepEqual(lane.p.at(-1),roads[119].p[2]);
  assert.equal(lane.p[2][1],-205);
  for(let d=lane.L[2];d<lane.len;d+=.25){
    const [x,z,u,v]=W.at(lane,d);
    for(const h of [-3.8,0,3.8])assert.ok(W.inside(ring,x+h*v,z-h*u));
    const [,,U,V]=W.at(lane,d+.25);
    assert.ok(u*U+v*V>.997);
  }
  const crossings=[];
  for(const [r,marks] of zebraCrossings(roads))
    for(const d of marks)crossings.push([...W.at(r,d).slice(0,2),r.w/2]);
  const strips=speedHumps(roads,roadH,crossings).filter(t=>t.r===lane);
  for(const d of [40.5,187.5,220.5,289.5,349.5,469.5,580.5]){
    const strip=strips.find(t=>t.d===d);
    assert.ok(strip);
    assert.equal(avenueLift(strip.x,strip.z),0);
  }
});

test('all retained angled cars clear the lanes, crossings and street furniture',()=>{
  const blocked=obstructedParking(W.D.items);
  assert.equal(cars.length,179);
  for(const {x,z,s} of cars){
    assert.ok(!blocked(x*10,z*10)&&!blocksTravelLane(x,z,roadH,s));
    for(const u of [-2.6,2.6])for(const v of [-1.2,1.2]){
      const X=x+u*Math.sin(s)+v*Math.cos(s),Z=z+u*Math.cos(s)-v*Math.sin(s);
      assert.ok(W.inside(ring,X,Z)&&W.roadGap(X,Z)>.1);
      assert.ok(Z< -6||Z> -1);
      if(x> -155)assert.ok(Z< -103||Z> -89);
    }
  }
  assert.ok(avenueCut(-151.6,-44.8,7)&&avenueCut(-133.9,-44.8,8));
  assert.ok(!avenueCut(-121,-44.8,8)&&!avenueCut(-155,-207,7));
  for(let x=-151;x<= -134;x+=.2)assert.equal(avenueLift(x,-98),.137);
  for(const [x,id] of [[-161,7],[-134,8]])for(let z=23;z<=33.5;z+=.25){
    assert.equal(avenueCut(x,z,id),false);
    assert.equal(avenueLift(x,z),0);
  }
});

test('the northbound access clears the light standard and parked scooter in the adjoining bay',()=>{
  const lamp=W.D.items.find(([x,z,k])=>k===3&&x===-1348&&z>-1750&&z< -1600);
  assert.deepEqual(lamp,[-1348,-1707,3,0]);
  const bike=avenueMoped();
  assert.equal(bike.k,5);
  assert.ok(bike.fitTyres&&W.roadGap(bike.x,bike.z)>3);
  const {x,z,s}=cars.find(t=>t.x===-137.5&&t.z===-166.6);
  // The entire swept rectangle of the straight reverse, including the
  // bumpers, must clear both fixtures before turning into the street.
  for(const [X,Z,r] of [[lamp[0]/10,lamp[1]/10,.11],[bike.x,bike.z,.97]]){
    const along=(X-x)*Math.sin(s)+(Z-z)*Math.cos(s);
    const side=(X-x)*Math.cos(s)-(Z-z)*Math.sin(s);
    assert.ok(Math.abs(side)>1.15+r||along>2.6+r||along< -6.2-r);
  }
});

for(const compact of [true,false])test('the median, apron and all tyre contacts in '+(compact?'compact':'full'),()=>{
  for(const key of ['road','lane','pave','kerb','paint','plain','hedge'])W.mats[key]=new T.MeshBasicMaterial();
  const scene=new T.Scene(),walls=[];
  try{
    W.roads.splice(0,W.roads.length,...[7,8,119].map(i=>roads[i]));
    W.makeRoads([],compact);
    avenueStreet({...compactSite(scene),walls});
    W.flush(scene);
  }finally{W.roads.splice(0,W.roads.length,...roads)}
  for(const [x,z,X,Z] of walls){
    assert.ok(W.inside(ring,x,z)&&W.inside(ring,X,Z));
    assert.ok(W.roadGap(x,z)>4.4);
    assert.ok(z<=-104||z>=-90);
  }
  const m=new Float32Array(cars.length*16),tyres=[];
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,i*16));
  const bike=avenueMoped(),pose=new T.Matrix4().makeRotationY(bike.s).setPosition(bike.x,0,bike.z);
  const scooters={a:[bike],m:pose.toArray()};
  poseParkedCars({a:cars,m},Array(8).fill([carLow().g]),scene,W.mats,W.ground,scooters,compact);
  pose.fromArray(scooters.m);
  tyres.push(new T.Vector3(0,compact?.005892:0,compact?.62:.662).applyMatrix4(pose),
    new T.Vector3(0,compact?.005892:.0271,compact?-.56:-.57).applyMatrix4(pose));
  for(let i=0;i<cars.length;i++){
    const mat=new T.Matrix4().fromArray(m,i*16);
    for(const u of [-.82,.82])for(const v of [-1.35,1.35])
      tyres.push(new T.Vector3(u,0,v).applyMatrix4(mat));
  }
  const heights=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  const errors=tyres.map((t,i)=>Math.abs(t.y-heights[i]));
  const gaps=tyres.map((t,i)=>Math.abs(heights[i]-W.ground(t.x,t.z)-.137));
  assert.ok(Math.max(...errors)<.004);
  assert.ok(Math.max(...gaps)<.005);
});
