import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {roadIndex} from '../navigation.js';
import {photoNames,gardenNames,northViews,northGroups,gateHospitalViews,hongfuViews,landmarkLook} from '../photo-views.js';
import {rideStart} from '../ride-starts.js';
import {fuyiLook} from '../fuyi-ride.js';
import {mingwangTrip} from '../mingwang-ride.js';
import {hospitalTrip} from '../hospital-ride.js';
import {clubLook} from '../club-ride.js';
import {officeLook} from '../office-site.js';
import {terminalLook,frontageName} from '../transport-ride.js';

W.setData(data);W.prepRoads();
const {nearRoad}=roadIndex(W.roads);

test('each northern stop has a unique bilingual photo entry and a nearby riding start',()=>{
  const keys=Object.keys(northViews);
  const route=hospitalTrip(W.roads);
  assert.deepEqual(keys,northGroups.flatMap(([,,views])=>Object.keys(views)));
  const labels=new Set();
  for(const hash of keys){
    const [en,zh,start]=northViews[hash];
    assert.ok(!photoNames[hash]&&!gardenNames[hash]&&!rideStart(hash));
    const bike=rideStart(start);
    assert.ok(en&&zh&&bike);
    assert.ok(!labels.has(en)&&!labels.has(zh));
    labels.add(en);labels.add(zh);
    const pose=landmarkLook(hash,W.ground,W.metroSite,W.tunnel)||officeLook(hash)||terminalLook(hash)||clubLook(hash)||fuyiLook(hash);
    assert.ok(pose,hash);
    const {x,z,yaw,p,d,focus}=pose;
    const X=x+d*Math.sin(yaw)*Math.cos(p),Z=z+d*Math.cos(yaw)*Math.cos(p);
    const eye=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(X,Z);
    if(hash==='#jinshanexit'||hash==='#guangtai'){
      const q=W.tunnel.sample(960);
      assert.equal(start,'#jinshan');
      assert.ok(Math.hypot(X-bike.x,Z-bike.z)<100,hash);
      if(hash==='#guangtai'){
        assert.ok(W.tunnel.motorway.inside(X,Z));
        assert.ok(Math.abs(eye-105)<.01&&p>1.4);
      }else{
        assert.ok(Math.hypot(X-q.x,Z-q.z)<.001);
        assert.ok(Math.abs(W.ground(x,z)+focus+d*Math.sin(p)-q.y-2.24)<1e-5);
      }
      continue;
    }
    if(hash==='#grandtunnel'||hash==='#tunnelbend'){
      const q=W.tunnel.nearest(X,Z);
      assert.equal(start,'#hongfutunnel');
      assert.ok(Math.abs(q.o)<1e-5&&Math.abs(q.along)<1e-5);
      assert.ok(Math.abs(W.ground(x,z)+focus+d*Math.sin(p)-q.y-1.65)<1e-5);
      continue;
    }
    if(start==='#hospital'){
      // The pool is at the far end of the same 197 m hospital ride.
      const distance=Math.hypot(X-bike.x,Z-bike.z);
      const [u,v]=route.point(Math.min(distance,route.length));
      assert.ok(Math.hypot(X-u,Z-v)<8,hash);
    }else if(start==='#mingwang'){
      // This court is on the Hongfu leg after the shopping street turns.
      const trip=mingwangTrip(W.roads);
      const [east,north]=trip.point(0);
      assert.ok(Math.hypot(east-bike.x,north-bike.z)<1.6); // Bike rides off the centreline.
      const [u,v]=trip.point(trip.length-44);
      assert.ok(Math.hypot(X-u,Z-v)<7,hash);
    }else assert.ok(Math.hypot(bike.x-X,bike.z-Z)<125,hash);
    if(landmarkLook(hash,W.ground,W.metroSite,W.tunnel)||fuyiLook(hash)||hash==='#convention')
      assert.ok(eye>1.25&&eye<3,hash+' '+eye);
  }
  assert.equal(landmarkLook('#exitb',W.ground),undefined);
});

