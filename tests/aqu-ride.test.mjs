import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {aquSigns,aquSpeed,aquTrip,aquView,fuxiangName} from '../aqu-ride.js';
W.setData(data);
W.prepRoads();

test('the two street corners are on opposite sides of the ride',()=>{
  const route=aquTrip(W.roads);
  assert.ok(Math.abs(route.length-865.465)<.01);
  assert.deepEqual([...new Set(route.segments.map(s=>s.r.i))],[251,48,703,698,259]);
  assert.deepEqual(route.turns.map(t=>t.name),['福宁路','福祥九街','福临路','福祥十街']);
  for(const t of route.turns)assert.equal(Math.abs(aquView(t.position,route.length-t.position).pan),0);
  for(const [i,[n,x,z]] of aquSigns.entries()){
    const [u,v]=route.point(i===0?0:route.length-1.3);
    assert.ok(Math.abs(x-u)<5);
    assert.ok(i===0?z-v>3.5:v-z>3.5);
    const r=W.roads[n===8?251:259];
    assert.equal(fuxiangName(r,x),n===8?'福祥八街':'福祥十街');
    assert.equal(fuxiangName(r,601),r.n);
  }
  for(let d=0;d<route.length-.25;d+=.25){
    const a=route.point(d),b=route.point(d+.25);
    const p=aquView(d,route.length-d),q=aquView(d+.25,route.length-d-.25);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.25001);
    assert.ok(Math.abs(p.pan-q.pan)*4*aquSpeed<.42);
    assert.ok(Math.abs(p.tilt-q.tilt)*4*aquSpeed<.12);
  }
});
