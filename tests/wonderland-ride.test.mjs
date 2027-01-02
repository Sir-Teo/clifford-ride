import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import * as W from '../world.js';
import {rideable} from '../navigation.js';
import {schoolDeckHeight} from '../school-garage.js';
import {wonderlandLook,wonderlandSpeed,wonderlandTrip,wonderlandView} from '../wonderland-ride.js';

W.setData(data);W.prepRoads();
const trip=wonderlandTrip(W.roads),road=W.roads[568];
const close=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,`${x} vs ${y}`);
const view=d=>wonderlandView(d,trip.length-d);
function rider(q){
  const [x,z,dx,dz]=W.at(road,q),side=road.w*.24;
  return {x:x-dz*side,z:z+dx*side,h:Math.atan2(dx,-dz)};
}

test('the westbound guide follows both bends of the one-way Hongfu Road carriageway',()=>{
  assert.ok(rideable(road)&&road.one===1);
  assert.equal(trip.turns.length,0);
  assert.equal(trip.length,185);
  assert.equal(wonderlandSpeed,2);
  assert.deepEqual(trip.course,[W.at(road,325).slice(0,2),road.p[3],road.p[4],W.at(road,510).slice(0,2)]);
  for(const {r,a,b,from,to,dir} of trip.segments){
    assert.equal(r,road);
    assert.equal(dir,1);
    assert.ok(a[0]>b[0]);
    close(to-from,Math.hypot(b[0]-a[0],b[1]-a[1]));
  }
  for(const stale of [null,{...road,w:8.5},{...road,one:0},{...road,n:'学院路'},
     {...road,c:5},{...road,p:road.p.toReversed()},{...road,p:road.p.with(3,[335,-609])}]){
    assert.equal(wonderlandTrip(W.roads.with(568,stale)),null);
  }
});

test('the right lane tracks the turns and leaves parked traffic clear of the steering target',()=>{
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x>2600&&x<4750&&z>=-6300&&z<=-5900);
  assert.ok(cars.length>10);
  for(let d=0;d<=trip.length;d+=.25){
    const bike=rider(325+d),aim=trip.target(d);
    close(trip.project(bike,d).position,d,.09);
    close(aim.d,325+d+6);
    for(const {x,z} of [bike,rider(aim.d)]){
      for(const [u,v,,s] of cars){
        const X=x-u/10,Z=z-v/10,c=Math.cos(s/100),r=Math.sin(s/100);
        assert.ok(Math.abs(X*r+Z*c)>=6.5||Math.abs(X*c-Z*r)>=2.1);
      }
    }
  }
});

test('the gaze stays forward of the shoulder, under the bridge and on the last corner sign',()=>{
  let last;
  for(let i=0;i<=trip.length*30;i++){
    const d=i/30,v=view(d);
    assert.ok(v.pan<=0&&v.pan> -Math.PI/2&&v.tilt>=.16&&v.tilt<.74);
    if(last)assert.ok(Math.hypot(v.pan-last.pan,v.tilt-last.tilt)*60<.18);
    last=v;
  }
  const wall=d=>{
    const {x,z,h}=rider(325+d);
    return x+(z+621)*Math.tan(h-view(d).pan);
  };
  close(wall(27),434,3);
  // Leave the red frame on the right as the view leads towards the bridge.
  close(wall(65),391,2);
  for(const d of [92,103]){
    const {x,z,h}=rider(325+d);
    const under=z+(x-353)/Math.tan(h-view(d).pan);
    assert.ok(under> -617&&under< -589);
  }
  assert.ok(view(103).tilt>view(92).tilt+.15);
  close(wall(117),339,4);
  close(wall(145),313,1);
  close(wall(157),301,1);
  for(let d=174;d<=trip.length;d+=.25)close(wall(d),272,.1);
});

function camera(hash){
  const {x,z,d,p,yaw,focus}=wonderlandLook(hash);
  const c=new PerspectiveCamera(62,1250/832,.1,9000),h=W.ground(x,z)+focus;
  c.position.set(x+d*Math.sin(yaw)*Math.cos(p),h+d*Math.sin(p),z+d*Math.cos(yaw)*Math.cos(p));
  c.lookAt(x,h,z);
  c.updateMatrixWorld();
  return c;
}
test('three street views sit outside the walls at the portal, crossing and food street',()=>{
  assert.equal(wonderlandLook('#wonderland'),undefined);
  assert.equal(wonderlandLook('#wonderland2'),undefined);
  const p=W.pts(data.buildings[925][4]);
  for(const [hash,point] of [['#shopfront',[313,33,-621]],['#southbridge',[353,33,-607]],['#westdrive',[272.8,35.9,-747]]]){
    const c=camera(hash),{x,y,z}=c.position;
    assert.ok(!W.inside(p,x,z));
    // 鸿福路 falls away east of the footbridge, below the crossing view.
    const rise=y-W.ground(x,z);
    assert.ok(rise>1.5&&rise<(hash==='#southbridge'?6.9:5.5),hash);
    const v=new Vector3(...point).project(c);
    assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))<.25&&v.z>0&&v.z<1);
  }
});

test('the school pitch aligns both goals and the far truss with the campus photograph',()=>{
  // Measurements at 1250 × 832. Preserve the camera projection, never
  // moving the mapped goals, towers or truss to imitate perspective.
  const c=camera('#schoolpitch'),deck=schoolDeckHeight(W.ground);
  const screen=(x,y,z)=>{
    const v=new Vector3(x,y,z).project(c);
    assert.ok(v.z>0&&v.z<1);
    return [(1+v.x)*625,(1-v.y)*416];
  };
  for(const [z,u,v,w] of [[-439,707,581,138],[-544,655,417,37]]){
    const [a,b]=screen(305.5,deck,z);
    close(a,u,6);close(b,v,6);
    close(screen(309.16,deck,z)[0]-screen(301.84,deck,z)[0],w,5);
  }
  const [a,b]=screen(353,35,-622);
  close(a,794,10);close(b,379,10);
});
