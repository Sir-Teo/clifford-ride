import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {westParkPlan} from '../west-park-plan.js';
import {westPark,westParkRoofs,parkStreetTrees} from '../west-park.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};

W.setData(data);
W.prepRoads();
const {nearRoad}=roadIndex(W.roads);
const buffers={},tops=[],mats={},solids=[],boxes=[],fits=[];
const {items,lift}=westPark({...W,tops,mats,fits,buf:k=>buffers[k]??=new W.Buf(),
  box:(...b)=>boxes.push(b),solid:(...s)=>solids.push(s)});
const cars=items.filter(t=>t.k===4);
const outside=(x,z,[cx,cz,w,d,yaw],margin=0)=>{
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.abs((x-cx)*c-(z-cz)*s)>w/2+margin||
    Math.abs((x-cx)*s+(z-cz)*c)>d/2+margin;
};

test('the western roofs, map and survey agree and the lanes stay open',()=>{
  assert.equal(tops.length,14);
  assert.deepEqual(tops,westParkRoofs(W.ground));
  const [x,z]=tops[0].p[0];
  const start=map.footprints.findIndex(([[u,v]])=>u===x&&v===z);
  assert.ok(start>=0);
  assert.deepEqual(map.footprints.slice(start,start+14),tops.map(t=>t.p));
  assert.equal(map.D.floorsByRoof.length,map.footprints.length);
  assert.deepEqual(map.D.floorsByRoof.slice(start,start+14),tops.map(t=>t.floors));
  for(const {p} of tops)for(const [i,[x,z]] of p.entries()){
    const [a,b]=p[(i+1)%4];
    const n=Math.ceil(Math.hypot(a-x,b-z));
    for(let j=0;j<n;j++){
      const hit=nearRoad(x+(a-x)*j/n,z+(b-z)*j/n);
      if(hit)assert(hit.e>=(hit.r.w>=6.5?2.1:1.5),[x,z,hit.e]);
    }
  }
});

test('covered bays keep each vehicle clear of walls, posts and neighbours',()=>{
  assert(cars.length>200);
  for(const [i,{x,z,s}] of cars.entries()){
    const c=Math.cos(s),b=Math.sin(s);
    for(const l of [-2.6,0,2.6])for(const w of [-1.15,0,1.15]){
      const X=x+b*l+c*w,Z=z+c*l-b*w;
      assert(solids.every(r=>outside(X,Z,r)),[i,X,Z]);
      assert(cars.every((t,j)=>i===j||outside(X,Z,[t.x,t.z,2.3,5.2,t.s])),[i,X,Z]);
    }
    assert(nearRoad(x,z).e>3);
  }
});

test('existing street trees and new parking trees stay off the carriageways and roofs',()=>{
  const trees=data.items.filter(t=>t[2]<=1).map(([x,z,k])=>({x:x/10,z:z/10,k,s:1}));
  parkStreetTrees(trees,items);
  for(const t of trees)if(t.s<1)assert(items.every(q=>q.k!==0||Math.hypot(q.x-t.x,q.z-t.z)>1.5));
  const moved=trees.filter(t=>t.s<1);
  assert(moved.length>0);
  for(const {x,z} of moved.concat(items.filter(t=>t.k===0))){
    assert(nearRoad(x,z).e>.65,[x,z]);
    assert(westParkPlan.every(row=>outside(x,z,row,.5)),[x,z]);
  }
});

test('masonry and pavers use two shared small texture uploads and valid batched geometry',()=>{
  assert.equal(Object.keys(mats).length,2);
  for(const {map} of Object.values(mats)){
    assert.equal(map.image.data.byteLength,64*64*4);
    map.onUpdate();
    assert.equal(map.image.data,null);
  }
  for(const [,x,y,z,w,h,d] of boxes){
    assert([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
  }
  for(const {P,nv,I,ni} of Object.values(buffers)){
    assert(P.subarray(0,nv*3).every(Number.isFinite));
    assert(I.subarray(0,ni).every(i=>i<nv));
  }
});

test('the bike rests on both sloping triangles of every parking pad',()=>{
  const {P,I,ni}=buffers.westPaver;
  for(let k=0;k<ni;k+=3){
    const mean=j=>(P[3*I[k]+j]+P[3*I[k+1]+j]+P[3*I[k+2]+j])/3;
    const x=mean(0),z=mean(2);
    assert(Math.abs(lift(x,z)+W.ground(x,z)-mean(1))<.0001);
  }
  for(const r of W.roads.slice(1015,1028))for(const [x,z] of r.p)assert.equal(lift(x,z),0);
});

test('the two return lanes have outward-facing condenser banks clear of cars',()=>{
  assert.equal(fits.length,20);
  const groups=new Map();
  for(const [kind,x,y,z,a,w,h] of fits){
    assert.equal(kind,3);
    const row=a<0?7:8,side=a<0?-1:1;
    const [X,Z,width,length,yaw]=westParkPlan[row];
    const u=(x-X)*Math.cos(yaw)-(z-Z)*Math.sin(yaw);
    const v=(x-X)*Math.sin(yaw)+(z-Z)*Math.cos(yaw);
    assert.ok(Math.abs(u-side*width/2)<1e-5);
    assert.ok(Math.abs(a-yaw-side*Math.PI/2)<1e-6);
    assert.ok(y-.35*h>W.ground(x,z)+3.3&&w===1);
    const bay=Math.floor((v/length+.5)*Math.round(length/8));
    const key=row+'-'+bay;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push([v,h]);
  }
  assert.equal(groups.size,8);
  for(const group of groups.values()){
    assert.ok(group.length===2||group.length===3);
    for(let i=1;i<group.length;i++)assert.ok(group[i][0]-group[i-1][0]>.85);
    if(group.length===3)assert.ok(group[1][1]>group[0][1]);
  }
});
