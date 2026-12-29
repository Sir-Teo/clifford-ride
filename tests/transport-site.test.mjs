import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {isTerminal,terminalTop,terminalBuses,terminalForecourt,stationWalk} from '../transport-site.js';
import {makeTransportSides,transportMedian,boardingPaint,metroBeds,terminalApproach} from '../transport-sides.js';
import {terminalTrip,terminalSpeed,terminalView,terminalLook} from '../transport-ride.js';
import {rideable,roadIndex} from '../navigation.js';

W.setData(data);W.prepRoads();
const building=W.D.buildings[38],p=W.pts(building[4]);
const t={p,top:terminalTop,lo:30.895},buses=terminalBuses(p,W.ground);
const close=(a,b,eps=1e-5)=>assert.ok(Math.abs(a-b)<eps,`${a} vs ${b}`);

test('the terminal is tied to the current four-storey outline',()=>{
  assert.ok(isTerminal(building));
  assert.equal(terminalTop,60.6);
  assert.equal(isTerminal(building.with(4,building[4].toReversed())),false);
  assert.equal(isTerminal(building.with(3,'')),false);
  assert.equal(isTerminal(undefined),false);
  assert.equal(data.buildings.filter(isTerminal).length,1);
});

test('the west and south bays fit a bus on both axles and leave traffic clear',()=>{
  assert.deepEqual(buses.map(b=>b.length),[2,1]);
  for(const [i,{x,y,z,pitch,heading:h}] of buses.flat().entries()){
    const [a,b]=p[i===0?0:2],u=i===0?9.6:i===1?83.5:53.5;
    const dx=Math.sin(h),dz=Math.cos(h);
    for(const d of [-3.05,3.05]){
      close(y+Math.tan(pitch)*d,W.ground(a-(u-d)*dx,b-(u-d)*dz)+.18);
    }
    for(const along of [-5.95,5.95])for(const side of [-1.28,1.28]){
      const q=[x+along*dx-side*dz,z+along*dz+side*dx];
      assert.ok(W.inside(p,...q)&&W.roadGap(...q)>.65);
    }
  }
});
test('both end walls have finite normals, positive dimensions and cleanly cut cladding',()=>{
  const B=new W.Buf(),mats=new Set(),boxes=[];
  makeTransportSides({...W,box:(...q)=>boxes.push(q),buf:m=>{mats.add(m);return B}},t);
  assert.ok(mats.has('stationGlass')&&boxes.length>100);
  for(const [,x,y,z,w,h,d,,angle] of boxes){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=terminalTop+.01);
  }
  assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
  for(let i=0;i<B.ni;i+=3){
    const [a,b,c]=Array.from(B.I.slice(i,i+3),j=>3*j),P=B.P;
    const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2];
    const X=P[c]-P[a],Y=P[c+1]-P[a+1],Z=P[c+2]-P[a+2];
    assert.ok(Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)>1e-7,`zero area triangle ${i/3}`);
  }
});
test('the hoop rail separates the lanes and keeps the lamps and retail tree row',()=>{
  const B=new W.Buf(),spans=[],supports=[];
  transportMedian({...W,buf:()=>B,solid:(...a)=>spans.push(a),box:(m,x,y,z,w,h,d)=>{
    if(h>1)supports.push([x,z]);
  }},t);
  assert.equal(spans.filter(q=>q[3]===.13).length,1);
  const stop=spans.filter(q=>q[3]===.28);
  assert.equal(stop.length,5);
  for(const [x,z,w,d,a] of stop)for(let i=0;i<=20;i++)for(const k of [-1,1]){
    const u=w*(i/20-.5),v=k*d*.5;
    assert.ok(W.roadGap(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a))>.15);
  }
  for(const [road,d,side] of [[722,20,1],[724,578,-1]]){
    const [x,z,tx,tz]=W.at(W.roads[road],d);
    const X=x+tz*5.45,Z=z-tx*5.45;
    const move=stationWalk(road,X,Z);
    assert.ok(move>.05&&move<1.3);
    const v=(Z+tx*move+892.8)*.932585-(X-tz*move-785.8)*.360951;
    assert.ok((9.68-v)*side>.82);
  }
  assert.equal(supports.length,28);
  for(const q of supports)assert.ok(W.roadGap(...q)>1.4);
  assert.ok(B.P.subarray(0,3*B.nv).every(Number.isFinite));
  const cut=W.D.items.filter(([x,z,k])=>terminalForecourt({x:x/10,z:z/10,k}));
  assert.ok(cut.length>16&&cut.length<38);
  assert.ok(cut.every(a=>[0,2,4].includes(a[2])));
  assert.ok(!terminalForecourt({x:812.9,z:-858.7,k:0}));
});
test('guided ride passes the link eastward and stops across from the entrance',()=>{
  const r=W.roads[724],trip=terminalTrip(W.roads);
  assert.ok(rideable(r));
  assert.equal(trip.length,69);
  assert.ok(trip.length/terminalSpeed>35&&trip.length/terminalSpeed<43);
  assert.equal(trip.segments[0].dir,1);
  for(const stale of [null,{...r,one:0},{...r,p:r.p.slice(1)},{...r,w:6}]){
    assert.equal(terminalTrip(W.roads.with(724,stale)),null);
  }
  let last;
  for(let i=0;i<=trip.length*60;i++){
    const {pan,tilt}=terminalView(i/60,trip.length-i/60);
    assert.ok(pan>0&&pan<2.52&&tilt<.78);
    if(last)assert.ok(Math.hypot(pan-last[0],tilt-last[1])*terminalSpeed<.008);
    last=[pan,tilt];
  }
  assert.ok(last[0]>1.49);
  for(const h of ['boarding','hotelwalk','trafficbridge','wonderland2']){
    const q=terminalLook('#'+h);
    assert.ok(Object.values(q).every(Number.isFinite));
    const x=q.x+Math.sin(q.yaw)*Math.cos(q.p)*q.d,z=q.z+Math.cos(q.yaw)*Math.cos(q.p)*q.d;
    assert.ok(!W.inside(p,x,z));
    assert.ok(W.ground(q.x,q.z)+q.focus+Math.sin(q.p)*q.d>W.ground(x,z)+.8,h);
  }
  assert.equal(terminalLook('#club'),undefined);
});
test('the Exit B low beds and hotel bollards clear the roads and the stair landing',()=>{
  const b=W.metroSite.portals.find(a=>a.ref==='B'),plants=[],bases=[],paving=new W.Buf();
  const env={...W,box(){},cyl(){},solid:(x,z)=>bases.push([x,z]),buf:()=>paving};
  metroBeds(env,b,plants);
  const c=Math.cos(b.angle),s=Math.sin(b.angle);
  for(const {x,z,k} of plants){
    assert.equal(k,2);
    assert.ok(Math.abs(c*(x-b.front[0])-s*(z-b.front[1]))>4.15);
    assert.ok(W.roadGap(x,z)>1.68);
  }
  assert.ok(plants.length>44&&paving.nv>60);
  terminalApproach(env,plants);
  assert.equal(bases.length,5);
  for(const q of bases)assert.ok(W.roadGap(...q)>.36);
  assert.equal(plants.at(-1).k,1);
  assert.ok(W.roadGap(plants.at(-1).x,plants.at(-1).z)>1.6);
});

