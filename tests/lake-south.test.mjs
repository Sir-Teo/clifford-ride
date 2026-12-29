import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {southClearing,sandCourt,southShore} from '../lake-south.js';
import {ringWalk} from '../lake-ring-walk.js';
import {rideStart} from '../ride-starts.js';
import {photoNames,gardenNames,northViews,lakeViews,landmarkLook} from '../photo-views.js';

W.setData(data);
function draw(compact){
  const site={compact,ground:W.ground,rng:W.rng,items:[],walls:[],posts:[],beams:[],
    V:(...v)=>new Vector3(...v),cyl(){},
    solid(x,z){site.posts.push([x,z])},
    beam(m,a,b,w,h){
      assert.ok(w>0&&h>0&&a.distanceTo(b)>0);
      site.beams.push({m,a,b});
    }};
  southShore(site,()=>{});
  return site;
}

test('the level ring has seven diagonal strips, an unbroken rim and an outer hedge',()=>{
  const {walls,items,beams,posts}=draw(true);
  assert.equal(walls.length,49);
  for(let i=0;i<48;i++){
    const [x,z,X,Z]=walls[i];
    assert.ok(Math.hypot(X-walls[(i+1)%48][0],Z-walls[(i+1)%48][1])<1e-8);
    assert.ok(Math.abs(Math.hypot(x-261.28,z-837.42)-8.74)<.001);
    assert.ok(southClearing(x,z,.01));
    assert.ok(!sandCourt(x,z));
  }
  const bands=new Set();
  const top=beams[1].a.y;
  for(let i=0;i<48;i++){
    assert.equal(beams[2*i+1].a.y,top);
    assert.ok(top>W.ground(walls[i][0],walls[i][1]));
  }
  for(const {a,b} of beams.slice(96,103)){
    for(const {x,y,z} of [a,b]){
      assert.ok(Math.hypot(x-261.28,z-837.42)<8.74);
      assert.ok(y>top);
      const lane=(x-261.28+z-837.42)*Math.SQRT1_2/1.86;
      assert.ok(Math.abs(lane-Math.round(lane))<.001);
      bands.add(Math.round(lane));
    }
  }
  assert.equal(bands.size,7);
  assert.ok(items.length>60);
  for(const {x,z} of items){
    assert.ok(Math.hypot(x-261.28,z-837.42)>9);
    assert.ok(!ringWalk(x,z,.65));
  }
  assert.equal(posts.length,5);
  for(const [x,z] of posts.slice(0,3))assert.ok(!ringWalk(x,z,.65));
  assert.deepEqual(items,draw(false).items);
});

test('the sand-court ride meets a sagging net between two padded posts',()=>{
  const {walls,posts,beams}=draw(false);
  const {x,z,h}=rideStart('#southcourt');
  const [a,b,c,d]=walls.at(-1);
  assert.deepEqual(posts.slice(3),[[a,b],[c,d]]);
  assert.equal(a,c);
  assert.equal(d-b,10);
  assert.ok(Math.abs(z-(b+d)/2)<.001&&h===Math.PI/2&&a-x>25);
  const tape=beams.filter(l=>l.m==='white');
  assert.equal(tape.length,24);
  assert.ok(Math.abs(tape[0].a.y-tape[12].a.y-.103)<1e-5);
  for(const {a,b} of tape){
    for(const p of [a,b]){
      assert.ok(sandCourt(p.x,p.z));
      const h=p.y-W.ground(p.x,p.z);
      assert.ok(h>1.3&&h<2.8);
    }
  }
});

test('all model views have distinct links, an eye above the shore or water and an accessible start',()=>{
  const names=new Set();
  for(const [id,[en,zh,hash]] of Object.entries(lakeViews)){
    assert.ok(!photoNames[id]&&!gardenNames[id]&&!northViews[id]&&!rideStart(id));
    for(const label of [en,zh]){
      assert.ok(label&&!names.has(label));
      names.add(label);
    }
    const start=rideStart(hash);
    assert.ok(start&&!W.inWater(start.x,start.z));
    const {x,z,p,yaw,d,focus,fov}=landmarkLook(id,W.ground);
    const X=x+Math.sin(yaw)*d*Math.cos(p),Z=z+Math.cos(yaw)*d*Math.cos(p);
    const y=W.ground(x,z)+focus+Math.sin(p)*d;
    assert.ok(y>W.ground(X,Z)+1.1&&(!W.inWater(X,Z)||y>19.41),id);
    assert.ok(fov>=35&&fov<=70);
  }
});
