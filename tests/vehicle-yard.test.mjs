import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {vehicleYardModel,vehicleYardMap,vehicleYardBlocked,vehicleYardLift,
  makeVehicleYard} from '../vehicle-yard.js';

W.setData(data);
W.prepRoads();
const D=vehicleYardModel(W.D),mesh={},tops=[],solids=[],spans=[],boxes=[];
const canopyLamps=[];
const plants=makeVehicleYard({...W,D,tops,canopyLamps,buf:key=>mesh[key]??=new W.Buf(),
  solid:(...q)=>solids.push(q),beam:(...q)=>spans.push(q),box:(...q)=>boxes.push(q)});
const lift=(x,z)=>vehicleYardLift(x,z,W.ground);
const distance=([u,v,w,d,r],x,z)=>{
  const a=Math.abs((x-u)*Math.cos(r)-(z-v)*Math.sin(r));
  const b=Math.abs((x-u)*Math.sin(r)+(z-v)*Math.cos(r));
  return Math.hypot(Math.max(0,a-w/2),Math.max(0,b-d/2));
};
test('additive yard defers to a newer parcel or road survey',()=>{
  const d=vehicleYardModel(data);
  assert.equal(d.buildings,data.buildings);
  assert.equal(vehicleYardModel(d),d);
  assert.deepEqual(makeVehicleYard({D:{}}),[]);
  for(const r of [329,332]){
    const newer={...data,roads:structuredClone(data.roads)};
    newer.roads[r][5][0]++;
    assert.equal(vehicleYardModel(newer),newer);
  }
  const surveyed={...data,buildings:[...data.buildings,d.vehicleYard.plan[0]]};
  assert.equal(vehicleYardModel(surveyed),surveyed);
});

test('two roof traces agree with plan, inside estate and clear of public streets',()=>{
  assert.equal(tops.length,2);
  const estate=W.pts(data.estate[0]);
  tops.forEach(({p,top,lo,floors,vehicleYard},i)=>{
    assert.ok(vehicleYard&&floors===1&&p.length>34&&top>lo+5);
    assert.deepEqual(p,W.pts(D.vehicleYard.plan[i][4]));
    for(const [x,z] of p){
      assert.ok(vehicleYardBlocked({x,z})&&W.inside(estate,x,z));
      assert.ok(W.roadGap(x,z)>10);
      assert.ok(!W.inside(tops[1-i].p,x,z));
    }
  });
  for(const [x,z,k] of data.items){
    const t={x:x/10,z:z/10,k};
    if(k>=3)assert.ok(!vehicleYardBlocked(t));
    if(vehicleYardMap.decks.some(q=>W.inside(q,t.x,t.z)))assert.ok(vehicleYardBlocked(t));
  }
});

