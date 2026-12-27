import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {MeshStandardMaterial,Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import {beach,islandShelter} from '../lake-island.js';

W.setData(data);W.prepRoads();
const [height,,holes]=W.D.water.find(q=>q[3]==='祈福湖');
const level=height/100,island=W.pts(holes[0]);
function draw(compact){
  const buffers={},feet=[],posts=[],lamps=[],items=[],night=[];
  beach({...W,compact,night,items,mats:{white:new MeshStandardMaterial()},
    buf:m=>buffers[m]??=new W.Buf(),V:(...p)=>new Vector3(...p),
    beam:(m,a,b,w)=>{
      if(w===.202)posts.push(a);
      assert.ok(a.distanceTo(b)>0);
    },
    solid:(x,z)=>feet.push([x,z]),
    at:(x,y,z)=>[x,y,z],
    put:(m,g,[x,y,z])=>assert.ok(!islandShelter(x,z,1)),
    box:(m,x,y,z,w,h,d)=>assert.ok(w>0&&d>0&&h>0),
    cyl:(m,x,y,z,r,h)=>{
      if(m==='islandLamp')lamps.push([x,y,z]);
      assert.ok(h>0&&r>0);
    }},level);
  return {buffers,feet,posts,lamps,items,night};
}

test('both roofs clear the grove and have uncullable supports inside the island',()=>{
  for(const compact of [true,false]){
    const {feet,posts,items,lamps,night,buffers:{tile}}=draw(compact);
    assert.equal(feet.length,10);
    assert.equal(posts.length,10);
    assert.equal(lamps.length,3);
    assert.equal(night[0][0].emissiveIntensity,0);
    for(const {x,y,z} of posts){
      assert.ok(W.inside(island,x,z)&&islandShelter(x,z));
      assert.ok(y>W.ground(x,z));
    }
    for(const {x,z} of items)assert.ok(!islandShelter(x,z,1));
    assert.equal(tile.nv,40);
    for(let i=0;i<tile.nv;i++){
      const [x,y,z]=tile.P.slice(i*3,i*3+3);
      assert.ok(islandShelter(x,z,.001)&&y>W.ground(x,z)+2);
    }
  }
});

test('the long east roof has a 4.62 metre ridge rising northward in plan',()=>{
  const {buffers:{tile}}=draw(true);
  const ridge=[];
  for(let i=0;i<tile.nv;i++){
    const [x,y,z]=tile.P.slice(i*3,i*3+3);
    if(x>400)ridge.push([x,y,z]);
  }
  const top=Math.max(...ridge.map(q=>q[1]));
  const end=ridge.filter(q=>q[1]===top).sort((p,q)=>p[0]-q[0]);
  const [x,,z]=end[0],[X,,Z]=end.at(-1);
  assert.ok(Math.abs(Math.hypot(X-x,Z-z)-4.62)<.001);
  assert.ok(Math.abs(Math.atan2(z-Z,X-x)-.209)<.001);
});
