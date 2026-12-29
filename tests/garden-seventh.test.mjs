import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import {broadHip} from '../garden-block.js';
import {seventhParking} from '../garden-seventh.js';
import {gardenRowGateX,gardenRowGateHalf} from '../garden-row-frontage.js';
import {villas} from '../garden-lane.js';
import data from '../data/world.json' with {type:'json'};
W.setData(data);W.prepRoads();

test('Seventh Street and the west lane leave both junctions and the paired gates clear',()=>{
  const cars=seventhParking(W.roads);
  assert.equal(cars.length,9);
  assert.deepEqual(seventhParking([]),[]);
  const doors=villas.flatMap(v=>v.quarters||[]).filter(g=>Math.abs(g.edge+68.5)<6);
  assert.equal(doors.length,16);
  for(const {x,z} of cars.slice(0,6)){
    assert.ok(x>145&&x<217&&z< -70&&z> -71);
    for(const g of doors.filter(g=>g.edge< -68.5)){
      const clearance=Math.abs(gardenRowGateX(g)-x)-gardenRowGateHalf(g);
      assert.ok(clearance>=2.3,[x,clearance]);
    }
  }
  for(const {x,z} of cars.slice(6))assert.ok(x<138&&x>137&&z> -91&&z< -74);
});

test('broad compact villas retain the individual roof patches, vents and paired collectors',()=>{
  const list=villas.filter(v=>v.quarters);
  const boxes=[],bufs={},env={buf:k=>bufs[k]??=new W.Buf(),box:(...a)=>boxes.push(a),lin:W.lin};
  assert.equal(list.length,28);
  for(const v of list)broadHip(env,v,20,v.width/2-.12,v.depth/2-.12,true);
  assert.equal(boxes.filter(a=>a[7]==='#455e83').length,10);
  assert.equal(boxes.filter(a=>a[7]==='#46575c').length,27);
  assert.equal(boxes.length,28*3+27*3+10*2);
  assert.equal(bufs.tile.nv,28*4*7);
});
