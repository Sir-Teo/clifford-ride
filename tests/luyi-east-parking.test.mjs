import {clearTableParking} from '../luyi-tables.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {martVerge} from '../qianse-mart.js';
import {coveredScooter,bendParking,eastRows,eastParkingShift,luyiEastParking,gardenParking,lowerParking,eastDividers} from '../luyi-east-parking.js';
import {zebraCrossings} from '../tactile.js';
import {paintLanes,laneMarks} from '../road-markings.js';
import {laneTarget} from '../junction-path.js';
import {spatialHash,parkedAvoidance,seg,roadIndex,blocksTravelLane} from '../navigation.js';

W.setData(data);
W.prepRoads();
const r=W.roads[580],estate=W.pts(data.estate[0]);
const district=W.pts(data.zones.find(z=>z[0]==='祈福新邨绿怡居')[3]);
const cars=W.D.items.filter(([x,z,k])=>k===4&&x>930&&x<1200&&z> -2340&&z<800)
  .map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100,w:1.01,l:2.52}));

test('parallel cars fit the kerbs on 绿怡东路, clear of the turning mouths and the footway',()=>{
  assert.equal(cars.length,20);
  assert.equal(W.D.luyiEastCars.length,18);
  assert.ok(W.D.luyiEastCars.every(c=>W.D.items.includes(c)));
  assert.ok(eastRows(r)&&!eastRows({...r,w:8}));
  assert.equal(luyiEastParking(W.D),W.D);
  const stale={...data,roads:data.roads.with(580,data.roads[587])};
  assert.equal(luyiEastParking(stale),stale);
  const {roadH}=roadIndex(W.roads);
  for(const {x,z,k,s} of cars){
    assert.equal(k,4);
    assert.ok(!blocksTravelLane(x,z,roadH,s));
    for(const u of [-1.01,1.01])for(const v of [-2.5,2.5]){
      const X=x+u*Math.cos(s)+v*Math.sin(s),Z=z-u*Math.sin(s)+v*Math.cos(s);
      assert.ok(W.inside(estate,X,Z)&&W.inside(district,X,Z));
      const sides=roadH.get(X,Z);
      assert.ok(sides.some(([a,b,t])=>t===r&&seg(X,Z,a,b)[0]<4.5));
      for(const [a,b,t] of sides)if(t!==r)assert.ok(seg(X,Z,a,b)[0]>t.w/2+1);
    }
  }
});

test('thirty-two marked spaces leave the western house fronts open',()=>{
  assert.ok(!laneMarks(r).some(([a,b])=>a<633&&b>18));
  assert.ok(laneMarks({...r,i:-1}).some(([a,b])=>a<633&&b>18));
  for(const cols of [[[-4.5],[4.5]],[[-4.5],[0],[4.5]]]){
    const batch=new W.Buf(),paint=new W.Buf(),stations=[18,330];
    for(const d of stations)for(const [x] of cols)batch.v(x,0,d,0,1,0,x,d,1,1,1);
    paintLanes(()=>paint,r,{batch,first:0,stations,cols},[]);
    const ends=[new Set(),new Set()];
    for(let i=0;i<paint.nv;i++){
      const [x,y,d]=paint.P.subarray(i*3,i*3+3);
      assert.ok(Math.abs(x)>2.4&&Math.abs(x)<4.42&&Math.abs(y-.009)<.00001);
      ends[+(x>0)].add(Math.round(d*10)/10);
    }
    assert.equal(ends[0].size,6);
    assert.equal(ends[1].size,36);
    for(const d of ends[0])assert.ok(d<66&&ends[1].has(d));
    for(const {z,s} of cars)if(s===3.14||s===3.16)for(const edge of [-3.1,3.1])
      assert.ok(ends[1].has(Math.round((90.8-z+edge)*10)/10));
  }
});

