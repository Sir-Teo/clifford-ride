import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex,rideable} from '../navigation.js';
import {rideStart,districts} from '../ride-starts.js';
import {groundStart} from '../campus-grounds.js';
import {southViews,landmarkGroups,westViews,hongfuDetailViews,squareViews,villaViews,xueyuanViews,landmarkLook,landmarkViews,gardenNames,photoNames} from '../photo-views.js';
import {inJunction} from '../fuhua-junction.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

const streets=`maingate metrob ride18 turn18 fuyi fuhuaride jinshan hongfutunnel wonderland terminal club mingwang busyard office academy
    xueyuan xueyuannorth hospitalcrossing hospital hujing1 yard xiaofeng lakeside crescent estates culture yuxiu
    station mingdu huoli yuxian yuxiuclimb gymroad moonentry moonwalk breezeentry rainbowdrive tileclimb upperclimb fanentry hujing12 hu18 hujingrise elite serenity yuxiangate breeze yihu tianhuroad tianhu equ aqu fuxiang10 bqu fulin11 cqu fuhua22 hujing shanquan
    yueming haiqing yuzhengride kangyi kornville haojing haojingsouth yihugardens ride9`.split(/\s+/);

test('street bookmarks start on the road without a route, speed or camera override',()=>{
  for(const name of streets){
    const pose=rideStart('#'+name);
    assert.deepEqual(Object.keys(pose),['x','z','h'],name);
    const {x,z,h}=pose;
    assert([x,z,h].every(Number.isFinite));
    const road=nearRoad(x,z,rideable);
    assert.ok(road && road.e<1,name+' is no longer on a street');
  }
  for(const other of ['','#fuhua','#no2','#garden','#unknown','constructor','__proto__'])
    assert.equal(rideStart(other),null);
});

test('all named street starts appear once in the bilingual district picker',()=>{
  const seen=new Set();
  for(const [en,zh,rows] of districts){
    assert.ok(en&&zh&&rows.length);
    for(const [id,a,b] of rows){
      assert.ok(a&&b&&rideStart('#'+id),id);
      assert.ok(!seen.has(id),id);
      seen.add(id);
    }
  }
  assert.deepEqual(seen,new Set([...streets,'kywalk','lakebend','peakdrive','peakreturn','palmbank','firecourt','seventh','springbridge','hongfubridge','northgarage','clubdrive','mingduentry','estatesdrive','yuxiuentry','carelane','tenniscourt','hoopcourt','yuxianfield','coveredwalk','shelters','depotlane','huoliwalk','yardride','schoolcourt','lakewalk','brickride','parkride','kindergate','playride','hupangap','northbank','southcourt','sailwalk','westbank','lakeplaza','lakepier']));
});

test('the Fuhua start tracks the southbound arrow past both pedestrian refuges',()=>{
  const {x,z,h}=rideStart('#fuhuaride');
  const pos=Z=>x-(Z-z)*Math.tan(h);
  assert.equal(nearRoad(x,z).r.i,245);
  const leg=W.fuhuaJunction.legs.find(l=>l.road===245&&l.dir===1);
  assert.ok(leg.line-z>26&&leg.line-z<27&&Math.cos(h)<0);
  assert.ok(Math.abs(pos(-924)-594.56)<.25);
  for(let Z=z;Z<=-891;Z+=.25)assert.ok(inJunction(pos(Z),Z));
  // Left edge of each .526 m refuge plus the bike's .6 m collision radius.
  for(const Z of [leg.cross,-891.88]){
    const end=Z+4.37/2;
    assert.ok(pos(end)>593&&pos(end)+.6<596.42-.526/2);
  }
});

test('school, Lüyi Garden and villa photographs have nearby starts and the right eye heights',()=>{
  for(const [hash,view] of Object.entries({...xueyuanViews,...villaViews})){
    const [en,zh,start]=view,bike=groundStart(start)||rideStart(start);
    assert.equal(landmarkViews[hash],view);
    assert.ok(en&&zh&&bike&&!gardenNames[hash]&&!photoNames[hash]&&!rideStart(hash));
    const {x,z,yaw,p,d,focus,minHorizontalFov}=landmarkLook(hash,W.ground);
    const a=x+Math.sin(yaw)*Math.cos(p)*d,b=z+Math.cos(yaw)*Math.cos(p)*d;
    const height=W.ground(x,z)+focus+Math.sin(p)*d-W.ground(a,b);
    if(hash==='#southbend')assert.ok(Math.abs(height-23.35)<.01&&minHorizontalFov===69);
    else assert.ok(height>1.1&&height<2.8&&minHorizontalFov>46,hash+' height '+height);
    assert.ok(Math.hypot(a-bike.x,b-bike.z)<50,hash+' to '+start);
    assert.ok(!W.inWater(bike.x,bike.z));
  }
  const lawn=rideStart('#schoolcourt'),turn=rideStart('#turn18');
  assert.equal(lawn.z,-152.45);
  assert.ok(Math.sin(lawn.h)>.99&&Math.sin(turn.h)<-.99);
});

