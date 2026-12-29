import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {ridgeClear,ridgeLift} from '../ridge-court.js';
import {ridgeTennis} from '../ridge-tennis.js';
import {ridgeVerge} from '../ridge-verge.js';

W.setData(data);
W.prepRoads();
const walls=[],posts=[],buffers={};
ridgeTennis({...W,mats:{cultureMesh:{}},walls,box:(...p)=>posts.push(p),buf:m=>buffers[m]??=new W.Buf()});

test('level court and sloped approach meet the walking surface',()=>{
  for(let z=208;z<=244;z++)for(let x=806;x<=824;x++){
    assert.equal(ridgeLift(x,z),.11);
    assert.ok(Math.abs(W.ground(x,z)-42.6)<.001);
  }
  for(const [k,b] of Object.entries(buffers)){
    assert.ok(b.P.subarray(0,3*b.nv).every(Number.isFinite));
    if(k!=='plain'&&k!=='pave')continue;
    for(let i=0;i<b.nv;i++){
      const [x,y,v]=b.P.subarray(3*i,3*i+3);
      const z=Math.round(v*1000)/1000; // Restore the Float32 path edge at 224.9.
      assert.ok(Math.abs(y-W.ground(x,z)-ridgeLift(x,z))<.021,[x,y,z].join());
    }
  }
  assert.equal(ridgeLift(800,224.8),0);
  assert.equal(ridgeLift(824.1,226),0);
  assert.equal(ridgeLift(800,226),.093);
});
test('net blocks the middle only, with clear runaround space at both ends',()=>{
  assert.deepEqual(walls,[[808.55,226,821.45,226]]);
  assert.equal(posts.length,2);
  assert.equal(buffers.cultureMesh.ni/3,16);
  const plants=data.items.filter(([x,z,k])=>k<3&&x>7800&&x<8400&&z>1900&&z<2600)
    .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
  assert.ok(plants.some(t=>ridgeLift(t.x,t.z)>0));
  ridgeVerge(plants,ridgeClear);
  assert.ok(plants.every(t=>!ridgeLift(t.x,t.z)));
  const count=Object.values(buffers).reduce((n,b)=>n+b.ni/3,12*posts.length);
  assert.ok(count<=126,String(count));
});
