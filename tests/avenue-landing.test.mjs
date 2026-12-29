import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,roadLift} from '../navigation.js';
import {avenueLanding,landingLift} from '../avenue-landing.js';
import {avenueLift} from '../avenue-approach.js';

W.setData(data);
W.prepRoads();
const buffers={}, {roadH,nearRoad}=roadIndex(W.roads);
avenueLanding({ground:W.ground,buf:k=>buffers[k]??=new W.Buf()});
const surface=(x,z)=>avenueLift(x,z)||roadLift(roadH,x,z,W.roadY);

test('the north landing stays level across the gap between the crossing pads',()=>{
  const {pave}=buffers;
  assert.equal(pave.ni/3,120);
  for(let i=0;i<pave.nv*3;i+=3){
    const [x,h,z]=pave.P.subarray(i,i+3);
    assert.ok(nearRoad(x,z).e>.65);
    const level=.137+Math.min(1,(z-22.5)/1.75)*.116;
    assert.ok(Math.abs(h-W.ground(x,z)-level)<.001);
  }
  for(const offset of [-.45,0,.45]){
    let last=.26;
    for(let x=-134;x>-150.6;x-=.05){
      const z=27.22-.05*(x+134)+offset,y=surface(x,z);
      assert.ok(y>=.25&&Math.abs(y-last)<.01,[x,z,y].join());
      last=y;
    }
  }
  for(let z=22.5;z<29.85;z+=.05)
    assert.ok(Math.abs(surface(-142,z)-surface(-142,z-.05))<.008);
});

test('the nine flush joint lines are on 8 and clear the zebra and tactile paving',()=>{
  const {plain}=buffers;
  assert.equal(plain.ni/3,26);
  for(let i=0;i<plain.nv*3;i+=3){
    const [x,h,z]=plain.P.subarray(i,i+3);
    assert.ok(z>32&&z<35);
    assert.equal(landingLift(x,z),0);
    assert.ok(nearRoad(x,z,r=>r.i===8).e< -1);
    const gap=h-W.ground(x,z)-surface(x,z);
    assert.ok(gap>.005&&gap<.015);
  }
});
