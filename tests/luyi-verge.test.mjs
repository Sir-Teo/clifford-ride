import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import pack from '../models/cars.json' with {type:'json'};
import {gardenBlocked,fenceCars,gardenTrees,gardenCuts,gardenFenceX,gardenSpaces,gardenAprons} from '../garden-lane.js';
import {luyiVerge,luyiCars,onLuyiVerge,luyiVergeLift} from '../luyi-verge.js';
import {footprint,poseParkedCars,parkingHeights} from '../parking-pose.js';
import {blocksTravelLane,roadIndex} from '../navigation.js';

W.setData(data);
W.prepRoads();
const road=W.roads[635],{roadH}=roadIndex(W.roads);
const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>!gardenBlocked(t));
const before=structuredClone(items),cars=luyiCars(items);
const lane=new W.Buf();
luyiVerge({ground:W.ground,buf:name=>{assert.equal(name,'lane');return lane}});

test('the two southern roof groups agree with the aerial spacing',()=>{
  assert.equal(cars.length,10);
  for(const [i,{z}] of cars.slice(2).entries()){
    // Local interpolation between the two cross streets visible either
    // side of each group in the 13192 mosaic, north to south.
    const py=i<4?205+232*(z+524)/63.6:819+169*(z+350.6)/45.2;
    assert.ok(Math.abs(py-[307,347,371,407,873,894,921,946][i])<3);
  }
});

test('the balcony pair reaches the QX80 slab without a lip or painted bays',()=>{
  const [grey,white]=cars,infiniti=gardenSpaces.find(t=>t.vehicle==='qx80');
  assert.ok(grey.z<white.z&&white.z<infiniti.z);
  assert.ok(Math.cos(grey.s)>.99&&Math.cos(white.s)<-.99);
  assert.ok(white.c.every((channel,i)=>channel>grey.c[i]+.45));
  const [west,east,seam]=gardenAprons[1+fenceCars.indexOf(infiniti)];
  const length=pack.head.cars[white.parkModel].geo.s[2];
  assert.ok(infiniti.z-infiniti.halfLength-(white.z+length/2)>.65);
  let matched=0;
  for(let i=0;i<lane.nv;i++){
    const [x,y,z]=lane.P.subarray(i*3,i*3+3);
    if(z> -500)continue;
    assert.ok(z<=seam+.0001);
    if(Math.abs(z-seam)>.0001||lane.N[i*4+1]!==127||x<west)continue;
    assert.ok(x<east);
    assert.ok(Math.abs(y-W.ground(x,z)-.124)<.0001);
    matched++;
  }
  assert.ok(matched>8);
});

test('all three groups stay completely off the lane and clear of one another',()=>{
  assert.equal(road.w,5.5);
  const vegetation=[...items,...gardenTrees].filter(t=>t.k<3&&t.x>220&&t.x<230);
  let last=-Infinity;
  for(const [i,car] of cars.entries()){
    const {x,z,s,parkModel}=car;
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    const {mn,s:span}=pack.head.cars[parkModel].geo;
    let min=Infinity,max=-Infinity;
    for(const a of [mn[0],mn[0]+span[0]])for(const b of [mn[2],mn[2]+span[2]]){
      const X=x+Math.cos(s)*a+Math.sin(s)*b,Z=z-Math.sin(s)*a+Math.cos(s)*b;
      assert.ok(onLuyiVerge(X,Z)&&W.roadGap(X,Z)>.13&&X<gardenFenceX(Z)-1.5);
      min=Math.min(min,Z);max=Math.max(max,Z);
    }
    assert.ok(min>last+.65&&(i<2?max< -538.73:min> -500));
    last=max;
    for(const plant of vegetation){
      const dx=plant.x-x,dz=plant.z-z;
      const u=dx*Math.cos(s)-dz*Math.sin(s),v=dz*Math.cos(s)+dx*Math.sin(s);
      const gap=Math.hypot(Math.max(0,mn[0]-u,u-mn[0]-span[0]),Math.max(0,mn[2]-v,v-mn[2]-span[2]));
      assert.ok(gap>(plant.k===2?1.1:.42)*plant.s,[x,z,plant.x,plant.z,gap]);
    }
  }
  for(const [i,t] of items.entries()){
    if(t.x===before[i].x)continue;
    assert.ok(t.k<3&&onLuyiVerge(before[i].x,t.z)&&!onLuyiVerge(t.x,t.z));
    assert.ok(t.x<gardenFenceX(t.z)-.7&&W.roadGap(t.x,t.z)>2.5);
  }
});

