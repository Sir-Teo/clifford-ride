import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadFollower} from '../follower.js';
import {motorRoad,planJunction,resetTurns,turnSpeed,travel,turnFlash} from '../traffic-turns.js';

W.setData(data);
W.prepRoads();
const advance=roadFollower(W.roads);
const vehicle=(r,dir=1,bus=false)=>({r,d:dir===1?0:r.len,dir,bus,sp:bus?7:9});
const zero=()=>0;

test('approach the right turn from 学院路 and the left from 福荫路, then release the indicator on 绿怡南路',()=>{
  for(const [i,side] of [[192,-1],[9,1]])for(const bus of [false,true]){
    const f=vehicle(W.roads[i],-1,bus);
    resetTurns(f);
    turnSpeed(f,advance,zero);
    const plan=f.plan;
    assert.equal(plan.next.r.n,'绿怡南路');
    assert.equal(plan.side,side);
    f.d=plan.exit+30;
    assert.equal(turnFlash(f,.05),0);
    f.d-=21;
    const limit=turnSpeed(f,advance,zero);
    assert.ok(limit>plan.approach&&limit<f.sp);
    assert.equal(turnFlash(f,.05),side);
    for(let k=0;k<40;k++){
      assert.equal(turnSpeed(f,advance,()=>assert.fail('driver rolled again')),limit);
      assert.equal(f.plan,plan);
    }
    assert.ok(travel(f,9.1,advance,()=>.99));
    assert.equal(f.r,plan.next.r);
    assert.equal(f.dir,plan.next.dir);
    assert.ok(Math.abs(f.d-plan.next.d-.1*f.dir)<1e-6);
    assert.equal(turnFlash(f,.05),side);
    assert.ok(travel(f,8,advance,zero));
    assert.equal(turnFlash(f,.05),0);
  }
});

test('signals flash even at rest and never carry over to a respawn',()=>{
  for(const hz of [20,24,60]){
    const f=vehicle(W.roads[192],-1);
    resetTurns(f);
    turnSpeed(f,advance,zero);
    f.d=f.plan.exit+1;
    const lamps=Array.from({length:6*hz},()=>turnFlash(f,1/hz));
    const starts=lamps.filter((a,i)=>a&&(!i||!lamps[i-1]));
    assert.equal(starts.length,9);
    assert.ok(Math.abs(lamps.filter(Boolean).length-3*hz)<=1);
    resetTurns(f);
    assert.equal(f.flashTime,0);
    assert.equal(f.indicating,0);
    assert.equal(f.turn,null);
  }
});

test('follow each legal approach in the estate without crossing a one-way road backwards or leaving the survey length',()=>{
  let runs=0,turns=0,returning=0;
  for(const r of W.roads.filter(motorRoad))for(const dir of r.one?[1]:[1,-1]){
    for(const bus of [false,true]){
      if(bus&&r.w<6.4)continue;
      const f=vehicle(r,dir,bus);
      const random=W.rng(241+r.i*dir);
      const p=planJunction(f,advance,random);
      runs++;
      if(!p.next)continue;
      const q=p.next;
      assert.ok((p.exit-f.d)*dir>=0);
      assert.ok(q.d>=0&&q.d<=q.r.len&&(!bus||q.r.w>=6.4));
      assert.ok(!q.r.one||q.dir===1);
      const a=W.at(r,p.exit),b=W.at(q.r,q.d);
      assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.15);
      if(q.r===r&&q.dir!==dir){returning++;assert.equal(q.d,p.exit)}
      f.plan=p;
      if(p.side)turns++;
      assert.ok(travel(f,(p.exit-f.d)*dir,advance,random));
      assert.equal(f.r,q.r);
      assert.equal(f.d,q.d);
    }
  }
  assert.ok(runs>1000&&turns>300&&returning>50);
});
