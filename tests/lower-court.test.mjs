import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {rideStart} from '../ride-starts.js';
import {academyLift,academyWall} from '../academy-site.js';
import {makeLowerCourt,yardLanding} from '../lower-court.js';

W.setData(data);
W.prepRoads();
const [,floors,,,ring]=W.D.buildings[767];
const p=Array.from({length:ring.length/2},(_,i)=>[ring[2*i]/10,ring[2*i+1]/10]);
const lo=Math.max(...p.map(q=>W.ground(...q)))+.25,top=lo+3.6*floors+1;
const boxes=[],collisions=[],cells={},patches=[];
makeLowerCourt({
  buf:m=>cells[m]??=new W.Buf(),lin:W.lin,
  box(m,x,y,z,w,h,d,c,ry){
    assert.ok([x,y,z,w,h,d,ry].every(Number.isFinite)&&w>0&&h>0&&d>0);
    boxes.push({x,y,z,w,h,d,c,ry});
  },
  solid(x,z,w,d,ry){collisions.push({x,z,w,d,ry})},
  patch(x,z,X,Z,px,draw){
    patches.push([x,z,X,Z]);
    const op=(...a)=>assert.ok(a.every(Number.isFinite));
    draw({fillRect:op,beginPath:op,stroke:op,lineTo:op,moveTo:op,strokeRect:op},X-x,Z-z);
  }
},{p,lo,top,floors});

test('the lower court has four glazed sides with two open gallery levels',()=>{
  assert.equal(floors,3);
  assert.equal(W.D.academy.old.get(767)[1],4);
  assert.deepEqual(patches,[[294.8,-95.4,315.6,-71.4]]);
  assert.ok(!W.inside(p,305,-85));
  const {P,N,nv}=cells.foyer;
  const directions=new Set(),levels=new Set();
  for(let i=0;i<nv;i++){
    const [x,y,z]=P.subarray(i*3,i*3+3);
    assert.ok(x>=294.8&&x<=315.6&&z>=-95.4&&z<=-71.4&&y>lo&&y<top);
    levels.add(Math.floor((y-lo)/3.6));
    directions.add([N[i*4],N[i*4+2]].join());
  }
  assert.deepEqual([...levels].sort(),[0,1,2]);
  for(const dir of ['127,0','-127,0','0,127'])assert.ok(directions.has(dir));
  const arc=p.filter(([x,z])=>x>=294.8&&x<=315.6&&z>=-74.5&&z<=-71.4);
  assert.equal(arc.length,7);
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i],dx=b[0]-a[0],dz=b[1]-a[1],f=127/Math.hypot(dx,dz);
    assert.ok(academyWall(767,a,b)&&directions.has([Math.round(-dz*f),Math.round(dx*f)].join()));
  }
  assert.equal(boxes.filter(b=>b.w>12&&b.c==='#3eabb4').length,6);
});

test('covered paths have collisions but the central play area stays open',()=>{
  assert.ok(collisions.length>=18);
  for(const {x,z,w,d,ry} of collisions){
    assert.ok(!W.inside(p,x,z));
    const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry));
    assert.ok(x+(w*c+d*s)/2<297||x-(w*c+d*s)/2>313||
      z+(d*c+w*s)/2< -93||z-(d*c+w*s)/2> -76);
  }
  for(const b of boxes)assert.ok(b.y+b.h<=top+.01);
});

test('the ride stays on the paved strip between the two inner arcades',()=>{
  const {x,z,h}=rideStart('#yardride');
  for(let d=0;d<=14;d+=.25){
    const a=x+Math.sin(h)*d,b=z-Math.cos(h)*d;
    assert.equal(academyLift(a,b,W.ground),.081);
    assert.ok(!W.inside(p,a,b));
    for(const c of collisions)assert.ok(Math.hypot(a-c.x,b-c.z)>Math.hypot(c.w,c.d)/2+.6);
  }
});

test('the aerial Ride button can place a bike on the play yard clear of the arcade piers',()=>{
  const start=rideStart('#yardride');
  assert.ok(yardLanding(start.x,start.z));
  for(let x=294;x<=316;x+=.5)for(let z=-96;z<=-71;z+=.5){
    if(!yardLanding(x,z))continue;
    assert.equal(academyLift(x,z,W.ground),.081);
    assert.ok(!W.inside(p,x,z));
    for(const c of collisions)assert.ok(Math.hypot(x-c.x,z-c.z)>Math.hypot(c.w,c.d)/2+.6);
  }
  assert.ok(!yardLanding(295,-77)&&!yardLanding(312,-74.1));
});
