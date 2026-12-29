import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {oldKangyiPlant} from '../kangyi-site.js';
import {kangyiTrees} from '../kangyi-trees.js';
import {villaCourtLift} from '../kornville-court.js';
import {eLaneFloor} from '../kornville-e-lane.js';

W.setData(data);
W.prepRoads();

test('the E apron faces up, follows the walk surface and ends inside the rail',()=>{
  let count=0;
  const mesh={quad(a,b,c,d,n){
    count++;
    const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);
    assert.ok(n[0]*(u[1]*v[2]-u[2]*v[1])+n[1]*(u[2]*v[0]-u[0]*v[2])+n[2]*(u[0]*v[1]-u[1]*v[0])>0);
    if(n[1])for(const [x,y,z] of [a,b,c,d]){
      const h=villaCourtLift(x,z);
      assert.ok(h>.11&&h<.14&&Math.abs(y-W.ground(x,z)-h)<.004);
    }
  }};
  eLaneFloor({ground:W.ground,buf:k=>{assert.equal(k,'lane');return mesh}});
  assert.equal(count,26);
  assert.deepEqual(W.roads[1101].p.at(-1),[-514.2,478.2]);
  assert.equal(villaCourtLift(-505,478.2),.116);
  assert.equal(villaCourtLift(-503.5,478.2),0);
  assert.equal(villaCourtLift(-505,480.2),0);
});

test('the three palms flank the lane and the broadleaf leaves the full drive clear',()=>{
  const plants=W.D.items.filter(t=>t[2]<3).map(([x,z,k])=>({x:x/10,z:z/10,k})).filter(t=>!oldKangyiPlant(t));
  plants.push(...kangyiTrees(W.D.kangyi.sites,W.roads));
  assert.deepEqual(plants.filter(p=>p.z<490&&villaCourtLift(p.x,p.z)>0),[]);
  assert.equal(plants.filter(p=>p.x>=-515.5&&p.x< -505&&p.z>481&&p.z<483&&p.k===1).length,3);
});
