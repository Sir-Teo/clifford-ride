import test from 'node:test';
import assert from 'node:assert/strict';
import {living} from '../living.js';
import {liveWeather,readSky,typicalSky,weatherURL} from '../living-weather.js';
import {guangzhouTime} from '../living-clock.js';
import {busStopLimit,busStops,dwell} from '../bus-stops.js';
import {seasonMix,cicadaLoop,frogLoop} from '../living-sound.js';

const shelf=(start={})=>{const m=new Map(Object.entries(start));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),m}};
const ms=iso=>Date.parse(iso+'+08:00');
function world(iso,store=shelf(),ask){
  const w={at:ms(iso),light:0,lights:[],rain:null,plans:[],moved:0};
  const cars=Array.from({length:200},(_,i)=>({x:i*10,z:0}));
  w.cars=cars;w.player={x:0,z:0};
  w.l=living({cars,player:w.player,store,played:()=>'dad',light:()=>w.light,now:()=>w.at,ask,
    life:{setPlan:(...a)=>w.plans.push(a)},access:{outing(list){for(const t of list)t.out=!t.out;w.moved+=list.length}},
    setLight(i){w.light=i;w.lights.push(i)},setRain(on){w.rain=on}});
  return w;
}

test('a plain first visit runs on real time and a link keeps its light',()=>{
  const a=world('2026-11-03T22:00');
  assert.equal(a.l.begin('',false,false),2);assert.equal(a.l.live,true);
  const b=world('2026-11-03T22:00');
  assert.equal(b.l.begin('',true,false),0);assert.equal(b.l.live,false);
  assert.equal(b.l.cars(26),26);assert.equal(b.l.buses(1),2);
  const c=world('2026-11-03T22:00',shelf({'qf-clock':'now'}));
  assert.equal(c.l.begin('',true,true),0);assert.equal(c.l.begin('',true,false),2);
  assert.equal(world('2026-11-03T12:00').l.begin('night',true,false),2);
  assert.equal(world('2026-11-03T12:00').l.begin('now',true,true),0);
});

test('the day empties bays and roads, the night fills bays again',()=>{
  const w=world('2026-11-03T10:30');w.l.begin('now');w.l.refresh(true);
  const out=w.cars.filter(t=>t.out).length;
  assert.ok(out>50&&out<100,out);
  assert.ok(w.l.cars(26)<20);
  w.at=ms('2026-11-03T23:50');w.l.refresh();
  // Nothing within 140 m changes while the visitor stands there.
  assert.ok(w.cars.some(t=>t.out&&t.x<140)&&!w.cars.some(t=>t.out&&t.x>150));
  w.l.choose(0);
  assert.equal(w.cars.filter(t=>t.out).length,0);
  assert.equal(w.light,0);assert.equal(w.l.sun,null);
});

test('the sky is relit only when the sun has moved',()=>{
  const w=world('2026-11-03T10:00');w.l.begin('now');w.l.refresh(true);
  const n=w.lights.length;
  for(let i=0;i<10;i++){w.at+=3e4;w.l.tick(3)}
  assert.equal(w.lights.length,n);
  w.at+=36e5;w.l.tick(3);assert.equal(w.lights.length,n+1);
  w.at=ms('2026-11-03T20:00');w.l.tick(3);assert.equal(w.light,2);
});

test('no request leaves before the visitor agrees, and none says who asks',async()=>{
  const asked=[],store=shelf(),reply={current:{temperature_2m:24.4,precipitation:1.2,weather_code:61,cloud_cover:90}};
  const ask=async(url,o)=>{asked.push([url,o]);return {ok:true,status:200,json:async()=>reply}};
  const w=world('2026-11-03T10:00',store,ask);
  w.l.begin('now');w.l.refresh(true);w.l.tick(5);
  assert.equal(asked.length,0);assert.equal(w.rain,null);
  await w.l.weather.set(true);
  assert.equal(asked.length,1);
  const [url,o]=asked[0];
  assert.equal(url,weatherURL);assert.match(url,/latitude=22\.97&longitude=113\.33/);
  assert.deepEqual([o.credentials,o.referrerPolicy],['omit','no-referrer']);
  assert.equal(w.rain,true);assert.equal(w.l.sky.source,'live');
  w.at+=6e5;w.l.tick(5);await 0;assert.equal(asked.length,1,'cached for fifteen minutes');
  w.at+=6e5;w.l.tick(5);await 0;assert.equal(asked.length,2);
  w.l.weather.set(false);assert.equal(w.l.sky,null);
  const again=liveWeather({store,ask,now:()=>w.at});assert.equal(again.on,false);
});

test('a refusal or an outage falls back to the month and waits',async()=>{
  let n=0,now=ms('2026-06-15T15:00');
  const sky=liveWeather({store:shelf(),now:()=>now,ask:async()=>{n++;return {ok:false,status:429}}});
  await sky.set(true);
  assert.equal(sky.sky().source,'typical');
  now+=20*6e4;await sky.refresh();assert.equal(n,1);
  now+=45*6e4;await sky.refresh();assert.equal(n,2);
  const down=liveWeather({store:null,now:()=>now,ask:async()=>{throw new Error('offline')}});
  await down.set(true);assert.equal(down.sky().source,'typical');
  assert.equal(readSky({}),null);assert.equal(readSky({current:{temperature_2m:20,weather_code:3}}).rain,0);
});

test('typical weather is wet about as often as the climate says',()=>{
  const share=month=>{let wet=0,n=0;for(let d=1;d<29;d++)for(let y=2020;y<2040;y++)for(let h=0;h<24;h+=3){
    n++;wet+=typicalSky(guangzhouTime(Date.UTC(y,month,d,h-8))).rain>0}return wet/n};
  const june=share(5),december=share(11);
  assert.ok(june>.06&&june<.16,june);assert.ok(december<.05,december);
});

test('a bus stops beside a shelter on its right, waits and goes on',()=>{
  const [x,z]=busStops[4],f={x:x-3,z:z-60,h:0,v:7};
  // Heading +z, its right is towards -x.
  const other={...f,x:x+3};
  const run=b=>{let stood=0;for(let i=0;i<1200;i++){const lim=Math.min(7,busStopLimit(b,.05));b.v+=Math.max(-.35,Math.min(.12,lim-b.v));b.v=Math.max(0,b.v);b.z+=b.v*.05;if(b.v<.4)stood+=.05}return stood};
  const a=run({...f}),b=run(other);
  assert.ok(Math.max(a,b)>=dwell-.5&&Math.max(a,b)<dwell+4,`${a} ${b}`);
  assert.equal(Math.min(a,b),0);
  assert.ok(f.x<x);
});

test('summer sounds are bounded, silent out of season and start from nothing',()=>{
  for(const a of [cicadaLoop(8000,2),frogLoop(8000,3)]){
    assert.equal(Math.abs(a[0]),0);
    let peak=0;for(const v of a){assert.ok(Number.isFinite(v));peak=Math.max(peak,Math.abs(v))}
    assert.ok(peak>.05&&peak<1.2,peak);
  }
  assert.deepEqual(seasonMix({cover:1,water:1},undefined),[0,0]);
  assert.deepEqual(seasonMix({cover:1,water:1},{cicadas:0,frogs:0}),[0,0]);
});
