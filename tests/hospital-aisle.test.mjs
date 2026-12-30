import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {kerbFrame} from '../kerb-frame.js';
import {aislePath,hospitalAisle,aisleVerge,aisleLift} from '../hospital-aisle.js';
import {roundDriveKerb} from '../hospital-round.js';
import {parkingHeights} from '../parking-pose.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
W.setData(data);
W.prepRoads();
const estate=W.pts(W.D.estate[0]),frame=kerbFrame(aislePath),mats={lane:new T.MeshBasicMaterial()};
const mesh={},solids=[],items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
const before=items.filter(t=>t.k===4),trees=items.filter(t=>t.k<2).length;
const original=items.filter(t=>t.k<2).map(t=>[t,t.x,t.z]);
aisleVerge(items);
const cars=items.filter(t=>t.k===4&&t.parkModel!=null);
hospitalAisle({...W,buf:k=>mesh[k]??=new W.Buf(),V:(...xyz)=>new T.Vector3(...xyz),
  solid:(...q)=>solids.push(q),box(){},beam(){}});
const scene=new T.Scene(),g=new T.BufferGeometry(),lane=mesh.lane;
g.setAttribute('position',new T.Float32BufferAttribute(lane.P.slice(0,lane.nv*3),3));
g.setIndex(Array.from(lane.I.slice(0,lane.ni)));
scene.add(new T.Mesh(g,mats.lane));
function paved(points){
  const Y=parkingHeights(points.map(p=>p[0]),points.map(p=>p[1]),scene,mats,W.ground);
  for(const [i,[x,z]] of points.entries()){
    assert.ok(W.inside(estate,x,z));
    assert.equal(aisleLift(x,z),.146,[x,z].join());
    assert.ok(Math.abs(Y[i]-W.ground(x,z)-.146)<.018,[x,z,Y[i]-W.ground(x,z)].join());
  }
}
test('the parking extension reaches road 603 from the actual cap of 601',()=>{
  assert.deepEqual(W.roads[601].p.at(-1),aislePath[0]);
  assert.deepEqual(W.roads[603].p.at(-2),aislePath.at(-1));
  const points=[];
  const ends=frame.spans.at(-1);
  for(let d=.001;d<ends.s+ends.l;d+=.1)for(const side of [-1.2,0,1.2]){
    const [x,z]=frame.point(d,side);
    points.push([x,z]);
    for(const [X,Z,w,h,a] of solids){
      const u=x-X,v=z-Z,c=Math.cos(a),s=Math.sin(a);
      assert.ok(Math.abs(u*c-v*s)>w/2+.49||Math.abs(u*s+v*c)>h/2+.49);
    }
  }
  assert.ok(lane.ni/3<1400);
  for(let i=0;i<lane.nv;i++)assert.ok(W.inside(estate,lane.P[i*3],lane.P[i*3+2]));
  paved(points);
});
test('two marked rows and the return remain clear of trees and support all 80 wheels',()=>{
  const {roadH}=roadIndex(W.roads);
  assert.equal(cars.length,20);
  assert.equal(cars.filter(car=>before.includes(car)).length,7);
  assert.equal(items.filter(t=>t.k<2).length,trees);
  for(const [t,x,z] of original)if(x!==t.x||z!==t.z){
    assert.ok(W.inside(estate,t.x,t.z));
    for(const [u] of original)if(t!==u)assert.ok(Math.hypot(t.x-u.x,t.z-u.z)>2.4);
  }
  for(const t of items)if(t.k<3)assert.equal(aisleLift(t.x,t.z),0,[t.x,t.z].join());
  const points=[];
  for(const t of cars){
    assert.ok(!blocksTravelLane(t.x,t.z,roadH,t.s));
    const c=Math.cos(t.s),s=Math.sin(t.s);
    for(const x of [-.84,.84])for(const z of [-1.37,1.37])points.push([t.x+c*x+s*z,t.z-s*x+c*z]);
    for(const q of items){
      if(t===q)continue;
      const u=q.x-t.x,v=q.z-t.z;
      const w=q.k===4?2.17:1.34,d=q.k===4?4.93:2.63;
      assert.ok(Math.abs(u*c-v*s)>w||Math.abs(u*s+v*c)>d,[t.x,t.z,q.x,q.z].join());
    }
  }
  paved(points);
});

