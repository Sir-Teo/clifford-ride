import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {Buf,lin} from '../mesh-buffer.js';
import {createDeck} from '../campus-deck.js';
import {schoolSportsPlan} from '../school-sports.js';
import {sportsDay,sportsDayBlocks} from '../school-sports-day.js';

W.setData(data);
W.prepRoads();
const deck=createDeck(W);

test('the planter aisle and four-metre crossover stay clear of sports day equipment',()=>{
  for(const clear of [deck.safe,deck.clear]){
    for(let z=-490;z<=-465;z+=.05)assert.ok(clear(358.86,z),z);
    for(let x=358.35;x<=365;x+=.05)assert.ok(clear(x,-476),x);
  }
  for(const [n,s] of [[-490,-478],[-474,-465.5]]){
    for(let z=n+.05;z<s;z+=.05){
      assert.ok(deck.safe(361.07,z));
      assert.ok(!deck.clear(361.07,z));
    }
  }
  assert.ok(!deck.safe(361.07,-465.08));
});

test('frames, seats and cloth clear the painted court and stay on the deck',()=>{
  const court=schoolSportsPlan(data).courts.find(q=>q.east&&q.x<375&&q.z===-477.75);
  const edge=court.x-court.w/2;
  const y=deck.height(361,-476),cloth=new Buf(false),labels=new Buf(false);
  const cartons=[],cups=[];
  let seats=0,roofs=0;
  sportsDayBlocks((x,z,w,d,high)=>{
    assert.ok(x+w/2<edge&&x-w/2>357.86);
    assert.ok(z-d/2>court.z-court.d/2&&z+d/2<court.z+court.d/2);
    if(high)roofs++;
    else assert.ok(!deck.safe(x,z));
  });
  sportsDay({mats:{white:true},lin,buf:(m,x)=>x===361.07?cloth:labels,
    box:(m,x,h,z,w,H,d,c)=>{
      assert.ok(x+w/2<edge&&h>=y);
      if(H===.044){seats++;assert.ok(!deck.safe(x,z))}
      if(c==='#c39a6a')cartons.push({x,h:h+H,z,w,d});
    },cyl:(m,x,h,z,r,H,c,n,top)=>{
      if(c==='#9f3541'||H===.013)cups.push({x,h,z,r,H,top});
    },beam:()=>{}},y);
  assert.equal(roofs,7);
  assert.equal(seats,42);
  assert.ok(cloth.ni>7*4*6);
  for(let i=0;i<cloth.nv;i++){
    const [x,h,z]=cloth.P.subarray(3*i,3*i+3);
    assert.ok(h>y+2&&h<y+3.1&&x<edge&&!deck.clear(x,z));
  }
  for(let i=0;i<labels.nv;i++){
    const [x,h,z]=labels.P.subarray(3*i,3*i+3);
    assert.ok(h>y+.44&&h<y+.68&&!deck.safe(x,z)&&!deck.clear(x,z));
  }
  assert.equal(cups.length,4);
  const carton=cartons.find(c=>c.z===-479.5&&c.x<361);
  for(const i of [0,2]){
    const cup=cups[i],lid=cups[i+1];
    assert.ok(Math.abs(cup.h-carton.h)<1e-6);
    assert.ok(Math.abs(cup.x-carton.x)+lid.r<carton.w/2);
    assert.ok(Math.abs(cup.z-carton.z)+lid.r<carton.d/2);
    assert.ok(lid.r>cup.top&&Math.abs(lid.h-cup.h-cup.H)<1e-6);
  }
});

test('two placards and folded cloth fit existing planter and seat masks on the shared print sheet',()=>{
  const handles=[],patches=[],cells=new Set();
  const draw={mats:{white:true,sportsBoards:{}},lin,
    buf:(m,x,z)=>({quad:(a,b,c,d,n,uv)=>{
      if(m!=='sportsBoards')return;
      cells.add([x,z].join());
      patches.push({corners:[a,b,c,d],uv});
    }}),
    box(){},cyl(){},beam:(m,a,b)=>{if(a.x<358)handles.push([a,b])}};
  sportsDay(draw,0);
  assert.equal(cells.size,1);
  assert.equal(handles.length,2);
  assert.ok(handles[0][0].z< -483&&handles[1][0].z> -483);
  for(const ends of handles)for(const {x,y,z} of ends){
    assert.ok(x>=356.665&&x<=357.835&&y>.7&&y<1.2);
    assert.ok(!deck.safe(x,z)&&!deck.clear(x,z));
  }
  let pleats=0,prints=0;
  for(const {corners,uv} of patches){
    for(const [u,v] of uv)assert.ok(u>0&&u<1&&v>0&&v<120/750);
    const [x,h,z]=corners[0];
    if(x<358)prints++;
    else if(Math.abs(z+469.5)<1&&h>2)pleats++;
    else continue;
    for(const [X,,Z] of corners)assert.ok(!deck.safe(X,Z)&&!deck.clear(X,Z),[X,Z].join());
  }
  assert.ok(prints>=2&&pleats>=6);
  assert.ok(patches.length<=36);
});