const pair=gardenParking({roads:W.roads});
test('the covered saloon and hatch fit their painted bays south of the 577 path and crossing',()=>{
  assert.deepEqual(pair.map(t=>[t.k,t.parkModel,!!t.silverCover]),[[4,0,true],[4,2,false]]);
  assert.deepEqual(gardenParking({roads:W.roads.with(580,{...r,w:8})}),[]);
  const {roadH}=roadIndex(W.roads),marks=[];
  eastDividers((d,side)=>{if(side<0&&d>400&&d<520)marks.push(d)});
  assert.equal(marks.length,3);
  assert.ok(zebraCrossings(W.roads).get(r).includes(502.14));
  const path=W.roads[577].p;
  for(const [i,{x,z,s}] of pair.entries()){
    assert.ok(!blocksTravelLane(x,z,roadH,s)&&Math.cos(s)<-.99);
    for(const [j,d] of marks.slice(i,i+2).entries()){
      const [X,Z,u,v]=W.at(r,d);
      assert.ok(Math.abs((x-X)*v-(z-Z)*u-3.413)<.001);
      assert.ok(Math.abs((x-X)*u+(z-Z)*v-(j? -3.1:3.1))<.001);
      assert.ok(502.14-d>10);
    }
    for(const w of [-1.04,1.04])for(const l of [-2.52,2.52]){
      const X=x+w*Math.cos(s)+l*Math.sin(s),Z=z-w*Math.sin(s)+l*Math.cos(s);
      assert.ok(seg(X,Z,r.p[15],r.p[16])[0]<4.5);
      for(let k=1;k<path.length;k++)assert.ok(seg(X,Z,path[k-1],path[k])[0]>2.4);
    }
  }
});

// Signed gap on the best separating axis of the two oriented bodies.
function clearance(a,b){
  const x=a.x-b.x,z=a.z-b.z,u=Math.abs(Math.cos(a.s-b.s)),v=Math.abs(Math.sin(a.s-b.s));
  const gap=(p,q)=>Math.max(Math.abs(x*Math.cos(p.s)-z*Math.sin(p.s))-p.w-q.w*u-q.l*v,
    Math.abs(x*Math.sin(p.s)+z*Math.cos(p.s))-p.l-q.l*u-q.w*v);
  return Math.max(gap(a,b),gap(b,a));
}

const gardenRow=[...pair.map(c=>({...c,w:1.04,l:2.52})),...W.D.items
  .filter(([x,z,k])=>k===4&&x>940&&x<980&&z>=-4200&&z<=-3828)
  .map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100,w:1.01,l:2.52}))];
const bend=bendParking(r);
const upper=[...bend.map(c=>({...c,w:1.04,l:2.52})),...W.D.items
  .filter(([x,z,k])=>k===4&&x>940&&x<980&&z>=-4760&&z<=-4500)
  .map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100,w:1.01,l:2.52}))];
test('Fifteenth Street bay ends bracket a vacant space clear of the side street',()=>{
  const marks=[],{roadH}=roadIndex(W.roads);
  eastDividers((d,side)=>{if(side<0&&d>520)marks.push(d)});
  assert.equal(marks.length,4);
  assert.equal(upper.length,5);
  assert.deepEqual(bendParking({...r,w:8}),[]);
  for(const [i,c] of bend.entries()){
    const d=(marks[i*2]+marks[i*2+1])/2;
    const [x,z,u,v]=W.at(r,d);
    assert.ok(Math.hypot(c.x-x-v*3.413,c.z-z+u*3.413)<.001);
    assert.ok(!blocksTravelLane(c.x,c.z,roadH,c.s)&&Math.cos(c.s)>.99);
    for(const w of [-1.04,1.04])for(const l of [-2.52,2.52]){
      const X=c.x+w*Math.cos(c.s)+l*Math.sin(c.s),Z=c.z-w*Math.sin(c.s)+l*Math.cos(c.s);
      assert.ok(W.inside(estate,X,Z)&&seg(X,Z,r.p[16],r.p[17])[0]<4.5);
      for(const [a,b,t] of roadH.get(X,Z))if(t!==r)assert.ok(seg(X,Z,a,b)[0]>t.w/2+1);
    }
  }
});
const marketRow=lowerParking({roads:W.roads}).map(c=>({...c,w:1.04,l:2.52}));
for(const [x,z,k,a] of W.D.items)if(k===4&&x>940&&x<980&&z>-3050&&z<-2500)
  marketRow.push({x:x/10,z:z/10,k,s:a/100,w:1.04,l:2.52});