test('use the nearby entrance for the riding HUD without renaming other road segments',()=>{
  const check=(x,z,lang)=>frontageName(nearRoad(x,z),x,z,lang,W.metroSite,true,W.D.office);
  for(const [id,label,local] of [['#metrob','Shiguanglu','B 出入口'],['#terminal','Traffic Center','巴士站台'],
    ['#office','Yingfu Road','祈福酒店']]){
    const {x,z}=rideStart(id);
    assert.equal(check(x,z,'en')[0],label);
    assert.equal(check(x,z,'zh')[1],local);
  }
  for(const [x,z] of [[796.79,-973.01],[792.8,-974.4],[794.9,-980.1]]){
    assert.deepEqual(check(x,z,'en'),['Shiguanglu','Metro · Exit B']);
    assert.deepEqual(check(x,z,'zh'),['市广路站','B 出入口']);
  }
  assert.equal(check(765,-992.6,'zh'),undefined);
  assert.equal(check(665,-906,'zh')[1],'祈福会展中心');
  assert.equal(check(535,-908,'en'),undefined);
  assert.equal(check(771,-921,'en'),undefined);
  assert.equal(frontageName({e:5,r:{i:721}},770,-973,'en',W.metroSite,true,true),undefined);
});

test('the Fuhua junction HUD stays on the through road across both one-way ribbons',()=>{
  const check=(x,z,lang='en')=>frontageName(nearRoad(x,z),x,z,lang,W.metroSite,true,W.D.office);
  const {x,z,h}=rideStart('#fuhuaride');
  const roadIds=new Set();
  for(let d=0;d<=73;d+=.25){
    const X=x+d*Math.sin(h),Z=z-d*Math.cos(h);
    roadIds.add(nearRoad(X,Z).r.i);
    assert.deepEqual(check(X,Z),['Fuhua Road','Yingfu Road junction']);
    assert.deepEqual(check(X,Z,'zh'),['福华路','迎福路口']);
  }
  assert.deepEqual(roadIds,new Set([245,333,724]));
  assert.deepEqual(check(582,-908),['Yingfu Road','Fuhua Road junction']);
  assert.deepEqual(check(625,-898,'zh'),['迎福路','福华路口']);
  assert.deepEqual(check(614,-928),['Fuhua Road','Side lane']);
  assert.deepEqual(check(617.6,-873,'zh'),['祈福俱乐部','出入口']);
  assert.deepEqual(check(597,-831),['Fuhua Road','Wonderland footbridge']);
  assert.equal(check(581,-882),undefined);
  assert.equal(frontageName(nearRoad(x,z),x,z,'zh',W.metroSite,true,false),undefined);
});

test('the western club view looks southwest past the fountain to the open canopy',()=>{
  const west=landmarkLook('#clubwest',W.ground),north=landmarkLook('#clubnorth',W.ground);
  // On a narrow phone the 94 degree vertical cap leaves a horizontal
  // half-angle of 25.8 degrees. Keep the water and entrance in frame.
  for(const [x,z] of [[633.9,-884.6],[645,-878]]){
    const bearing=Math.atan2(652-x,z+906);
    assert.ok(Math.abs(bearing-(Math.PI-west.yaw))<.45);
  }
  assert.ok(north.x-west.x>12&&north.z< -882);
});

