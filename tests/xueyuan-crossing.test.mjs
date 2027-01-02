import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {xueyuanCrossing} from '../xueyuan-crossing.js';
import {approachSurface,schoolApproach} from '../school-approach.js';
import {rideStart} from '../ride-starts.js';
import {zebraCrossings} from '../tactile.js';

W.setData(data);
W.prepRoads();
const r=W.roads[192],y=W.roadY(r.c),[X,Z,tx,tz]=W.at(r,0);
const local=([x,h,z])=>[(x-X)*tx+(z-Z)*tz,(x-X)*tz-(z-Z)*tx,h];
function build(compact){
  const walls=[],signs=[],boxes=[],paint=new W.Buf();
  xueyuanCrossing({...W,walls,sign:(...p)=>signs.push(p),box:(...p)=>boxes.push(p),
    buf:name=>{assert.equal(name,'paint');return paint}},r,y,compact);
  return {paint,walls,signs,boxes};
}

for(const compact of [true,false])test('lane arrows, stop bar and solid to broken divider follow their road surfaces in '+(compact?'compact':'full'),()=>{
  const {paint}=build(compact),surface=approachSurface(W,r,y,compact);
  const points=Array.from({length:paint.nv},(_,i)=>local(paint.P.slice(3*i,3*i+3)));
  assert.ok(paint.ni/3<190);
  const check=([d,e,h])=>{
    if(e>0)assert.ok(d>16.5+.94&&d<46.5&&e>.30&&e<r.w/2-.25);
    else assert.ok(d>61.15&&d<64.05&&e> -2.83&&e< -1.95);
    const gap=h-surface(d,-e,0)[1];
    assert.ok(gap>.005&&gap<.019,'paint offset '+gap);
  };
  points.forEach(check);
  for(let i=0;i<paint.ni;i+=3){
    const [a,b,c]=paint.I.subarray(i,i+3);
    const [[d,e],[D,E],[t,v]]=[points[a],points[b],points[c]];
    assert.ok((D-d)*(v-e)>(E-e)*(t-d),'visible from above');
    check([0,1,2].map(k=>(points[a][k]+points[b][k]+points[c][k])/3));
  }
  assert.ok(points.some(([d,e])=>d<18&&e>5.2));
  assert.ok(points.some(([d,e])=>d>19.5&&d<20&&e<.94));
  assert.ok(points.some(([d,e])=>d>18&&d<18.4&&Math.abs(e-1.81)<.03));
  assert.ok(points.some(([d,e])=>d>44&&e>3));
  assert.ok(points.some(([d,e])=>d>18&&d<18.4&&Math.abs(e-3.944)<.03));
  assert.ok(points.some(([d,e])=>d>19.5&&d<20&&e>4.8));
  assert.ok(points.every(([d,e])=>Math.abs(d-19.5)>.425||e<4.91));
  const divider=points.filter(([d,e])=>d>17.8&&e>=3&&e<3.2);
  for(let i=18;i<33;i++)assert.ok(divider.some(([d])=>Math.abs(d-i)<.5));
  const south=points.filter(([d,e])=>e<0);
  assert.ok(south.some(([d,e])=>d>63.95&&Math.abs(e+2.39)<.02));
  assert.ok(south.some(([d,e])=>d<61.25&&Math.abs(e+2.39)<.14));
  assert.ok(south.some(([d,e])=>d>62.85&&e< -2.78));
});

test('portable sign ends at the first cone and the west billboard leaves the crossing clear',()=>{
  const {boxes,signs,walls}=build(true);
  const [crossing]=zebraCrossings(W.roads).get(r);
  const coneWalls=[];
  schoolApproach({...W,walls:coneWalls,buf:()=>new W.Buf()},r,y,true);
  const [x,z]=coneWalls[0];
  const [barrier,board]=walls;
  assert.ok(barrier[0]<x&&barrier[2]>x&&barrier[1]<z-.2&&barrier[1]>z-.5);
  assert.ok(boxes.some(([,a,,b,w,h])=>Math.abs(x-a)<.01&&b<z&&w>.5&&h>.4));
  for(const hash of ['#xueyuannorth','#xueyuan']){
    const start=rideStart(hash);
    const gap=Math.abs(start.x+(start.z-barrier[1])*Math.tan(start.h)-x);
    assert.ok(gap>2&&gap<3);
  }
  const [,a,,b,angle,w,h]=signs[0];
  const [,u,,v,yaw,,,art]=signs[1],calls=[];
  assert.ok(yaw===Math.PI&&Math.abs(u-x)<.04&&v<z-.23&&v>z-.5);
  art.draw(new Proxy({},{get:(o,k)=>(...a)=>calls.push([k,...a])}),96,86);
  assert.ok(calls.some(([k,x])=>k==='arc'&&x<48));
  assert.ok(calls.some(([k,x])=>k==='lineTo'&&x>48));
  // The skyline board stands behind the rounded corner, turned to the crossing.
  assert.ok(Math.abs(angle-1.9)<.01&&w>3&&h>1.8);
  const [x1,z1,x2,z2]=board;
  assert.ok(Math.hypot(x2-x1,z2-z1)>w&&Math.hypot((x1+x2)/2-a,(z1+z2)/2-b)<.3&&b> -577&&b< -574.5);
  for(const t of [0,.5,1])assert.ok(W.roadGap(x1+(x2-x1)*t,z1+(z2-z1)*t)>.3);
  // Every later wall is a board or post behind the same kerb.
  for(const [c,d,e,f] of walls.slice(2))assert.ok(Math.max(c,e)<230.3&&Math.max(d,f)< -577.6&&Math.min(d,f)> -579.6);
});
