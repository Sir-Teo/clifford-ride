import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {lakeSites} from '../estate-annexes.js';
import {shoreCourtLift} from '../lake-court-plan.js';
import {serviceBlock} from '../lake-recreation.js';

W.setData(data);
W.prepRoads();

test('all six service thresholds clear the graded walk while the passage stays open',()=>{
  const mesh=new W.Buf(),boxes=[],solids=[];
  const blocks=lakeSites.filter(([x])=>x===530);
  for(const row of blocks)serviceBlock({...W,buf:()=>mesh,
    box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args)},...row);
  assert.deepEqual(solids,blocks);
  assert.equal(mesh.ni/3+boxes.length*12,378);
  const pulls=boxes.filter(([,x])=>x>532.6&&x<532.75);
  assert.equal(pulls.length,6);
  assert.equal(pulls.filter(([,x,y,z,w,h,d])=>d>h&&z===512.15).length,1);
  for(const [,x,,z,w] of pulls)assert.ok(x-w/2<532.647&&x+w/2<532.75);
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
