import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import raw from '../data/world.json' with {type:'json'};
import {segmentDistance} from '../navigation.js';
import {trails,fernWalk,fernLift,stepArm} from '../horizon-fern-plan.js';
import {fernGarden} from '../horizon-fern.js';
import {westStation,parkClears,parkLift} from '../horizon-parking.js';

W.setData(raw);W.prepRoads();
const {D,ground,pts}=W,estate=pts(D.estate[0]),zone=pts(D.zones[14][3]);
const three=pts(D.buildings[1149][4]),two=pts(D.buildings[1150][4]);
function inside(x,z){
  assert.ok(W.inside(estate,x,z)&&W.inside(zone,x,z)&&W.roadGap(x,z)>1,[x,z].join());
}
const V=(...p)=>new T.Vector3(...p);
const walls=[],items=[],fixed=[],bikes=[],paving=[],lamps=[];
let triangles=0;
function corners(x,z,w,d,a=0){
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    inside(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a));
}
const site={...W,V,walls,box(m,x,y,z,w,h,d,c,a){
  corners(x,z,w,d,a);triangles+=12;
},solid(x,z,w,d){
  corners(x,z,w,d);fixed.push({x,z});
},beam(m,a,b,w){
  triangles+=12;
  for(const v of [a,b])inside(v.x,v.z);
  if(w===.037)bikes.push(a,b);
},cyl(m,x,y,z,r,h,c,n,R=r){
  triangles+=n*4;
  corners(x,z,2*Math.max(r,R),2*Math.max(r,R));
  if(m==='shoreLens')lamps.push([x,y,z]);
},buf:()=>({quad(a,b,c,d,n){
  triangles+=2;
  for(const [x,,z]of [a,b,c,d])inside(x,z);
  for(const [r,s]of [[b,c],[c,d]])assert.ok(V(...r).sub(V(...a)).cross(V(...s).sub(V(...a))).dot(V(...n))>1e-8);
  if(n[1]===1)paving.push(...a,...b,...c,...a,...c,...d);
}})};
fernGarden(site,items);
test('two pendants and hydrant flank the new walk, both parked bicycles stand behind the threshold',()=>{
  assert.ok(triangles<=4900,triangles);
  assert.deepEqual([walls.length,fixed.length,lamps.length],[4,1,2]);
  for(const t of items)inside(t.x,t.z);
  assert.deepEqual(walls[0],[...stepArm.rows.at(-1).left,...stepArm.rows.at(-1).right]);
  assert.equal(bikes.length,136);
  for(const {x,y,z}of bikes){
    assert.ok(W.inside(three,x,z));
    assert.ok(y>22.919&&y<24.011);
  }
  // Four tyres, each a 14-sided rim with a flat bottom chord.
  const bottom=bikes.filter(v=>v.y<22.936);
  assert.equal(bottom.length,16);
  for(const {y}of bottom)assert.ok(Math.abs(y-.0185-22.91965)<.005);
  fernGarden({D:{buildings:D.buildings.with(1149,null)}},[]);
  fernGarden({D:{buildings:D.buildings.with(1150,null)}},[]);
});
test('two oblique mouths exactly meet the brick walk on 241 and point into the enclosed garden',()=>{
  assert.deepEqual(trails.map(({rows})=>rows.length),[76,19,16,12]);
  assert.ok(Math.abs(fernWalk.rows.at(-1).s-30.393)<.001);
  for(const [r,station]of [[fernWalk.rows[0],157.5],[fernWalk.rows.at(-1),171.8]]){
    for(const p of [r.left,r.p,r.right]){
      const [s,d]=westStation(...p);
      assert.ok(Math.abs(d+3.586)<1e-6&&Math.abs(s-station)<.76);
      assert.equal(parkLift(...p,ground),.191);
    }
  }
});
test('the visible stone follows rider height through all three junctions and clears the trees and fixtures',()=>{
  const g=new T.BufferGeometry(),ray=new T.Raycaster(V(0,0,0),V(0,-1,0));
  g.setAttribute('position',new T.Float32BufferAttribute(paving,3));
  const mesh=new T.Mesh(g);
  const trees=D.items.filter(([x,z,k])=>k<3&&x>12590&&x<12792&&z>3150&&z<3380)
    .map(([x,z])=>({x:x/10,z:z/10}));
  assert.ok(trees.some(t=>t.x===1263.1&&t.z===324.8)&&trees.some(t=>t.x===1262.4&&t.z===329.7));
  const all=[...trees,...items,...fixed];
  for(const {rows,half}of trails)for(const off of [-half+.027,-.161,0,.161,half-.027]){
    let last;
    for(let j=1;j<rows.length;j++)for(let k=0;k<7;k++){
      const a=rows[j-1].at(off),b=rows[j].at(off);
      const [x,z]=a.map((q,i)=>q+(b[i]-q)*(k+.5)/7);
      inside(x,z);
      assert.ok(!W.inside(two,x,z)&&!W.inside(three,x,z));
      assert.ok(parkClears({x,z,k:0})&&fernLift(x,z)>.1089);
      const y=ground(x,z)+parkLift(x,z,ground);
      if(last!=null)assert.ok(Math.abs(last-y)<.031);
      last=y;
      ray.ray.origin.set(x,27,z);
      const h=ray.intersectObject(mesh)[0]?.point.y;
      assert.ok(Math.abs(h-y)<.003,[x,z,h,y].join());
      if(Math.abs(off)>.162)continue;
      assert.ok(all.every(t=>Math.hypot(t.x-x,t.z-z)>.77));
      if(rows.at(-1).s-rows[j].s>.78)
        assert.ok(walls.every(w=>segmentDistance(x,z,w.slice(0,2),w.slice(2))>.67));
    }
  }
  mesh.material.dispose();g.dispose();
});