test('the Hongfu, yard and Huoli views hand off to distinct dry ride starts',()=>{
  for(const [hash,view] of Object.entries({...hongfuDetailViews,...squareViews})){
    const [en,zh,start]=view,bike=rideStart(start);
    assert.equal(landmarkViews[hash],view);
    assert.ok(en&&zh&&bike&&!gardenNames[hash]&&!photoNames[hash]&&!rideStart(hash));
    const {x,z,yaw,p,d,focus,fov}=landmarkLook(hash,W.ground,W.metroSite,W.tunnel);
    const a=x+Math.sin(yaw)*Math.cos(p)*d,b=z+Math.cos(yaw)*Math.cos(p)*d;
    const height=W.ground(x,z)+focus+Math.sin(p)*d;
    assert.ok(Number.isFinite(height)&&fov>=40&&fov<=66);
    assert.ok(!W.inWater(bike.x,bike.z),hash);
    if(start==='#hongfutunnel'){
      const s={'#buslanes':12,'#jetfans':150,'#hosecabinet':190}[hash];
      const q=W.tunnel.sample(s),offset=s===190?.31:0;
      assert.ok(Math.hypot(a-q.x+q.v*offset,b-q.z-q.u*offset)<.001);
      assert.ok(Math.abs(height-q.y-(s===190?1.55:1.65))<.001);
    }
    if(hash==='#oldentrance')assert.ok(a<251&&Math.abs(-yaw*180/Math.PI-81)<.01);
    if(hash==='#depotroofs')assert.ok(p>1.45&&height>130);
  }
});

test('western school views and both Mingdu signs lead to their local drive',()=>{
  const starts=new Set();
  for(const [hash,v] of Object.entries(westViews)){
    assert.equal(landmarkViews[hash],v);
    assert.ok(v[0]&&v[1]&&!rideStart(hash));
    const bike=rideStart(v[2]);
    starts.add(v[2]);
    const {x,z,yaw,p,d,focus}=landmarkLook(hash,W.ground);
    const a=x+Math.sin(yaw)*Math.cos(p)*d,b=z+Math.cos(yaw)*Math.cos(p)*d;
    const h=W.ground(x,z)+focus+Math.sin(p)*d-W.ground(a,b);
    assert.ok(Math.hypot(a-bike.x,b-bike.z)<93&&h>1&&h<6,hash+' '+h);
  }
  assert.deepEqual(starts,new Set(['#mingduentry','#estatesdrive','#yuxiuclimb','#yuxiuentry','#yuzhengride','#gymroad','#carelane']));
  assert.ok(rideStart('#mingduentry').z< -134);
});

test('the southwest views lead to a local start and all gallery choices are distinct in each language',()=>{
  const labels=[new Set(),new Set()];
  function check([en,zh]){
    for(const [i,text] of [en,zh].entries()){
      assert.ok(text&&!labels[i].has(text),text);
      labels[i].add(text);
    }
  }
  for(const group of [...landmarkGroups,...districts])check(group);
  for(const [,,rows] of districts)for(const [,en,zh] of rows)check([en,zh]);
  for(const group of [photoNames,gardenNames,...landmarkGroups.map(g=>g[2])])
    for(const label of Object.values(group))check(label);
  for(const [hash,[,,target]] of Object.entries(southViews)){
    const p=rideStart(target),view=landmarkLook(hash,W.ground);
    assert.ok(p&&view,hash);
    const {yaw,d}=view,span=d*Math.cos(view.p);
    const x=view.x+Math.sin(yaw)*span,z=view.z+Math.cos(yaw)*span;
    const height=W.ground(view.x,view.z)+view.focus+d*Math.sin(view.p)-W.ground(x,z);
    assert.ok(Math.hypot(p.x-x,p.z-z)<240,hash);
    assert.ok(height>1&&(hash==='#hiproofs'?height<50:height<6),hash+' '+height);
  }
});
