import {test} from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {equSpeed,equTrip,equView} from '../equ-ride.js';

W.setData(data);
W.prepRoads();
const route=equTrip(W.roads);
const view=d=>equView(d,route.length-d);

test('翠湖 ride joins seven connected streets and approaches each crossing facing forward',()=>{
  assert.ok(Math.abs(route.length-998.904)<.01);
  assert.deepEqual([...new Set(route.segments.map(s=>s.r.i))],[679,681,675,682,651,192,678]);
  assert.deepEqual(route.turns.map(t=>t.name),['','翠湖二十三路','湖景径','翠湖二十五路','学院路','翠湖二十六路']);
  for(const t of route.turns)assert.ok(Math.abs(t.change)<1.58);
  for(const {from} of route.segments.slice(1)){
    for(let i=-8;i<=8;i++)assert.equal(view(from+i).pan,0);
    const [x,z]=route.point(from-.01),[X,Z]=route.point(from+.01);
    assert.ok(Math.hypot(X-x,Z-z)<=.02001);
  }
  // Refuse missing segments or a junction moved off its shared vertex.
  assert.equal(equTrip(W.roads.with(682,null)),null);
  const r=W.roads[651],p=r.p.with(1,[r.p[1][0]+1,r.p[1][1]]);
  assert.equal(equTrip(W.roads.with(651,{...r,p})),null);
});

test('slow glances settle on the notched villa south of 翠湖二十六路',()=>{
  assert.ok(equSpeed>1.8&&equSpeed<=2.1);
  let left=0,right=0;
  for(let d=0;d<route.length-.25;d+=.25){
    const a=route.point(d),b=route.point(d+.25);
    const p=view(d),q=view(d+.25);
    assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<=.25001);
    assert.ok(Math.abs(p.pan-q.pan)*4*equSpeed<.12);
    assert.ok(Math.abs(p.tilt-q.tilt)*4*equSpeed<.045);
    assert.ok(p.tilt>=0&&p.tilt<=.36);
    if(p.pan>.5)left++;
    if(p.pan<-.5)right++;
  }
  assert.ok(left>200&&right>200);
  assert.deepEqual(view(route.length-5),view(route.length));
  const {x,z}=route.finish;
  const street=route.segments.at(-1);
  const bearing=Math.atan2(529.75-x,z-337.7);
  assert.ok(Math.abs(street.heading-view(route.length).pan-bearing)<.1);
});