test('uninterrupted aisle from Xueyuan Road under the east link',()=>{
  const route=[[220.9,-891.6],[205,-891.2],[182.76,-885.73],[129.27,-872.92],[80.65,-861.27]];
  for(let j=1;j<route.length;j++)for(let k=0;k<=100;k++){
    const [x,z]=route[j-1].map((a,i)=>a+(route[j][i]-a)*k/100);
    assert.ok(lift(x,z)>.07&&lift(x,z)<.13);
    assert.ok(solids.every(q=>distance(q,x,z)>3.5));
    assert.ok(plants.every(t=>Math.hypot(x-t.x,z-t.z)>3.5));
  }
  assert.equal(lift(224.8,-891.6),0);
  const vehicles=solids.filter(q=>q[2]>2&&q[3]>2);
  assert.equal(vehicles.length,7);
  for(const v of vehicles)for(const post of solids.filter(q=>q[2]<1))
    assert.ok(distance(v,...post)>.45);
  for(const [,a,b,w,h] of spans){
    assert.ok(w>0&&h>0&&a.distanceTo(b)>.005);
    for(const {x,y,z} of [a,b]){
      const clear=y-W.ground(x,z)-h*.5;
      assert.ok(clear<.5||clear>3.9);
    }
  }
});
test('finite, correctly wound triangles and terrain-contact paving',()=>{
  for(const [key,b] of Object.entries(mesh)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    for(let i=0;i<b.ni;i+=3){
      const [a,c,d]=b.I.subarray(i,i+3).map(k=>3*k),p=b.P;
      const n=a/3*4;
      const [x,y,z]=[0,1,2].map(k=>p[c+k]-p[a+k]);
      const [X,Y,Z]=[0,1,2].map(k=>p[d+k]-p[a+k]);
      const dot=(y*Z-z*Y)*b.N[n]+(z*X-x*Z)*b.N[n+1]+(x*Y-y*X)*b.N[n+2];
      assert.ok(dot>0);
    }
    if(key==='lane')for(let i=0;i<b.nv;i++){
      const [x,y,z]=b.P.subarray(i*3,i*3+3);
      assert.ok(y-W.ground(x,z)>.07&&y-W.ground(x,z)<.13);
    }
  }
  assert.ok(boxes.every(([,x,y,z,w,h,d])=>Number.isFinite(x+y+z)&&w>0&&h>0&&d>0));
});

test('the guide reaches the driveway without steering toward the car beyond it',async()=>{
  const {vehicleYardTrip}=await import('../hospital-ride.js');
  const route=vehicleYardTrip(W.roads);
  assert.equal(route.segments.at(-1).r,W.roads[332]);
  const end=route.point(route.length);
  assert.ok(Math.hypot(end[0]-225,end[1]+891.55)<.18);
  const parked=data.items.filter(([x,z,k])=>k===4&&x>=2210&&x<2230&&Math.abs(z/10-end[1])<7)
    .map(([,z])=>z/10).sort((a,b)=>a-b);
  assert.deepEqual(parked,[-897.9,-885.5]);
  for(let i=0;i<=120;i++){
    const position=route.length-i/10,aim=route.target(position);
    const [,z]=W.at(aim.r,aim.d),[,bikeZ]=route.point(position);
    assert.ok(z<=end[1]+1e-6);
    if(bikeZ+1.12<=parked[0]+2.6)assert.ok(Math.abs(z-parked[0])<aim.parkedReach);
    if(i<=20){
      assert.ok(aim.parkedReach>=3.1);
      assert.ok(parked.every(v=>Math.abs(z-v)>aim.parkedReach));
    }
  }
});

test('the north parking strip has grounded cars, a low curb and a clear service drive',()=>{
  const cars=plants.filter(t=>t.k===4);
  assert.equal(cars.length,18);
  for(const [i,c] of cars.entries()){
    assert.ok(vehicleYardBlocked({...c,k:1}));
    assert.ok(!vehicleYardBlocked(c)&&W.roadGap(c.x,c.z)>13);
    assert.ok(solids.every(s=>distance(s,c.x,c.z)>2.65));
    for(const other of cars.slice(0,i))assert.ok(Math.hypot(c.x-other.x,c.z-other.z)>2.8);
    for(const l of [-2.43,2.43])for(const w of [-1,1]){
      const x=c.x+l*Math.sin(c.s)+w*Math.cos(c.s),z=c.z+l*Math.cos(c.s)-w*Math.sin(c.s);
      assert.equal(lift(x,z),.078);
    }
  }
  const bulbs=boxes.filter(([m])=>m==='yardFluorescent');
  assert.equal(bulbs.length,21);
  assert.equal(canopyLamps.length,bulbs.length);
  for(const [i,[,x,y,z]] of bulbs.entries()){
    assert.deepEqual(canopyLamps[i],{x,z,h:y-W.ground(x,z)});
    assert.ok(canopyLamps[i].h>3.5&&canopyLamps[i].h<7);
  }
  assert.ok(W.night.some(([mat,power])=>mat===W.mats.yardFluorescent&&power>1));
});
