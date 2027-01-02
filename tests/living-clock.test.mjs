import test from 'node:test';
import assert from 'node:assert/strict';
import {guangzhouTime,sunTimes,sunAt,lightAt,livingClock,clockText,weekend} from '../living-clock.js';
import {campusWalkers} from '../campus-life.js';
import {livingPlan,hourly,nextBus,busesNear,placeLevel,placeOf,arrivalRank,clothing,windowLevel} from '../living-plan.js';
import {week} from '../data/life-week.js';

const at=(iso)=>guangzhouTime(Date.parse(iso+'+08:00'));
const close=(a,b,by,what)=>assert.ok(Math.abs(a-b)<=by,`${what}: ${a} vs ${b}`);

test('the clock is Guangzhou time wherever the visitor is',()=>{
  const t=guangzhouTime(Date.UTC(2026,11,31,17,30));
  assert.deepEqual([t.year,t.month,t.date,t.weekday,t.hour],[2027,0,1,5,1.5]);
  assert.equal(weekend(at('2026-10-31T12:00')),true);
  assert.equal(weekend(at('2026-11-02T12:00')),false);
  assert.equal(clockText(7.999999),'07:59');
  assert.equal(clockText(24.5),'00:30');
});

test('sun times match the tables for Guangzhou within three minutes',()=>{
  for(const [day,rise,set] of [['2026-06-21',5+42/60,19+15/60],['2026-12-22',7+5/60,17+46/60],['2026-03-20',6+31/60,18+37/60]]){
    const s=sunTimes(at(day+'T12:00').day);
    close(s.rise,rise,.06,day+' sunrise');close(s.set,set,.06,day+' sunset');
  }
  const noon=at('2026-06-21T12:28');
  assert.ok(sunAt(noon).el>88);
  const west=sunAt(at('2026-06-21T17:00'));assert.ok(west.az>270&&west.az<295);
  const east=sunAt(at('2026-12-22T09:00'));assert.ok(east.az>115&&east.az<135&&east.el>15);
});

test('one of the three lights suits every hour of the year',()=>{
  const l=s=>lightAt(at(s));
  assert.deepEqual(['T03:00','T09:00','T17:20','T18:30','T22:00'].map(h=>l('2026-12-22'+h)),[2,0,1,2,2]);
  assert.deepEqual(['T05:50','T18:00','T18:50','T20:00'].map(h=>l('2026-06-21'+h)),[0,0,1,2]);
});

test('a chosen light holds its hour while minutes still pass',()=>{
  let ms=Date.parse('2026-05-12T03:00+08:00');
  const clock=livingClock({now:()=>ms});
  clock.choose(1);
  assert.equal(clock.read().hour,17.4);
  ms+=10*6e4;close(clock.read().hour,17.4+1/6,1e-9,'ten minutes on');
  ms+=3*36e5;assert.ok(clock.read().hour<17.9);
  clock.follow();close(clock.read().hour,6+1/6,1e-9,'real time');
});

test('every table covers a day or a year with levels from 0 to 1',()=>{
  const ok=(rows,n)=>rows.forEach(r=>{assert.equal(r.length,n);r.forEach(v=>assert.ok(v>=0&&v<=1))});
  for(const k of ['traffic','riders','walkers','parked'])ok(week[k],24);
  ok([...Object.values(week.bloom),week.birdsong,week.frogs,week.cicadas,week.crickets,week.cloud],12);
  assert.equal(week.climate.length,12);
  for(const rows of Object.values(week.places)){
    assert.equal(rows.length,2);
    for(const w of rows.flat())assert.ok(w[0]<w[1]&&w[1]<=w[2]&&w[2]<w[3]&&(w[4]??1)<=1);
  }
  assert.ok(hourly(week.traffic[0],23.5)>hourly(week.traffic[0],2));
  close(hourly([0,1,...Array(22).fill(0)],.5),.5,1e-9,'between hours');
});

test('weekday and weekend have their own shape',()=>{
  const school=at('2026-11-03T07:50'),sunday=at('2026-11-01T07:50');
  assert.equal(placeLevel('gate',school),1);
  assert.equal(placeLevel('gate',sunday),0);
  assert.equal(placeLevel('gate',at('2026-11-03T11:00')),0);
  assert.ok(livingPlan(school).traffic>livingPlan(sunday).traffic*2);
  assert.equal(placeLevel('dance',at('2026-11-03T20:00')),1);
  assert.equal(placeLevel('dance',school),0);
  assert.ok(placeLevel('market',school)>.9);
  // A window past midnight still counts after midnight.
  assert.ok(windowLevel(week.places.stop[0],.2)>0);
  assert.equal(windowLevel(week.places.stop[0],3),0);
});

test('rain and heat thin the pavements, roofs and school runs do not care',()=>{
  const t=at('2026-07-15T13:00'),dry=livingPlan(t,{temp:26}),hot=livingPlan(t,{temp:36}),wet=livingPlan(t,{temp:26,rain:1});
  assert.ok(hot.walkers<dry.walkers&&wet.walkers<dry.walkers*.5);
  assert.ok(wet.umbrellas>.5&&wet.places.track===0);
  const run=at('2026-07-15T07:50');
  assert.equal(livingPlan(run,{rain:1}).places.gate,1);
  assert.ok(clothing(10).jacket>.9&&clothing(30).jacket===0&&clothing(31).shorts===1);
});

test('buses keep to the timetable',()=>{
  assert.equal(nextBus({first:6,last:24,every:10},5.5),30);
  close(nextBus({first:6,last:24,every:10},12.05),7,1e-6,'seven minutes');
  assert.equal(nextBus({first:6,last:22,every:10},23),Infinity);
  assert.ok(nextBus(week.shuttle,.3)<=10);
  assert.equal(busesNear(week.shuttle,3),0);
  const day=livingPlan(at('2026-11-03T12:00')).buses,small=livingPlan(at('2026-11-03T03:00')).buses;
  assert.ok(day.shuttle>0&&day.city>0);
  assert.deepEqual([small.shuttle,small.city,small.wait],[0,0,180]);
});

test('the sound of the year: cicadas in May by day, frogs on summer nights',()=>{
  const s=x=>livingPlan(at(x)).sound;
  assert.ok(s('2026-05-20T13:00').cicadas>.5);
  assert.equal(s('2026-01-10T13:00').cicadas,0);
  assert.equal(s('2026-05-20T22:00').cicadas,0);
  assert.ok(s('2026-07-10T20:30').frogs>.3&&s('2026-07-10T12:00').frogs===0&&s('2026-01-10T20:30').frogs<.05);
  assert.ok(s('2026-04-10T06:45').birds>s('2026-04-10T13:00').birds*2);
  const b=livingPlan(at('2026-11-15T12:00')).bloom;
  assert.equal(b.bauhinia,1);assert.equal(b.kapok,0);
});

test('groups already in the game get a sensible place',()=>{
  assert.equal(placeOf({evening:true,area:'x'}),'study');
  assert.equal(placeOf({area:'track'}),'track');
  assert.equal(placeOf({area:'terminal'}),'shop');
  assert.equal(placeOf({area:'twelfthStop'}),'stop');
  assert.equal(placeOf({area:'canal'}),'lake');
  assert.equal(placeOf({deck:true}),'school');
});

test('everyone on the campus has a place in the plan, with or without a named area',()=>{
  for(const o of campusWalkers(()=>33,c=>c)){
    const rank=arrivalRank(o);
    assert.ok(rank>=0&&rank<.9,JSON.stringify(o.path));
    assert.equal(typeof placeOf(o.path),'string');
  }
});
