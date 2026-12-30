import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import {laneTarget} from '../junction-path.js';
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

test('lane position and heading stay continuous through both sides of the crossing and the last metre of a dead end',()=>{
  let count=0,reversals=0;
  for(const r of W.roads.filter(motorRoad))for(const dir of r.one?[1]:[1,-1]){
    for(const bus of [false,true]){
      if(bus&&r.w<6.4)continue;
      const f=vehicle(r,dir,bus);
      resetTurns(f);
      const random=W.rng(241+r.i*dir);
      turnSpeed(f,advance,random);
      const p=f.plan;
      if(!p.next)continue;
      const epsilon=.00001;
      f.d=p.exit-dir*epsilon;
      const a=laneTarget(f);
      assert.ok(travel(f,2*epsilon,advance,random));
      const b=laneTarget(f);
      assert.ok(Math.hypot(b[0]-a[0],b[1]-a[1])<.001,'position on '+r.i);
      assert.ok(Math.hypot(b[2]-a[2],b[3]-a[3])<.001,'heading on '+r.i);
      if(p.wrap){
        // Count the whole intervening link up to the next turn.
        assert.equal(f.plan.before+f.plan.after,0);
        assert.equal(f.plan.next.r,f.r);
        const untilSeam=f.plan.exit-p.next.d;
        assert.ok(travel(f,untilSeam,advance,random));
        assert.equal(f.bend,p);
        assert.ok(p.after+f.plan.before<=untilSeam+f.plan.exit+1e-5);
      }else if(f.plan.next)assert.ok(p.after+f.plan.before<=Math.abs(f.plan.exit-p.next.d)+1e-5);
      if(p.r===p.next.r&&p.dir!==p.next.dir)reversals++;
      count++;
    }
  }
  assert.ok(count>1000&&reversals>50);
});

test('simulate each approach for 32 s including consecutive short links, reversals and hairpins',()=>{
  let worst=0,turns=0;
  for(const r of W.roads.filter(motorRoad))for(const dir of r.one?[1]:[-1,1]){
    const f=vehicle(r,dir),random=W.rng(241+r.i*dir);
    resetTurns(f);
    let previous=null,v=8;
    for(let frame=0;frame<640;frame++){
      const limit=Math.min(8,turnSpeed(f,advance,random));
      v+=Math.min(.12,Math.max(-.35,limit-v));
      const p=f.plan;
      if(!travel(f,v*.05,advance,random))break;
      if(p!==f.plan&&p.side)turns++;
      const q=laneTarget(f);
      if(previous)worst=Math.max(worst,Math.hypot(q[0]-previous[0],q[1]-previous[1]));
      previous=q;
    }
  }
  assert.ok(turns>450);
  assert.ok(worst<.8,'worst lane step '+worst);
});

test('the east fountain entrance stays on one curve through the loop seam',()=>{
  for(const bus of [false,true]){
    const f=vehicle(W.roads[458],1,bus);
    f.d=f.r.len-15;
    const straight=()=>.99;
    turnSpeed(f,advance,straight);
    const arc=f.plan;
    assert.ok(arc.wrap);
    assert.equal(arc.next.r,W.roads[455]);
    let crossed=false,prior=laneTarget(f);
    for(let j=0;j<270;j++){
      const d=f.d,r=f.r;
      assert.ok(travel(f,.1,advance,straight));
      const point=laneTarget(f);
      assert.ok(Math.hypot(point[0]-prior[0],point[1]-prior[1])<.18);
      if(r===f.r&&d>f.d){
        crossed=true;
        assert.equal(f.bend,arc);
        assert.ok(f.bend.origin<0);
      }
      prior=point;
    }
    assert.ok(crossed);
    assert.equal(f.bend,null);
  }
});

test('internal bends slow through traffic without rerolling the next junction',()=>{
  for(const [i,k] of [[461,1],[461,9],[458,8],[437,5],[687,4]]){
    const r=W.roads[i],at=r.L[k];
    for(const bus of [false,true]){
      const plan={r,dir:1,exit:r.len,side:0},f={r,bus,dir:1,plan};
      const limit=d=>turnSpeed(Object.assign(f,{d}),advance,()=>assert.fail('rerolled'));
      assert.ok(limit(at-12)>limit(at-5));
      assert.equal(limit(at),bus?3.1:3.8);
      assert.equal(limit(at+5),limit(at));
      assert.ok(limit(at+11)>limit(at));
      assert.equal(f.plan,plan);
    }
  }
});