test('the arrows, stripe ends and service covers follow the two road grades',()=>{
  const marks=new W.Buf(),covers=new W.Buf();
  boardingPaint({...W,buf:m=>m==='iron'?covers:marks},t);
  assert.ok(marks.nv>550);
  assert.equal(covers.nv,16);
  for(const batch of [marks,covers])for(let i=0;i<batch.nv;i++){
    const [x,y,z]=batch.P.subarray(3*i,3*i+3);
    close(y,W.ground(x,z)+.169,.0001);
    assert.ok(W.roadGap(x,z)<0,`road paint at ${x}, ${z}`);
  }
});

test('road 725 keeps the northbound lane clear at the estate boundary',()=>{
  const {nearRoad}=roadIndex(W.roads);
  const q=nearRoad(761.1,-997.7);
  assert.equal(q.r.i,725);
  assert.ok(q.e< -1.17);
  assert.equal(W.D.bays.some(([x,z])=>Math.hypot(x/10-761.1,z/10+997.7)<5),false);
  const removed=W.D.items.filter(([x,z,k])=>z< -9700&&terminalForecourt({x:x/10,z:z/10,k}));
  assert.deepEqual(removed,[[7611,-9977,4,307]]);
  assert.equal(terminalForecourt({x:762.6,z:-997.1,k:3}),false);
  assert.equal(terminalForecourt({x:761.1,z:-997.7,k:0}),false);
});
