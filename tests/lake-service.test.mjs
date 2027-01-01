import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeSites} from '../estate-annexes.js';
import {shoreCourtLift} from '../lake-court-plan.js';
import {trimPanel} from '../detail.js';
import {serviceBlock} from '../lake-recreation.js';

W.setData(data);
W.prepRoads();

const blocks=lakeSites.filter(([x])=>x===530);
function build(mesh){
  const boxes=[],solids=[];
  for(const row of blocks)serviceBlock({...W,buf:()=>mesh,
    box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args)},...row);
  return {mesh,boxes,solids};
}

test('all six service thresholds clear the graded walk while the passage stays open',()=>{
  const {mesh,boxes,solids}=build(new W.Buf());
  assert.deepEqual(solids,blocks);
  assert.equal(mesh.ni/3+boxes.length*12,366);
  const sills=[];
  for(let i=0;i<mesh.nv;i++){
    if(mesh.N[4*i+1]!==127)continue;
    const [x,y,z]=mesh.P.slice(3*i,3*i+3);
    if(x<532.75)continue;
    const step=y-W.ground(x,z)-shoreCourtLift(x,z,W.ground);
    assert.ok(step>.04&&step<.14);
    sills.push(z);
  }
  assert.equal(sills.length,12);
  for(const [x,z,w,d] of solids)assert.ok(Math.abs(516.95-z)-d/2>1);
});

test('the street view retains jambs, thresholds, leaves and pulls with close trim hidden',()=>{
  class StreetBatch extends W.Buf{
    quad(...args){if(!trimPanel(...args))super.quad(...args)}
  }
  const {mesh:near}=build(new W.Buf()),{mesh:far}=build(new StreetBatch());
  assert.deepEqual(far.P.slice(0,far.nv*3),near.P.slice(0,near.nv*3));
  assert.deepEqual(far.I.slice(0,far.ni),near.I.slice(0,near.ni));
  for(const [,z] of blocks)for(const v of [-2.12,0,2.12]){
    const pulls=[];
    let jambs=0,leaf=0;
    for(let i=0;i<far.nv;i++){
      const [x,y,t]=far.P.slice(3*i,3*i+3);
      if(Math.abs(t-z-v)>.541||x<532.64)continue;
      if(Math.abs(x-532.725)<.0001&&far.N[i*4]===127)pulls.push(t);
      if(Math.abs(t-z-v)>.539){
        if(Math.abs(far.N[i*4+2])===127)jambs++;
        if(far.N[i*4]===127&&x<532.65)leaf++;
      }
    }
    assert.equal(jambs,8);
    assert.equal(leaf,4);
    assert.equal(pulls.length,4);
    assert.equal(Math.max(...pulls)-Math.min(...pulls)>.2,z<520&&v===0);
  }
});