const scooters=[];
martVerge(scooters);
const bikes=scooters.map(c=>({...c,w:.39,l:.97}));
test('marked west bays preserve the bend and 579, five parked scooters stay separate',()=>{
  const ends=[],{roadH}=roadIndex(W.roads);
  eastDividers((d,side)=>{if(side<0&&d>345&&d<400)ends.push(+d.toFixed(1))});
  assert.deepEqual(ends,[347.9,354.1,360.3,366.5,383.8,390]);
  assert.equal(marketRow.length,2);
  assert.equal(bikes.length,5);
  for(const [i,c] of marketRow.entries()){
    assert.ok(!blocksTravelLane(c.x,c.z,roadH,c.s));
    const [x,z,u,v]=W.at(r,(ends[i+1]+ends[i+2])/2);
    assert.ok(Math.hypot(c.x-x-v*3.413,c.z-z+u*3.413)<.04);
    for(const w of [-c.w,c.w])for(const l of [-c.l,c.l]){
      const X=c.x+w*Math.cos(c.s)+l*Math.sin(c.s),Z=c.z-w*Math.sin(c.s)+l*Math.cos(c.s);
      assert.ok(W.inside(estate,X,Z)&&seg(X,Z,r.p[11],r.p[12])[0]<r.w/2);
      const p=W.roads[579].p;
      for(let k=1;k<p.length;k++)assert.ok(seg(X,Z,p[k-1],p[k])[0]>2.4);
    }
  }
  for(let i=1;i<bikes.length;i++)assert.ok(clearance(bikes[i],bikes[i-1])>0);
});
const covered={...coveredScooter,w:.42,l:.91};
const midRow=W.D.items.filter(([x,z,k])=>k===4&&x>940&&x<980&&z>=-3600&&z<=-3500)
  .map(([x,z,k,a])=>({x:x/10,z:z/10,k,s:a/100,w:1.01,l:2.52}));
for(const car of midRow)clearTableParking(car);
for(const [area,row,start,end] of [['southern',cars,0,346],['579',[...cars,...marketRow,...bikes],263,416],['578 to 576',[covered,...midRow,...gardenRow,...upper],402,590]])
test('opposing buses clear the '+area+' kerb row, including the steering lag at both ends',()=>{
  const things=spatialHash(8);
  for(const c of row)things.put(c.x-1.5,c.z-1.5,c.x+1.5,c.z+1.5,c);
  const dodge=parkedAvoidance(things,x=>x);
  function drive(dir,bus,speed){
    const steps=[],dt=1/30,k=1-Math.exp(-5*dt);
    let x,z,s;
    for(let d=dir>0?start:end;d>=start&&d<=end;d+=dir*dt*speed){
      const [lx,lz,u,v,cx,cz]=laneTarget({r,d,dir,plan:{}});
      const shift=eastParkingShift(cz,dir,bus);
      if(cz< -490||cz> -322&&cz< -286||cz>83)assert.equal(shift,0);
      if(cz< -322)assert.ok(dir<0||!shift);
      else if(cz< -244&&cz> -286){
        if(dir>0)assert.ok(shift<=0&&shift>=-.37&&(!shift||bus));
        else if(cz< -248)assert.ok(shift>=0&&shift<=(bus?1.18:.84));
        else assert.ok(shift<=0&&shift>=-.21&&(!shift||bus));
      }
      else if(cz< -244)assert.ok(shift<=0&&shift>=-.21&&(!shift||bus&&dir<0));
      const [X,Z]=dodge(lx+v*shift,lz-u*shift,u,v,cx,cz,bus?2.4:2.05);
      x??=X;z??=Z;
      assert.ok(Math.abs(k*((X-x)*v-(Z-z)*u))<.08);
      x+=k*(X-x);z+=k*(Z-z);
      const target=Math.atan2(u,v);
      s??=target;
      s+=k*Math.atan2(Math.sin(target-s),Math.cos(target-s));
      const body={x,z,s,w:bus?1.25:1.01,l:bus?5.3:2.5};
      for(const c of row)if(Math.abs(z-c.z)<10)assert.ok(clearance(body,c)>(bus?.14:.06));
      steps.push(body);
    }
    return steps;
  }
  for(const [bus,speed] of [[true,7],[true,3],[false,10]]){
    const north=drive(1,bus,speed),south=drive(-1,bus,speed);
    for(const a of north)for(const b of south)if(Math.abs(a.z-b.z)<12)
      assert.ok(clearance(a,b)>.38);
  }
});
