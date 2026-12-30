import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import baked from '../data/map.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,seg,blocksTravelLane} from '../navigation.js';
import {catalogue} from '../explore-places.js';
import {restoreMap} from '../map-snapshot.js';
import {eastRoofs} from '../lakeview-east-plan.js';
import {lakeviewEast} from '../lakeview-east.js';
import {lakeviewAccess,lakeviewRow} from '../lakeview-parking.js';
import {lakeviewItems} from '../lakeview-verges.js';

W.setData(data);
W.prepRoads();
const {roadH}=roadIndex(W.roads),ring=W.pts(W.D.estate[0]);
const inside=(x,z)=>assert.ok(W.inside(ring,x,z),[x,z].join());
const road=W.roads[622];

test('the whole width of 湖景路 is in 祈福新邨 and both searches reach the same road',()=>{
  assert.equal(road.n,'湖景路');
  assert.ok(road.len>781&&road.len<782);
  for(let d=0;d<=road.len+.25;d+=.25){
    const [x,z,u,v]=W.at(road,Math.min(road.len,d));
    for(const t of [-3.8,0,3.8])inside(x-v*t,z+u*t);
  }
  const map=restoreMap(structuredClone(baked)),names=catalogue(map,baked.pins);
  for(const name of ['湖景路','Hujing Road'])assert.equal(names.search(name)[0].r.i,road.i);
  for(const {p} of eastRoofs(W.ground)){
    const matches=map.footprints.filter(q=>q[0][0]===p[0][0]&&q[0][1]===p[0][1]);
    assert.deepEqual(matches,[p]);
  }
});

for(const compact of [true,false])test((compact?'compact':'full')+' entrances, hedge and rail stay inside and leave footpaths open',()=>{
  const tops=[],solids=[],signs=[],buf=new W.Buf();
  const check=(m,x,y,z,w,h,d)=>{
    inside(x,z);
    assert.ok(Number.isFinite(y)&&w>0&&h>0&&d>0);
  };
  lakeviewEast({...W,tops,box:check,cyl:(m,x,y,z,r,h)=>check(m,x,y,z,r,h,r),
    V:(x,y,z)=>({x,y,z}),beam:(m,a,b)=>{for(const {x,y,z} of [a,b])check(m,x,y,z,1,1,1)},
    solid:(...p)=>solids.push(p),sign:(...p)=>signs.push(p),buf:()=>buf},compact);
  assert.deepEqual(tops,eastRoofs(W.ground));
  assert.equal(signs.filter(([,x,,z])=>x>108&&x<109&&z>440&&z<441).length,1);
  assert.equal(signs.length,3);
  assert.equal(tops.length,2);
  assert.equal(solids.filter(([x,z])=>x>108&&x<111&&z>430&&z<441).length,7);
  assert.equal(solids.length,30);
  for(const {p,lo,top} of tops)for(const [x,z] of p){
    inside(x,z);
    assert.ok(lo<W.ground(x,z)&&top>W.ground(x,z)+4);
  }
  for(const [x,z,w,d] of solids)for(const side of [-1,1])for(let i=0;i<d+.25;i+=.25){
    const X=x+w*side/2,Z=z-d/2+Math.min(d,i);
    inside(X,Z);
    for(const [a,b,r] of roadH.get(X,Z)){
      // Only the striped cones stand in the yellow box beside First Street.
      const edge=r.i===647&&w===.365?1.94:r.w/2;
      assert.ok(seg(X,Z,a,b)[0]>=edge,[X,Z,r.i].join());
    }
  }
  const lane=W.roads[667];
  let crest=0;
  for(let i=0;i<buf.nv;i++){
    const [x,y,z]=buf.P.slice(3*i,3*i+3);
    inside(x,z);
    assert.ok(Number.isFinite(y));
    if(Math.abs(x-106.92)<.19&&Math.abs(z-512.31)<3){
      assert.ok(seg(x,z,...lane.p)[0]<lane.w/2-.1);
      crest=Math.max(crest,y-W.ground(x,z)-W.roadY(lane.c));
    }
  }
  assert.ok(Math.abs(crest-.03)<.0001);
});

test('parallel cars fit between junctions, crossings, speed tables and the two garden paths',()=>{
  const cars=[...lakeviewItems(),...lakeviewRow()];
  assert.equal(cars.length,97);
  for(const [i,{x,z,s}] of cars.entries()){
    inside(x,z);
    assert.equal(blocksTravelLane(x,z,roadH,s),false);
    const [,Z]=W.at(road,road.L[1]);
    const [axis]=W.at(road,road.L[1]+Z-z);
    assert.ok(Math.abs(x-axis)>2.7&&Math.abs(x-axis)<3.12);
    for(const t of [107,206,332,437,572,707,842,442.9,698])assert.ok(Math.abs(z-t)>4.6);
    if(x<axis)for(const [a,b,r] of roadH.get(x,z)){
      if(r.i!==622&&r.c<8)assert.ok(seg(x,z,a,b)[0]>r.w/2+2.6);
    }
    for(const t of cars.slice(i+1))assert.ok(Math.abs(x-t.x)>2||Math.abs(z-t.z)>5.6);
  }
  const post={x:121.7,z:133,k:3},tree={x:121.7,z:144,k:0},other={x:175,z:163,k:2};
  const items=[post,tree,other];
  lakeviewAccess(items);
  assert.deepEqual(items.slice(0,2),[post,other]);
  assert.equal(items.filter(t=>t.k===5).length,16);
  for(const {x,z} of items.slice(2))inside(x,z);
});
