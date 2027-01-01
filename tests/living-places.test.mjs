import test from 'node:test';
import assert from 'node:assert/strict';
import {livingPeople,spots,whereIs,hasRoutine} from '../living-places.js';
import {positionOnPath} from '../campus-life.js';
import {residents} from '../residents.js';
import {estateWalkers} from '../estate-life.js';
import {guangzhouTime} from '../living-clock.js';
import {livingPlan} from '../living-plan.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};

const at=iso=>guangzhouTime(Date.parse(iso+'+08:00'));
W.setData(data);
W.prepRoads();
const days=['2026-11-03','2026-11-07'];

test('everyone has a day, spends the small hours at home and sleeps',()=>{
  for(const r of residents){
    assert.ok(hasRoutine(r.id),r.id);
    for(const d of days)assert.equal(whereIs(r.id,at(d+'T02:00')).place,'home');
    const seen=new Set();
    for(let h=0;h<24;h+=.25)seen.add(whereIs(r.id,{...at(days[0]+'T00:00'),hour:h}).place);
    assert.ok(seen.size>=3,r.id);
  }
});

test('no two residents stand on one spot at the same minute',()=>{
  for(const d of days)for(let m=0;m<1440;m+=10){
    const t={...at(d+'T00:00'),hour:m/60},taken=new Map();
    for(const r of residents){
      const w=whereIs(r.id,t);
      if(!w.path)continue;
      assert.ok(!taken.has(w.path),`${r.id} and ${taken.get(w.path)} at ${w.place} ${m/60}`);
      taken.set(w.path,r.id);
    }
  }
});

test('rain sends people home unless they have to be out',()=>{
  const t=at('2026-11-03T20:00');
  assert.equal(whereIs('dance',t).place,'dance');
  assert.equal(whereIs('dance',t,1).place,'home');
  assert.equal(whereIs('mum',at('2026-11-03T07:50'),1).place,'gate');
  assert.equal(whereIs('kid',at('2026-11-03T09:00')).place,'school');
});

test('timed groups use ranks, places in the plan and finite positions',()=>{
  const people=estateWalkers(W.D,c=>c).filter(o=>o.path.area==='living'),plan=livingPlan(at('2026-11-03T20:00'));
  assert.equal(people.filter(o=>o.path.person).length,residents.length);
  for(const k of ['gate','pupils','market','dance','exercise'])assert.ok(people.some(o=>o.path.place===k),k);
  for(const o of people)if(!o.path.person){
    assert.ok(o.path.place in plan.places,o.path.place);
    assert.ok(o.path.rank>0&&o.path.rank<1);
  }
  const all=[...people.map(o=>o.path),...Object.values(spots).flatMap(s=>s.at??[])];
  for(const p of all)if(p.speed)for(const t of [0,3.3,77,901]){
    const q=positionOnPath(p,t,{});
    assert.ok([q.x,q.z,q.h].every(Number.isFinite));
  }
});

test('the dance square moves as one and never jumps',()=>{
  const row=estateWalkers(W.D,c=>c).map(o=>o.path).filter(p=>p.square).slice(0,4);
  let last;
  for(let t=0;t<12;t+=.05){
    const p=row.map(path=>({...positionOnPath(path,t,{})}));
    for(let i=1;i<p.length;i++)assert.ok(Math.abs((p[i].x-p[0].x)-(row[i].x-row[0].x))<1e-9&&p[i].h===p[0].h);
    if(last)assert.ok(Math.hypot(p[0].x-last.x,p[0].z-last.z)<.06);
    last=p[0];
  }
});

test('each square where people dance after dark has its own lamps',async()=>{
  const {danceLamps}=await import('../living-places.js');
  const D={estate:{},water:[[0,0,0,'祈福湖']]},lamps=danceLamps(D);
  for(const [x,z] of [[585.9,821.7],[119.4,-255.4]]){
    const near=lamps.map(l=>Math.hypot(l.x-x,l.z-z)).filter(d=>d<9);
    assert.equal(near.length,2);
    assert.ok(Math.min(...near)>3.5,'a post stands among the dancers');
  }
  assert.equal(danceLamps({}).length,0);
});