test('the 603 return has a continuous car-width line past the backs of the bays',()=>{
  const r=W.roads[603];
  // The centreline passes close to parked bumpers. Probe a 2.1 m
  // wide sedan on the same 85 cm offset used in the driving check.
  for(let d=152;d<184;d+=.1){
    const [X,Z,u,v]=W.at(r,d);
    const x=X-.85*v,z=Z+.85*u;
    for(const q of items){
      const a=q.x-x,b=q.z-z;
      if(a*a+b*b>36||q.k===2)continue;
      if(q.k===4){
        const c=Math.cos(q.s),s=Math.sin(q.s);
        const side=Math.max(0,Math.abs(a*c-b*s)-.94),end=Math.max(0,Math.abs(a*s+b*c)-2.4);
        assert.ok(Math.hypot(side,end)>1.05,[d,q.x,q.z].join());
      }else assert.ok(Math.hypot(a,b)>1.25,[d,q.x,q.z].join());
    }
  }
});

test('the striped 601 bed replaces three misplaced bays and leaves a continuous centre line',()=>{
  const road=W.roads[601],east=kerbFrame(road.p.slice(-2).reverse());
  for(const d of [2.47,5.33,8.19]){
    assert.ok(roundDriveKerb(601,...east.point(d,-2.83)));
    assert.ok(!roundDriveKerb(601,...east.point(d,2.83)));
  }
  const moved=before.filter(t=>t.x> -381&&t.x< -368&&t.z> -813&&t.z< -803);
  assert.equal(moved.length,3);
  const points=[];
  for(const t of moved){
    const c=Math.cos(t.s),s=Math.sin(t.s);
    for(const dx of [-.84,.84])for(const dz of [-1.37,1.37])points.push([t.x+c*dx+s*dz,t.z-s*dx+c*dz]);
    for(const u of items)if(u!==t){
      const x=u.x-t.x,z=u.z-t.z;
      assert.ok(Math.abs(c*x-s*z)>(u.k===4?2.13:1.58)||
        Math.abs(s*x+c*z)>(u.k===4?4.89:2.96),[t.x,t.z,u.x,u.z].join());
    }
  }
  paved(points);
  for(let i=0;i<260;i++){
    const [x,z]=east.point(i/10,0);
    for(const [X,Z,w,h,a] of solids){
      const u=x-X,v=z-Z,c=Math.cos(a),s=Math.sin(a);
      assert.ok(Math.abs(u*c-v*s)>w/2+1.05||Math.abs(u*s+v*c)>h/2+1.05);
    }
    for(const t of items)if(t.k===4)assert.ok(Math.hypot(t.x-x,t.z-z)>3.61);
  }
});

test('service covers and both fork markings stay on the 601 continuation',()=>{
  const b=mesh.laneIron;
  assert.equal(b.nv,16);
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    assert.equal(aisleLift(x,z),.146);
    assert.ok(Math.abs(y-W.ground(x,z)-.162)<.001);
  }
  const sides=new Set(),m=mesh.plain;
  for(let i=0;i<m.nv;i++){
    const [x,y,z]=m.P.subarray(3*i,3*i+3),p=frame.station(x,z,-2.94,2.94);
    if(!p||p[0]<49.5||p[0]>55)continue;
    sides.add(Math.sign(p[1]));
    assert.equal(aisleLift(x,z),.146);
    assert.ok(Math.abs(y-W.ground(x,z)-.162)<.003);
  }
  assert.ok(sides.has(-1)&&sides.has(1));
});
