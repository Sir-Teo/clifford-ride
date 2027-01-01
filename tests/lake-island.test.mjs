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
    assert.equal(tile.nv,32);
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

test('the roof hips have no collapsed faces and the parasols face up and out',()=>{
  const {buffers:{tile,white}}=draw(false);
  assert.equal(tile.ni,12*3);
  assert.equal(white.ni,96*3);
  for(const {P,N,I,ni} of [tile,white])for(let i=0;i<ni;i+=3){
    const [a,b,c]=[I[i],I[i+1],I[i+2]].map(j=>new Vector3().fromArray(P,j*3));
    const n=new Vector3().fromArray(N,I[i]*4);
    assert.ok(b.sub(a).cross(c.sub(a)).normalize().dot(n)>126);
  }
});

test('the sand shares interior grid samples and retains both shoreline cuts',()=>{
  const {buffers:{plain:{P,I,nv,ni}}}=draw(true);
  assert.equal(ni/3,2187);
  assert.ok(nv<1800);
  const centre=[];
  for(let i=0;i<nv;i++)if(P[i*3]===340&&P[i*3+2]===555)centre.push(i);
  assert.equal(centre.length,1);
  assert.equal(I.subarray(0,ni).filter(j=>j===centre[0]).length,6);
});
