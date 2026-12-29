import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as W from '../world.js';
import {atClubWalk,clubBridgeWalk} from '../club-bridge-walk.js';
import {atWaterClub,waterClubLift} from '../water-club.js';

W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
W.prepRoads();
const solids=[],signs=[],panels=[],boxes=[];
const plants=clubBridgeWalk({
  ground:W.ground,lin:W.lin,solid:(...a)=>solids.push(a),sign:(...a)=>signs.push(a),
  buf:()=>({quad:(...args)=>panels.push(args.slice(0,4))}),
  cyl(){},box:(...a)=>boxes.push(a)
});

test('the bridge apron samples the terrain and follows each return at the clock',()=>{
  for(const [x,z] of [[623,-811.66],[630,-813.14],[633,-814.25]]){
    assert.ok(atClubWalk(x,z-.01));
    assert.ok(!atClubWalk(x,z+.01));
    assert.equal(waterClubLift(x,z-.01),.099);
    assert.equal(waterClubLift(x,z+.01),.074);
  }
  const granite=panels.filter(([[x],,,[u]])=>u-x>1);
  assert.ok(granite.length>200);
  for(const panel of granite)for(const [x,y,z] of panel){
    assert.ok(Math.abs(y-W.ground(x,z)-.099)<1e-6);
    assert.ok(W.roadGap(x,z)>0);
  }
  assert.ok(!atClubWalk(620,-830)&&!atClubWalk(630,-836));
});

test('palm beds frame the shelter, trees and parked cars leave the through walk clear',()=>{
  assert.equal(plants.length,2);
  for(const {x,z,k} of plants){
    assert.equal(k,1);
    assert.ok(W.roadGap(x,z)>2);
    assert.ok(solids.some(([u,v,w,d])=>u===x&&v===z&&w>1.8&&d>1.8));
  }
  for(const [x,z,k] of W.D.items){
    if(k<=4&&atClubWalk(x/10,z/10))assert.ok(atWaterClub({x:x/10,z:z/10,k}));
  }
  const bays=W.D.bays.filter(([x,z])=>x>=6217&&x<=6222&&z>=-8359&&z< -8120);
  assert.ok(bays.length>=3);
  for(const [x,z] of bays)assert.ok(atWaterClub({x:x/10,z:z/10,k:4}));
  assert.ok(!atWaterClub({x:621.9,z:-838.2,k:4}));
  for(const [x,z,w,d] of solids){
    for(const u of [623.67,628,632.58])assert.ok(Math.abs(u-x)>w/2+.34);
    assert.ok(W.roadGap(x,z)>w/2&&d>0);
  }
});

test('two lazy signs serve the B1 bays and the shelter stays below the truss',()=>{
  assert.equal(signs.length,2);
  assert.ok(signs.some(([s])=>s==='↓ B1'));
  for(const [,x,y,z,w,h,d] of boxes){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
    if(z-d/2<=-829.9&&x-w/2<635)assert.ok(y+h<36.93);
  }
  assert.ok(2*panels.length+12*boxes.length<1500);
});
