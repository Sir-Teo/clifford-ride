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
  const y=deck.height(361,-476),cloth=new Buf(false);
  let seats=0,roofs=0;
  sportsDayBlocks((x,z,w,d,high)=>{
    assert.ok(x+w/2<edge&&x-w/2>357.86);
    assert.ok(z-d/2>court.z-court.d/2&&z+d/2<court.z+court.d/2);
    if(high)roofs++;
    else assert.ok(!deck.safe(x,z));
  });
  sportsDay({mats:{white:true},lin,buf:()=>cloth,
    box:(m,x,h,z,w,H)=>{
      assert.ok(x+w/2<edge&&h>=y);
      if(H===.044){seats++;assert.ok(!deck.safe(x,z))}
    },cyl:()=>{},beam:()=>{}},y);
  assert.equal(roofs,7);
  assert.equal(seats,42);
  assert.ok(cloth.ni>7*4*6);
  for(let i=0;i<cloth.nv;i++){
    const [x,h,z]=cloth.P.subarray(3*i,3*i+3);
    assert.ok(h>y+2&&h<y+3.1&&x<edge&&!deck.clear(x,z));
  }
});
