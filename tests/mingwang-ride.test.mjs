import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {rideable} from '../navigation.js';
import {mingwangTrip,mingwangSpeed,mingwangView} from '../mingwang-ride.js';

W.setData(data);
W.prepRoads();
const trip=mingwangTrip(W.roads),east=W.roads[437],west=W.roads[568];
const close=(x,y,t=1e-6)=>assert.ok(Math.abs(x-y)<t,`${x} vs ${y}`);
const view=d=>mingwangView(d,trip.length-d);
function rider(d){
  const segment=trip.segments.find(s=>s.to>=d);
  const [x,z]=trip.point(d),{heading:h,r}=segment;
  const shift=r.w*(r.one?.24:.2);
  return {x:x+shift*Math.cos(h),z:z+shift*Math.sin(h),yaw:h-view(d).pan};
}
test('Mingwang follows the paved eastern approach into the westbound Hongfu Road carriageway',()=>{
  assert.equal(mingwangSpeed,2.04);
  close(trip.length,261.638811);
  assert.ok(trip.length/mingwangSpeed<130);
  assert.deepEqual(trip.course,[W.at(east,102).slice(0,2),...east.p.slice(2,6),west.p[1],W.at(west,102).slice(0,2)]);
  assert.equal(trip.turns.length,1);
  const [turn]=trip.turns;
  assert.equal(turn.name,'鸿福路');
  assert.ok(turn.change>.69&&turn.change<.71);
  assert.deepEqual(trip.point(turn.position),west.p[0]);
  for(const s of trip.segments){
    assert.ok(rideable(s.r)&&s.dir===1);
    close(s.to-s.from,Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1]));
  }
  for(let d=0;d<trip.length;d+=.25){
    const [x,z]=trip.point(d);
    close(trip.project({x,z},d).position,d);
    const aim=trip.target(d);
    assert.equal(aim.r,d+6<turn.position?east:west);
    assert.equal(aim.dir,1);
  }
});

test('missing, shifted or reversed roads do not silently redirect the guide',()=>{
  for(const r of [east,west]){
    for(const bad of [null,{...r,w:r.w+.1},{...r,one:1-r.one},{...r,p:r.p.with(2,[1,1])}]){
      assert.equal(mingwangTrip(W.roads.with(r.i,bad)),null);
    }
  }
});

test('the nominal right lane and forward steering target clear parked cars on both roads',()=>{
  const cars=W.D.items.filter(([x,z,k])=>k===4&&x>=6500&&x<=8600&&z>=-7800&&z<=-5900);
  assert.ok(cars.length>0);
  for(let d=0;d<trip.length;d+=.25){
    const {r,d:q}=trip.target(d),[X,Z,tx,tz]=W.at(r,q),shift=r.w*(r.one?.24:.2);
    for(const {x,z} of [rider(d),{x:X-tz*shift,z:Z+tx*shift}]){
      for(const [u,v,,s] of cars){
        const a=x-u/10,b=z-v/10,cos=Math.cos(s/100),sin=Math.sin(s/100);
        // Include the full 6.5 m look-ahead used by app.js for parked cars.
        assert.ok(Math.abs(a*sin+b*cos)>=6.5||Math.abs(a*cos-b*sin)>=2.1);
      }
    }
  }
});

test('rightward glances frame towers 2–5 and the retail link, ending across from the podium',()=>{
  let previous;
  for(let d=0;d<trip.length;d+=.125){
    const v=view(d);
    assert.ok(v.pan<=0&&v.pan> -Math.PI/2&&v.tilt>=.15&&v.tilt<=.88);
    if(previous){
      assert.ok(Math.abs(v.pan-previous.pan)*8*mingwangSpeed<.25);
      assert.ok(Math.abs(v.tilt-previous.tilt)*8*mingwangSpeed<.15);
    }
    previous=v;
  }
  close(view(trip.turns[0].position).pan,0);
  for(const [d,i] of [[12,104],[53,105],[108,106],[trip.length-31,924]]){
    const {x,z,yaw}=rider(d),p=W.pts(W.D.buildings[i][4]);
    const axis=k=>p.map(q=>q[k]);
    const centre=k=>(Math.min(...axis(k))+Math.max(...axis(k)))/2;
    close(yaw,Math.atan2(centre(0)-x,z-centre(1)),.12);
    assert.ok(view(d).tilt>.75);
  }
  for(const [remaining,Z,X] of [[49,-646,730],[1,-632,666],[0,-632,666]]){
    const d=trip.length-remaining,{x,z,yaw}=rider(d);
    close(x+(z-Z)*Math.tan(yaw),X,1.5);
    assert.ok(view(d).tilt<.4);
  }
});