test('gate lanes and hospital details preserve compass bearings and eye height on the grade',()=>{
  for(const [hash,X,Z,eye,az,up,fov,start] of [
    ['#gatecheck',-149.3,-539.8,1.74,168,3,66,'#maingate'],
    ['#gateexit',-129,-517.5,1.74,354,3,66,'#maingate'],
    ['#hospitalpool',-237,-765.7,1.61,209,13,64,'#hospital'],
    ['#hospitalarch',-377.7,-770,1.61,180,25,64,'#hospital']
  ]){
    const pose=landmarkLook(hash,W.ground);
    const {x,z,yaw,p,d,focus}=pose;
    const y=W.ground(x,z)+focus;
    assert.equal(gateHospitalViews[hash][2],start);
    assert.equal(pose.fov,fov);
    assert.ok(Math.abs(W.ground(X,Z)+eye-(y+d*Math.sin(p)))<1e-5);
    assert.ok(Math.abs(X-(x+d*Math.sin(yaw)*Math.cos(p)))<1e-5);
    assert.ok(Math.abs(Z-(z+d*Math.cos(yaw)*Math.cos(p)))<1e-5);
    assert.ok(Math.abs((Math.atan2(x-X,Z-z)*180/Math.PI+360)%360-az)<1e-5);
    assert.ok(Math.abs(-p*180/Math.PI-up)<1e-5);
  }
  for(const hash of ['#baodao','#fuyimarket','#fuyidrive'])assert.equal(gateHospitalViews[hash][2],'#fuyi');
});

test('Mingwang and Hongfu references hold the street eye above the road through each turn',()=>{
  const shots=[
    ['#shoplanding',832,-866,253,10,53,'#terminal'],
    ['#busbridge',825,-864,275,11,59,'#terminal'],
    ['#courtlink',729,-617,0,9,51,'#mingwang'],
    ['#foodstreet',304.9,-602.1,0,14,58,'#hongfutunnel'],
    ['#mallcorner',278,-600,336,10,58,'#hongfutunnel'],
    ['#schoolgate',400,-595,184,2,63,'#hongfutunnel'],
    ['#wonderpark',477,-607.9,0,14,66,'#wonderland']
  ];
  assert.deepEqual(Object.keys(hongfuViews),[...shots.map(s=>s[0]),'#grandtunnel','#tunnelbend']);
  assert.match(hongfuViews['#foodstreet'][1],/祈福食街/);
  for(const [hash,X,Z,heading,up,FOV,start] of shots){
    const {x,z,p,yaw,d,focus,fov}=landmarkLook(hash,W.ground);
    assert.equal(hongfuViews[hash][2],start);
    assert.equal(fov,FOV);
    assert.ok(Math.abs(W.ground(x,z)+focus+Math.sin(p)*d-W.ground(X,Z)-2.42)<1e-5);
    assert.ok(Math.hypot(x+d*Math.sin(yaw)*Math.cos(p)-X,z+d*Math.cos(yaw)*Math.cos(p)-Z)<1e-5);
    const bearing=Math.atan2(x-X,Z-z);
    assert.ok(Math.cos(bearing-heading*Math.PI/180)>.999999);
    assert.ok(Math.abs(-p*180/Math.PI-up)<1e-5);
  }
});

test('both tunnel viewpoints follow the ramp alignment and look towards the portal or chevrons',()=>{
  for(const [hash,s] of [['#grandtunnel',85],['#tunnelbend',207]]){
    assert.equal(landmarkLook(hash,W.ground,W.metroSite),undefined);
    const {yaw,p,d,fov}=landmarkLook(hash,W.ground,W.metroSite,W.tunnel);
    const q=W.tunnel.sample(s);
    assert.ok(Math.abs(yaw+q.h)<1e-6);
    const portal=hash==='#grandtunnel';
    assert.equal(W.tunnel.open(q),portal);
    if(portal)assert.ok(W.tunnel.entry-s>13&&W.tunnel.entry-s<16);
    const aim=W.tunnel.sample(portal?W.tunnel.entry:s+7);
    const side=portal?0:3.16;
    const dx=aim.x-q.x-side*aim.v,dz=aim.z-q.z+side*aim.u;
    const az=Math.atan2(dx,-dz),tilt=Math.atan2(aim.y+(portal?2.45:1.785)-q.y-1.65,Math.hypot(dx,dz));
    assert.ok(Math.abs(az+yaw)<.41&&Math.abs(tilt+p)<fov*Math.PI/360);
    assert.ok(Math.abs(aim.s-s-d)<4);
  }
});
