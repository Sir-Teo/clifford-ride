import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {photoNames,gardenNames,northViews,northLook} from '../photo-views.js';
import {rideStart} from '../ride-starts.js';
import {clubLook} from '../club-ride.js';
import {officeLook} from '../office-site.js';
import {terminalLook,frontageName} from '../transport-ride.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

test('each northern stop has a unique bilingual photo entry and a nearby riding start',()=>{
  const keys=Object.keys(northViews);
  assert.equal(keys.length,12);
  for(const hash of keys){
    const [en,zh,start]=northViews[hash];
    assert.ok(!photoNames[hash]&&!gardenNames[hash]&&!rideStart(hash));
    const bike=rideStart(start);
    assert.ok(en&&zh&&bike);
    const pose=northLook(hash,W.ground,W.metroSite)||officeLook(hash)||terminalLook(hash)||clubLook(hash);
    assert.ok(pose,hash);
    const {x,z,yaw,p,d,focus}=pose;
    const X=x+d*Math.sin(yaw)*Math.cos(p),Z=z+d*Math.cos(yaw)*Math.cos(p);
    const eye=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(X,Z);
    assert.ok(Math.hypot(bike.x-X,bike.z-Z)<125,hash);
    if(northLook(hash,W.ground,W.metroSite)||hash==='#convention')
      assert.ok(eye>1.25&&eye<3,hash+' '+eye);
  }
  assert.equal(northLook('#exitb',W.ground),undefined);
});

test('use the nearby entrance for the riding HUD without renaming other road segments',()=>{
  const check=(x,z,lang)=>frontageName(nearRoad(x,z),x,z,lang,W.metroSite,true,W.D.office);
  for(const [id,label,local] of [['#metrob','Shiguanglu','B 出入口'],['#terminal','Traffic Center','巴士站台'],
    ['#office','Yingfu Road','祈福酒店']]){
    const {x,z}=rideStart(id);
    assert.equal(check(x,z,'en')[0],label);
    assert.equal(check(x,z,'zh')[1],local);
  }
  assert.equal(check(665,-906,'zh')[1],'祈福会展中心');
  assert.equal(check(582,-908,'en'),undefined);
  assert.equal(check(771,-921,'en'),undefined);
  assert.equal(frontageName({e:5,r:{i:721}},770,-973,'en',W.metroSite,true,true),undefined);
});

test('the western club view looks southwest past the fountain to the open canopy',()=>{
  const west=northLook('#clubwest',W.ground),north=northLook('#clubnorth',W.ground);
  // On a narrow phone the 94 degree vertical cap leaves a horizontal
  // half-angle of 25.8 degrees. Keep the water and entrance in frame.
  for(const [x,z] of [[633.9,-884.6],[645,-878]]){
    const bearing=Math.atan2(652-x,z+906);
    assert.ok(Math.abs(bearing-(Math.PI-west.yaw))<.45);
  }
  assert.ok(north.x-west.x>12&&north.z< -882);
});
