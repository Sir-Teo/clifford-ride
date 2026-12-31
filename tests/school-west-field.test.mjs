import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {landmarkLook} from '../photo-views.js';
import {createDeck} from '../campus-deck.js';
import {schoolDeckHeight} from '../school-garage.js';
import {westField} from '../school-sports-panels.js';

W.setData(data);
W.prepRoads();
const deck=createDeck(W),level=schoolDeckHeight(W.ground);
const quads=[],pieces=[],casters=[];
westField({
  box:(m,x,y,z,w,h,d)=>pieces.push([x,y,z,w,d]),
  cyl:(m,x,y,z,r)=>pieces.push([x,y,z,2*r,2*r]),
  beam:(m,a,b)=>{for(const p of [a,b])pieces.push([...p.toArray(),.04,.04])},
  lin:W.lin,buf:m=>{
    if(m==='metal'){
      const wheel=[];
      casters.push(wheel);
      return {quad:(...q)=>wheel.push(q)};
    }
    assert.equal(m,'white');
    return {quad:(...q)=>quads.push(q)};
  }
},level);

test('the tall flag clears the screen and fits the sports day shot',()=>{
  const {x,z,yaw,p,d,fov,focus}=landmarkLook('#sports2019',W.ground);
  const aim=new Vector3(x,W.ground(x,z)+focus,z),camera=new PerspectiveCamera(fov,853/480,.05,1000);
  camera.position.set(Math.sin(yaw)*Math.cos(p),Math.sin(p),Math.cos(yaw)*Math.cos(p)).multiplyScalar(d).add(aim);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  const cloth=quads.flatMap(q=>q.slice(0,4));
  const uv=cloth.map(p=>new Vector3(...p).project(camera));
  assert.ok(uv.every(v=>Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z<1));
  assert.ok(Math.max(...uv.map(v=>v.x))-Math.min(...uv.map(v=>v.x))>.06);
  assert.ok(cloth.every(([,y])=>y>level+10.18));
  const staff=pieces.filter(([x,y])=>x<259&&y<level+10.18&&y>level+.23);
  assert.ok(staff.length&&staff.every(([x,,,w])=>x+w/2<252.5));
  assert.ok(quads.every(q=>Math.abs(Math.hypot(...q[4])-1)<.00001));
});

test('deck masks protect the cart and markers with open routes on both sides',()=>{
  assert.equal(pieces.filter(p=>p[3]===.31).length,12);
  for(const clear of [deck.safe,deck.clear]){
    for(const [x,y,z,w,d] of pieces)if(y<level+1.86){
      for(const s of [-1,1])for(const t of [-1,1])
        assert.ok(!clear(x+s*w*.49,z+t*d*.49),[x,z]);
    }
    for(let z=-491.5;z<-446;z+=.1)for(const x of [267.6,270.6])assert.ok(clear(x,z),[x,z]);
    for(let x=252.1;x<=273;x+=.1)for(const z of [-490.5,-491.5,-492.5])assert.ok(clear(x,z),[x,z]);
    for(let x=267;x<271;x+=.1)for(const z of [-487.9,-453,-448])assert.ok(clear(x,z),[x,z]);
  }
});

test('four trolley tyres meet the turf on flat treads inside the existing deck masks',()=>{
  assert.equal(casters.length,4);
  const centres=new Set();
  for(const wheel of casters){
    assert.equal(wheel.length,18);
    const tyre=wheel.slice(0,8),base=tyre.filter(q=>q.slice(0,4).every(p=>Math.abs(p[1]-level)<1e-6));
    assert.equal(base.length,1);
    const [a,,c]=base[0];
    centres.add([(a[0]+c[0])/2,(a[2]+c[2])/2].join());
    for(const [a,b,c,d,n] of wheel){
      const edge=p=>new Vector3(...p).sub(new Vector3(...a));
      assert.ok(edge(b).cross(edge(d)).normalize().dot(new Vector3(...n))>.999);
      for(const [x,y,z] of [a,b,c,d]){
        assert.ok(y>=level-1e-6&&y<=level+.21);
        assert.ok(!deck.safe(x,z)&&!deck.clear(x,z));
      }
    }
    assert.equal(wheel.filter(q=>q[2][1]>=level+.203).length,2);
  }
  assert.equal(centres.size,4);
});