test('the unpainted strips meet an open east kerb with the west kerb intact',()=>{
  const clear=W.kerbCuts(gardenCuts);
  let reach=0;
  for(let i=0;i<lane.nv;i++){
    const x=lane.P[3*i],z=lane.P[3*i+2];
    assert.ok((z> -550.7&&z<= -538.729||z> -500&&z< -311)&&onLuyiVerge(x,z));
    if(W.roadGap(x,z)>.06)continue;
    reach++;
    assert.ok(clear(x,z,road,-.05)&&!clear(x-road.w,z,road,-.05));
  }
  assert.ok(reach>100);
});

for(const compact of [false,true])test('the packed tyre contacts follow all three shoulders, compact='+compact,()=>{
  const lane=new W.Buf();
  luyiVerge({ground:W.ground,buf:()=>lane},compact);
  if(compact)assert.ok(lane.ni/3<400);
  const scene=new T.Scene(),mats={lane:new T.MeshBasicMaterial()};
  scene.add(new T.Mesh(lane.geo(),mats.lane));
  const bytes=Buffer.from(pack.data,'base64');
  const models=pack.head.cars.map(({geo:g})=>{
    const p=new T.BufferAttribute(new Float32Array(g.n*3),3);
    const kind=new T.BufferAttribute(new Uint8Array(g.n),1);
    for(let i=0;i<g.n;i++){
      for(let k=0;k<3;k++)p.array[i*3+k]=g.mn[k]+g.s[k]*bytes.readUInt16LE(g.p[0]+8*i+2*k)/65535;
      kind.setX(i,bytes[g.nn[0]+4*i+3]);
    }
    return [new T.BufferGeometry().setAttribute('position',p).setAttribute('kind',kind)];
  });
  const m=new Float32Array(cars.length*16);
  cars.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m,16*i));
  poseParkedCars({a:cars,m},models,scene,mats,W.ground);
  const points=[];
  for(const [i,car] of cars.entries()){
    const matrix=new T.Matrix4().fromArray(m,16*i);
    const {front,rear,half}=footprint(models[car.parkModel][0]);
    for(const u of [-half,half])for(const v of [front,rear])
      points.push(new T.Vector3(u,0,v).applyMatrix4(matrix));
  }
  const heights=parkingHeights(points.map(p=>p.x),points.map(p=>p.z),scene,mats,W.ground);
  for(const [i,p] of points.entries()){
    assert.ok(heights[i]-W.ground(p.x,p.z)>.11);
    assert.ok(Math.abs(heights[i]-p.y)<.015,[i,heights[i]-p.y]);
    assert.ok(Math.abs(heights[i]-W.ground(p.x,p.z)-luyiVergeLift(p.x,p.z))<.015);

  }
});

test('the driver and walker use the apron level across the east lane seam',()=>{
  for(let x=224;x<=226.2;x+=.1){
    assert.ok(Math.abs(luyiVergeLift(x,-538.731)-.124)<.00002);
    assert.equal(luyiVergeLift(x,-538.729),.124);
    assert.equal(luyiVergeLift(x,-523),.124);
    assert.equal(luyiVergeLift(x,-530),0);
  }
  for(const [x,z] of [[221,-544],[227,-540],[224,-551],[223.89,-524],[228.1,-522]])assert.equal(luyiVergeLift(x,z),0);
});
