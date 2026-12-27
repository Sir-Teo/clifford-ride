import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import * as T from '../lib/three.module.min.js';
import {enterRamp,hongfuRoute,tunnelStep} from '../hongfu-route.js';
import {cutRamps} from '../hongfu-cut.js';

W.setData(data);W.prepRoads();
const route=W.tunnel;

test('the bore joins both OSM portals and clears the earth above the full roof',()=>{
  const {entry,exit,length,sample}=route;
  for(const [s,p] of [[entry,W.roads[267].p.at(-1)],[exit,W.roads[291].p[0]]]){
    const q=sample(s);
    assert.equal(q.x,p[0]);assert.equal(q.z,p[1]);
  }
  assert.ok(Math.abs(exit-entry-743.39)<.1);
  for(let s=0;s<=length;s+=.5){
    const q=sample(s);
    if(s>=entry&&s<=exit){
      assert.equal(enterRamp(route,q.x,q.z),undefined);
      for(const o of [-3.2,0,3.2])
        assert.ok(W.ground(q.x-o*q.v,q.z+o*q.u)>q.y+5.25,'cover at '+s);
    }else assert.ok(enterRamp(route,q.x,q.z));
    if(s>0)assert.ok(Math.abs(q.y-sample(s-.5).y)<.039);
  }
  const roads=data.roads.slice();
  roads[291]=roads[267];
  assert.equal(hongfuRoute({roads},W.ground),undefined);
});

test('a continuous ride follows the cut in either direction and leaves at grade',()=>{
  for(const dir of [1,-1]){
    const q=route.sample(dir===1?0:route.length);
    const bike={x:q.x-dir*q.u,z:q.z-dir*q.v,h:q.h+(dir===1?0:Math.PI),v:8};
    let travelled=0;
    for(let i=0;i<5100;i++){
      const x=bike.x+.2*Math.sin(bike.h),z=bike.z-.2*Math.cos(bike.h);
      const step=tunnelStep(route,bike,x,z,0,.025);
      if(!step&&bike.tunnel)break;
      if(!step){bike.x=x;bike.z=z;continue}
      [bike.x,bike.z,bike.tunnel]=step;
      assert.ok(Math.abs(bike.tunnel.o)<.36);
      travelled+=.2;
    }
    assert.ok(Math.abs(travelled-route.length)<1);
    const end=route.sample(dir===1?route.length:0);
    assert.ok(Math.hypot(bike.x-end.x,bike.z-end.z)<.25);
    assert.ok(Math.abs(bike.tunnel.y-W.ground(end.x,end.z)-.164)<.025);
  }
});

test('a cyclist on the street above cannot fall into the covered lane or enter through a wall',()=>{
  for(const s of [285,450,620]){
    const q=route.sample(s);
    assert.equal(tunnelStep(route,{v:5,h:0},q.x,q.z,0,.04),undefined);
  }
  const q=route.sample(50),x=q.x-4*q.v,z=q.z+4*q.u;
  const [X,Z,ramp]=tunnelStep(route,{v:5,h:0},x,z,1,.04);
  assert.equal(ramp,undefined);
  assert.ok(route.nearest(X,Z).o>4.1);
  const [u,v]=tunnelStep(route,{v:5,h:0,tunnel:q},x,z,1,.04);
  assert.ok(route.nearest(u,v).o<=2.521);
});

test('both terrain openings are clear, while the verges and roof retain their original elevation and UVs',()=>{
  const g=W.terrainGeometry(W.terr,W.box);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  function probe(s,o){
    const q=route.sample(s);
    ray.ray.origin.set(q.x-o*q.v,80,q.z+o*q.u);
    return ray.intersectObject(mesh)[0];
  }
  const before=[probe(66,4),probe(192,0),probe(903,-4)];
  cutRamps(g,route);
  for(const s of [1,25,65,99,843.5,867,913,949,969])
    for(const o of [-3,0,3])assert.equal(probe(s,o),undefined,'deck at '+s+', '+o);
  const after=[probe(66,4),probe(192,0),probe(903,-4)];
  before.forEach((v,i)=>{
    assert.ok(after[i].point.distanceTo(v.point)<.001);
    assert.ok(after[i].uv.distanceTo(v.uv)<.0001);
  });
});

test('Jinshan vehicles stay outside the northern parapet through the merge',()=>{
  const r=W.roads[188];
  let checked=0;
  for(let d=0;d<r.len;d+=.5){
    const [x,z,u,v]=W.at(r,d);
    for(const o of [r.w*.16,r.w*.3]){
      const side=route.jinshanOffset(r,z,o);
      const q=route.nearest(x-v*side,z+u*side);
      if(!q||q.s<=route.exit||q.along>.1)continue;
      checked++;
      assert.ok(q.o< -4.9,'station '+q.s+' offset '+q.o);
    }
  }
  assert.ok(checked>50);
});
