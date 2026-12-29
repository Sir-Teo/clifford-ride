import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import fleet from '../models/cars.json' with {type:'json'};
import {parkedModel} from '../parking-pose.js';
import {gardenFenceX} from '../garden-lane.js';
import {garageOpenings,schoolCanopy} from '../school-garage.js';
import {carriageOffset,clippedHedges,xueyuanCars,xueyuanSite,xueyuanSpeed,xueyuanTrip,xueyuanView} from '../xueyuan-ride.js';

W.setData(data);
W.prepRoads();
const road=W.roads[192],cars=xueyuanCars();
const [x0,z0,tx,tz]=W.at(road,0);
const across=(x,z)=>(x-x0)*tz-(z-z0)*tx;
const along=(x,z)=>(x-x0)*tx+(z-z0)*tz;
function bounds(points){
  const u=points.map(p=>across(...p)),d=points.map(p=>along(...p));
  return {left:Math.min(...u),right:Math.max(...u),start:Math.min(...d),end:Math.max(...d)};
}
// Use the asymmetric front/rear extents of the actual packed model in its
// own heading. In particular the first west car faces the opposite way.
const parked=cars.map((car,i)=>{
  const {mn,s}=fleet.head.cars[parkedModel(car,i)].geo;
  const sn=Math.sin(car.s),cs=Math.cos(car.s),corners=[];
  for(const u of [mn[0],mn[0]+s[0]])for(const v of [mn[2],mn[2]+s[2]])
    corners.push([car.x+u*cs+v*sn,car.z-u*sn+v*cs]);
  return {...bounds(corners),corners,dir:Math.sign(sn*tx+cs*tz)};
});

test('the southbound school ride requires the surveyed two-way segment',()=>{
  const trip=xueyuanTrip(W.roads);
  assert.ok(xueyuanSite(road)&&trip.length>=136&&trip.length<150);
  assert.ok(trip.point(0)[1]<-541&&trip.point(trip.length)[1]>-442);
  assert.ok(trip.point(trip.length)[1]<-420);
  assert.equal(xueyuanSpeed,2.03);
  assert.ok(xueyuanView(46,trip.length-46).pan< -1.23);
  assert.ok(xueyuanView(trip.length,0).pan>1.41);
  for(const r of [undefined,{...road,one:true},{...road,w:10},{...road,n:'学院支路'},
    {...road,p:road.p.slice(1)},{...road,p:road.p.slice(0,1)},{...road,p:[road.p[0],[240,-390]]}]){
    assert.ok(!xueyuanSite(r));
    assert.equal(xueyuanTrip({192:r}),null);
  }
  assert.equal(xueyuanTrip({192:{...road,len:100}}),null);
});

test('the two rows keep both footways, garage approaches and bike lanes open',()=>{
  const west=parked.filter(b=>b.right<0),east=parked.filter(b=>b.left>0);
  assert.equal(west.length,8);
  assert.equal(east.length,7);
  assert.equal(west[0].dir,-1);
  assert.ok(west.some(b=>b.dir===1)&&east.every(b=>b.dir===-1));
  for(const row of [west,east]){
    let prev=-Infinity;
    for(const b of row.sort((a,b)=>a.start-b.start)){
      assert.ok(b.start>prev+.8,'end clearance');
      prev=b.end;
      assert.ok(b.corners.every(([x,z])=>{
        const u=Math.abs(across(x,z));
        return u<road.w/2-.1&&u>road.w*.2+1&&z>garageOpenings[0][1]+10&&z<garageOpenings[1][0]-8;
      }));
    }
  }
});

test('both smoothed bus paths clear the island and parked envelopes including mirrors',()=>{
  const walls=[];
  schoolCanopy({ground:W.ground,box(){},walls});
  const island=bounds(walls.filter(([x,z])=>Math.abs(across(x,z))<1));
  assert.ok(island.start<island.end);
  const obstacles=[island,...parked],usual=road.w*.23;
  for(const z of [-571,-523,-430,20])assert.equal(carriageOffset(z,usual),usual);
  // Traffic on this straight uses a fixed heading and app.js eases both
  // coordinates equally. Test the target before any last-minute dodge.
  for(const dir of [-1,1])for(const fps of [15,30,60])for(const speed of [1,5,7,12]){
    const k=1-Math.exp(-5/fps);
    let d=dir>0?30:185,u=-dir*usual,gap=Infinity;
    for(let p=d;p>=30&&p<=185;p+=dir*speed/fps){
      const offset=carriageOffset(z0+tz*p,usual);
      d+=(p-d)*k;
      u+=(-dir*offset-u)*k;
      assert.ok(-dir*u>=1.65,'oncoming bus');
      for(const b of obstacles){
        if(d+5.3<b.start||d-5.3>b.end)continue;
        gap=Math.min(gap,Math.max(b.left-u,u-b.right)-1.50);
      }
    }
    assert.ok(Number.isFinite(gap)&&gap>.05,`dir ${dir}, ${fps} fps, ${speed} m/s, ${gap} m`);
  }
});

test('both clipped hedge runs follow the verge and have finite outward-wound faces',()=>{
  const batch=new W.Buf();
  clippedHedges({ground:W.ground,buf:(m,x,z)=>{
    assert.equal(m,'hedge');
    assert.ok(Number.isFinite(x)&&Number.isFinite(z));
    return batch;
  }});
  const {P,N,U,I,ni,nv}=batch;
  const ends=new Set(),caps=new Set();
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(3*i,3*i+3),height=y-W.ground(x,z);
    assert.ok([x,y,z,U[2*i],U[2*i+1]].every(Number.isFinite));
    assert.ok(height>=-.4&&height<2.2);
    assert.ok(x>gardenFenceX(z)+1&&across(x,z)< -road.w/2-2.1);
    assert.ok(z<=-541||z>=-514,'leave the opening clear');
    if(z===-404)assert.ok(height<1.08,'keep a view over the low booth hedge');
    if(height>1.6||z===-404&&height>.78)ends.add(z);
  }
  for(const z of [-579,-541,-514,-404])assert.ok(ends.has(z));
  const point=i=>new Vector3().fromArray(P,i*3);
  // Test the raw indices before Buf.orient() can mask a reversed face.
  for(let i=0;i<ni;i+=3){
    const [a,b,c]=I.subarray(i,i+3),p=point(a);
    const cross=point(b).sub(p).cross(point(c).sub(p));
    assert.ok(cross.length()>1e-5);
    const face=cross.normalize();
    if(Math.abs(face.z)>.95){
      assert.ok(face.z<0?[-579,-514].includes(p.z):[-541,-404].includes(p.z));
      caps.add(p.z);
    }else if(Math.abs(face.x)>.5){
      assert.ok(face.x*(across(p.x,p.z)+9.1)>0,'hedge faces away from its centre');
    }else assert.ok(face.y>.9,'top faces up');
    for(const j of [a,b,c]){
      const n=new Vector3().fromArray(N,j*4).divideScalar(127);
      assert.ok(Math.abs(n.length()-1)<.02&&n.dot(face)>.85);
    }
  }
  assert.equal(caps.size,4);
});
