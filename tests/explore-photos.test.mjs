import {schoolDirectory} from '../school-directory.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogue} from '../explore-places.js';
import {photoStops} from '../explore-photos.js';
import {restoreMap} from '../map-snapshot.js';
import data from '../data/map.json' with {type:'json'};
import {landmarkGroups,landmarkViews,photoNames,gardenNames,photoLook} from '../photo-views.js';
import {gardenView,gardenLook} from '../garden-lane.js';
import {panOffset} from '../garden-pan.js';
import {rideStart} from '../ride-starts.js';
import {groundStart} from '../campus-grounds.js';
import {ridePoint} from '../explore-position.js';
import {roadIndex,rideable} from '../navigation.js';

const world=restoreMap(data);
const places=catalogue(world,data.pins);
const names={...photoNames,...gardenNames};
const photos=places.all.filter(p=>p.type==='photo');

test('free map locations follow the real 3D camera eyes, including frame zero of the pan',()=>{
  assert.deepEqual(photos.map(p=>p.photo).sort(),Object.keys(names).sort());
  assert.equal(photos.length,photoStops.length);
  for(const {x,z,photo,en,zh} of photos){
    assert.deepEqual([en,zh],names[photo]);
    const pose=photo==='#garden'?gardenView:gardenLook(photo)||photoLook(photo,()=>0);
    const {dx,dz}=photo==='#pan18'?panOffset(0):{dx:0,dz:0};
    const radius=pose.d*Math.cos(pose.p);
    const X=pose.x+dx+Math.sin(pose.yaw)*radius;
    const Z=pose.z+dz+Math.cos(pose.yaw)*radius;
    assert.ok(Math.hypot(X-x,Z-z)<.001,photo);
  }
});

test('both languages and direct bookmarks find every photo without displacing a named address',()=>{
  for(const p of photos){
    for(const query of [p.en,p.zh,p.photo])assert.ok(places.search(query).includes(p),query);
  }
  for(const query of ['photo views','照片','实景视角'])assert.deepEqual(places.search(query),photos);
  for(const [query,photo] of [
    ['balcony','#garden'],['No. 2 balcony','#garden'],['terrace','#terrace'],
    ['No. 2 gate','#no2'],['door','#portico'],['34395.mov','#pan18'],
    ['绿篱小径','#hedgewalk'],['晾衣阳台','#laundry'],['砖路','#brickwalk'],
    ['Photo 1','#lakeview'],['照片4','#tortoise']
  ])assert.equal(places.search(query)[0].photo,photo,query);
  for(const [query,photo,start,type] of [
    ['No. 2','#no2','#turn18','building'],['绿怡花园18街2号','#no2','#turn18','building'],
    ['18th Street','#pan18','#ride18','street'],['千色园','#tortoise','#parkride','poi'],
    ['Clifford Lake','#lakeview','#lakewalk','poi']
  ]){
    const first=places.search(query)[0];
    assert.deepEqual([first.photo,first.start,first.type],[photo,start,type],query);
  }
});

test('the camera and its bike use the same side of each block and the established park and lake paths',()=>{
  const {nearRoad}=roadIndex(world.roads);
  for(const p of photos){
    const start=rideStart(p.start)||ridePoint(world.roads,p.x,p.z,p.entrance);
    const distance=Math.hypot(start.x-p.x,start.z-p.z);
    if(p.photo==='#hedgewalk'||p.photo==='#laundry'){
      assert.ok(p.approximate);
      const hedge=p.photo==='#hedgewalk';
      assert.equal(start.r.n,hedge?'绿怡十七街':'绿怡十六街');
      assert.ok(Math.sin(start.h)>.99);
      if(hedge)assert.ok(distance<3);
      else{
        // The laundry camera stays south of the block. The bike belongs
        // outside its north entrance, on the eastbound side of the fitted
        // 十六街 carriageway. Keep it out of the oblique parking strip.
        assert.equal(start.r,world.roads[598]);
        assert.ok(Math.abs(start.x-p.x)<.001&&Math.abs(start.x+45.35)<3.3);
        assert.ok(Math.abs(start.z-(-498.6+.2*start.r.w))<.001);
        assert.ok(start.z< -488.5&&p.z> -473.2&&distance<36.1);
        const n=nearRoad(start.x,start.z,rideable);
        assert.equal(n.r,start.r);
        assert.ok(n.e< -1.35);
      }
    }else if(p.photo==='#lakeview'){
      assert.equal(p.start,'#lakewalk');
      assert.ok(distance<5);
    }else if(p.photo==='#tortoise'||p.photo==='#brickwalk'){
      assert.equal(p.start,p.photo==='#brickwalk'?'#brickride':'#parkride');
      assert.ok(distance<18);
    }else{
      assert.equal(p.start,'#turn18');
      assert.ok(distance<17&&Math.sin(start.h)<-.99);
      const n=nearRoad(start.x,start.z,rideable);
      assert.equal(n.r.n,'绿怡花园十八街');
      assert.ok(n.e<0);
    }
  }
});

test('the map indexes every gallery group, bilingual label, bookmark and ride start',()=>{
  assert.equal(places.cameras.size,photos.length+Object.keys(landmarkViews).length);
  assert.deepEqual(data.D.views.map(g=>g.slice(0,2)),landmarkGroups.map(g=>g.slice(0,2)));
  for(const [hash,[en,zh,start]] of Object.entries(landmarkViews)){
    const view=places.cameras.get(hash);
    assert.equal(view.type,'view');
    assert.deepEqual([view.en,view.zh,view.start],[en,zh,start]);
    assert.ok(rideStart(start)||groundStart(start),hash);
    assert.equal(places.search(hash)[0],view);
    for(const name of [en,zh])assert.ok(places.search(name).includes(view),name);
  }
  for(const name of ['双帆亭','Twin sails']){
    const p=places.search(name)[0];
    assert.deepEqual([p.photo,p.start],['#sails','#sailwalk']);
  }
  const {x,z}=places.cameras.get('#sails');
  assert.deepEqual([x,z],[370,790]);
});

test('the field and street photographs retain their campus entrances in map search',()=>{
  for(const [name,photo,id] of [['南弯道','#southbend','field'],['Gate 5','#gatefivefront','wicket']]){
    const p=places.search(name).find(p=>p.photo===photo);
    assert.equal(p.start,'#campus/'+id);
    assert.equal(groundStart(p.start).id,id);
  }
});

test('school searches start on the lawn without redirecting the field cameras',()=>{
  for(const q of ['祈福英语实验学校','Clifford School','祈福英校']){
    const p=places.search(q)[0];
    assert.equal(p.start,'#walkschool',q);assert.equal(p.tour,undefined);
    assert.ok(!p.photo);
  }
  for(const id of ['#upperschool','#lowerschool','#schoolgate','#administration']){
    const p=places.cameras.get(id);
    assert.equal(p.photo,id);assert.equal(p.tour,undefined);
  }
});

test('indoor destinations without mapped entrances share the school pin and leave ride starts and photo stops alone',()=>{
  const school=places.search('祈福英语实验学校')[0];
  for(const [id,en,zh] of schoolDirectory){
    const hash='#school/'+id;
    for(const query of ['Clifford School '+en,'祈福英校'+zh,'祈福英语实验学校'+zh,hash]){
      const room=places.search(query)[0];
      assert.equal(room?.tour,hash,query);
      assert.deepEqual([room.x,room.z],id==='well'?[304.5,-331.68]:[school.x,school.z]);
      assert.ok(!room.photo&&!room.start&&!places.labels.includes(room));
    }
  }
});
