import assert from 'node:assert/strict';
import test from 'node:test';
import {streetStops} from '../campus-street.js';
import {campusStops,groundStart} from '../campus-grounds.js';
import {campusMapStart,lobby,atriumStops} from '../campus-map-start.js';
import {catalogue} from '../explore-places.js';
import {restoreMap} from '../map-snapshot.js';
import data from '../data/map.json' with {type:'json'};

test('every outdoor start is searchable in both languages without adding labels over the grounds',()=>{
  const places=catalogue(restoreMap(data),data.pins);
  for(const p of campusStops){
    const start='#campus/'+p.id;
    assert.equal(campusMapStart(p.x,p.z),p);
    const item=places.search(start)[0];
    assert.equal(item.start,start);
    assert.ok(!places.labels.includes(item));
    for(const query of ['Clifford School '+p.en,'祈福英校'+p.zh]){
      assert.ok(places.search(query).includes(item),query);
    }
  }
});

test('both notice cases lead to the same east-facing pavement start',()=>{
  const start='#xueyuan/notices';
  for(const z of [-124.01,-122.37]){
    const p=campusMapStart(247.65,z);
    assert.equal(p.start,start);
    assert.deepEqual(p,{...groundStart(start),start});
    assert.equal(p.h,Math.PI/2);
    assert.ok(p.x<246.98);
  }
});

test('both street names and the Chinese address find the same pavement bookmark',()=>{
  const places=catalogue(restoreMap(data),data.pins);
  for(const p of streetStops){
    const start='#xueyuan/'+p.id;
    assert.equal(groundStart(start),p);
    const item=places.search(start)[0];
    assert.equal(item.start,start);
    assert.ok(!places.labels.includes(item));
    for(const query of ['Xueyuan Road '+p.en,'College Road '+p.en,'学院路'+p.zh])
      assert.ok(places.search(query).includes(item),query);
  }
});

test('choose a dry landing for the pool, an aisle for seats and a court start above the garage',()=>{
  for(const [x,z,id] of [[357,-241,'pool'],[382,-231,'stand'],[387,-210,'poolwing'],
    [360,-193,'theatre'],[357,-199,'theatre'],[347,-339,'sideline'],[380,-368,'southcourts'],
    [276,-550,'northbend'],[265,-529,'startline'],[305,-562,'skipping'],
    [330,-541,'goal'],[353,-530,'sandpit'],[305,-497,'midfield'],[304,-476,'field'],[261,-507,'track'],[256,-458,'bleachers'],[353,-510,'jump'],
    [391,-565,'tennis'],[376,-427,'volleyball'],[387,-503,'courts'],[262,-277,'coaches'],
    [262,-217,'west'],[303,-239,'upperyard'],[301,-321,'international']]){
    assert.equal(campusMapStart(x,z)?.id,id,[x,z].join());
  }
  for(const [x,z] of [[413,-340],[235,-212],[240,-503],[397,60],[407,40],[309,80],[305,-591]]){
    assert.equal(campusMapStart(x,z),undefined);
  }
});

test('gatehouses, the upper walk and Gate 5 paving stay connected to their approaches',()=>{
  for(const [x,z,id] of [[252.5,-187,'northgate'],[252.5,-122,'southgate'],
    [307.65,-185,'upper'],[334,-296,'high'],[286,-307,'high'],[295,-304,'graduation'],[306,-296,'ascent'],[304,-309,'square'],[246,-299,'wicket'],
    [253.2,-302.27,'gatefive'],[263.64,-315.93,'gatefive'],[258.48,-301.66,'gatefive'],
    [262.15,-301.8,'gatefive']])
    assert.equal(campusMapStart(x,z)?.id,id,[x,z].join());
});

test('2D school walks retain every outdoor landing and stay off the driving graph',async()=>{
  const {roadIndex,segmentDistance}=await import('../navigation.js');
  const {mapBike}=await import('../map-bike.js');
  const world=restoreMap(data),{nearRoad}=roadIndex(world.mapRoads);
  const paths=world.mapRoads.filter(r=>r.campus);
  for(const site of [...campusStops,...streetStops]){
    const {x,z,h}=mapBike(world,nearRoad,site);
    assert.deepEqual([x,z,h],[site.x,site.z,site.h],site.id);
    assert.ok(paths.some(r=>r.campus===(streetStops.includes(site)?'xueyuan':site.id)&&r.p.some(([a,b])=>a===x&&b===z)),site.id);
  }
  for(const r of paths){
    assert.ok(r.foot&&!world.roads.includes(r));
    for(const p of [r.p,r.p.slice().reverse()]){
      const walker=mapBike(world,nearRoad,{x:p[0][0],z:p[0][1],h:0});
      for(const [x,z] of p.slice(1)){
        const dx=x-walker.x,dz=z-walker.z;
        walker.step(Math.hypot(dx,dz)/1.8,1,0,Math.atan2(dx,-dz));
        assert.ok(Math.hypot(x-walker.x,z-walker.z)<.001,r.campus);
      }
    }
  }
  // Both gates and the garage open onto Academy Road. The badminton
  // court is a separate loop surrounded by the secondary block.
  const meets=(a,b)=>a.p.some(([x,z])=>b.p.some((q,i)=>i&&segmentDistance(x,z,b.p[i-1],q)<.05));
  const connected=new Set([world.roads[192]]);
  for(const a of connected)for(const b of paths)if(!connected.has(b)&&
    (meets(a,b)||meets(b,a)||a.i===192&&b.p.some(([x,z])=>a.p.some((q,i)=>
      i&&segmentDistance(x,z,a.p[i-1],q)<a.w/2))))connected.add(b);
  assert.deepEqual(paths.filter(r=>!connected.has(r)).map(r=>r.campus),['upperyard']);
});

test('the pavement links cross on all three painted zebras and stop on each side of Gate 2',async()=>{
  const {at}=await import('../road-surface.js');
  const {segmentDistance,roadIndex}=await import('../navigation.js');
  const {mapBike}=await import('../map-bike.js');
  const world=restoreMap(data),{nearRoad}=roadIndex(world.mapRoads);
  const lines=world.mapRoads.filter(r=>r.campus);
  for(const d of [10.5,291.5,468.5]){
    const [x,z]=at(world.roads[192],d);
    assert.ok(lines.some(r=>r.p.some(([u,v],i)=>i&&u>x+5.5&&r.p[i-1][0]<x-5.5&&
      segmentDistance(x,z,r.p[i-1],[u,v])<.02)),d);
  }
  for(const [z,h] of [[71.4,Math.PI],[74.35,0]]){
    const walker=mapBike(world,nearRoad,{x:325,z,h});
    walker.step(3,1,0,h);
    assert.ok(Math.abs(walker.z-z)<.41&&Math.abs(walker.z-72.4)>.5,walker.z);
  }
});

test('the school and Fuyin Road stripes match the road heading and 3D stencil',async()=>{
  const {at}=await import('../road-surface.js');
  const {roads}=restoreMap(data);
  const paint=data.D.sitePlans.filter(([k,p])=>k==='zebra'&&p[0][0]>230);
  assert.equal(paint.length,6); // Gate 5 is painted separately.
  for(const [i,d,n] of [[192,10.5,11],[192,468.5,11],[4,343.6,10],[9,9.5,9],[9,roads[9].len-9.5,9]]){
    const [x,z,u,v]=at(roads[i],d);
    const [,bars]=paint.find(([,p])=>Math.hypot(p[0][0]-x,p[0][1]-z)<6);
    assert.equal(bars.length,n*2);
    bars.forEach(([a,b],j)=>{
      const offset=.55-roads[i].w/2+.95*Math.floor(j/2),end=j%2?1.6:-1.6;
      assert.ok(Math.hypot(a-x+v*offset-u*end,b-z-u*offset-v*end)<.008,d);
    });
  }
});

test('the Fuyin shop opens at the mat and the Cuihu stop falls beside the middle canopy',async()=>{
  const {roadIndex}=await import('../navigation.js');
  const {mapBike}=await import('../map-bike.js');
  const world=restoreMap(data),places=catalogue(world,data.pins);
  const {nearRoad}=roadIndex(world.mapRoads);
  const shop=places.search('福荫路 · 便利店')[0],bus=places.search('Cuihu bus stop')[0];
  assert.equal(places.search('翠湖居巴士站')[0],bus);
  assert.deepEqual(shop.look,{x:406.46,z:54.38,h:-Math.PI/2});
  assert.ok(Math.abs(bus.z-243.45)<.01);
  const {stopX,stopZ,pitch,boardX,boardZ}=await import('../fuyin-stop.js');
  const roofs=data.D.sitePlans.filter(([k,[[x,z]]])=>k==='hipRoof'&&Math.hypot(x-stopX,z-stopZ)<3*pitch);
  assert.equal(roofs.length,5);
  for(const [i,[,[[x,z],,[u,v]]]] of roofs.entries()){
    assert.ok(Math.abs((x+u)/2-stopX)<.01&&Math.abs((z+v)/2-stopZ-(i-2)*pitch)<.01);
    assert.ok(Math.abs(u-x-pitch)<.011&&Math.abs(v-z-pitch)<.011);
    if(i)assert.equal(z,roofs[i-1][1][2][1]);
  }
  const boards=data.D.sitePlans.filter(([k])=>k==='notice');
  assert.equal(boards.length,3);
  for(const [i,[,[[x,z],,[u,v]]]] of boards.entries()){
    assert.ok(Math.abs((x+u)/2-boardX)<.01&&Math.abs((z+v)/2-boardZ(i))<.01);
    assert.ok(u<bus.x-.6&&v<roofs[0][1][0][1]);
  }
  for(const point of [shop.look,bus]){
    const walker=mapBike(world,nearRoad,point);
    assert.equal(walker.road.campus,'fuyin');
    assert.ok(Math.hypot(point.x-walker.x,point.z-walker.z)<.01);
  }
});

const westFuyin=r=>r.campus==='fuyin'&&r.p[0][1]>r.p.at(-1)[1]&&
  r.p.every(([x])=>x>406&&x<414);
async function walkMapRoute(route){
  const {roadIndex}=await import('../navigation.js');
  const {mapBike}=await import('../map-bike.js');
  const world=restoreMap(data),{nearRoad}=roadIndex(world.mapRoads);
  const [x,z]=route[0][0],walker=mapBike(world,nearRoad,{x,z,h:0});
  for(const path of route){
    assert.ok(Math.hypot(walker.x-path[0][0],walker.z-path[0][1])<.001);
    for(const [X,Z] of path.slice(1)){
      const dx=X-walker.x,dz=Z-walker.z;
      walker.step(Math.hypot(dx,dz)/4.2,1,0,Math.atan2(dx,-dz),true);
      assert.ok(Math.hypot(walker.x-X,walker.z-Z)<.001,'missed '+[X,Z]);
    }
  }
  return walker.dist;
}

test('both 福荫路 pavements form a continuous walking loop between the two zebras',async()=>{
  const lines=data.walks.filter(r=>r.campus==='fuyin');
  const west=lines.filter(westFuyin);
  const east=lines.filter(r=>r.p.every(([x])=>x>418));
  const crossings=lines.filter(r=>r.p[0][0]<414&&r.p.at(-1)[0]>418);
  assert.equal(crossings.length,2);
  const [south,north]=crossings;
  const route=[...west.map(r=>r.p),north.p,...east.reverse().map(r=>r.p.toReversed()),south.p.toReversed()];
  const distance=await walkMapRoute(route);
  assert.ok(distance>1910&&distance<1930);
});

test('the west pavement connects the garage crossing to the north shore in both directions',async()=>{
  const garage=data.walks.find(r=>r.title?.[0]==='学校北车道斑马线');
  const shore=data.walks.find(r=>r.title?.[0]==='北岸观景台');
  const routes=data.walks.filter(r=>r.campus==='fuyin'||r.campus==='hongfu');
  const corner=routes.find(r=>r.p[0].join()===garage.p.at(-1).join());
  const link=routes.find(r=>r.p.at(-1).join()===shore.p[0].join());
  const west=routes.filter(westFuyin);
  const route=[garage.p,corner.p,...west.reverse().map(r=>r.p.toReversed()),link.p,shore.p];
  const distance=await walkMapRoute([...route,...route.toReversed().map(p=>p.toReversed())]);
  assert.ok(distance>2000&&distance<2100);
});

test('Gate 2 reaches the Fuyin mat through the hedge without entering a parking bay',async()=>{
  const {roadIndex}=await import('../navigation.js');
  const {mapBike}=await import('../map-bike.js');
  const world=restoreMap(data),{nearRoad}=roadIndex(world.mapRoads);
  const route=[[325,82.96],[331,84.05],[391,84.05],[398.68,82.96],[398.68,77.2],[405,77.2],[405,73],
    [405,62.25],[405.56,61.08],[405.56,59.72],[405.46,59.31],[405.46,55.4],[404.86,54.38]];
  const walker=mapBike(world,nearRoad,{x:325,z:82.96,h:Math.PI/2});
  for(const [x,z] of [...route.slice(1),...route.slice(0,-1).reverse()]){
    const dx=x-walker.x,dz=z-walker.z;
    walker.step(Math.hypot(dx,dz)/1.8,1,0,Math.atan2(dx,-dz));
    assert.ok(Math.hypot(walker.x-x,walker.z-z)<.001,'missed '+[x,z]);
  }
});

test('Hongfu photo, crossing and stair approaches stay on the school side',async()=>{
  const {rideStart}=await import('../ride-starts.js');
  const {mapBike}=await import('../map-bike.js');
  const {roadIndex}=await import('../navigation.js');
  const world=restoreMap(data),places=catalogue(world,data.pins);
  const {nearRoad}=roadIndex(world.mapRoads);
  const photo=places.cameras.get('#schoolgate');
  assert.equal(photo.start,'#northgarage');
  for(const hash of [photo.start,'#hongfubridge']){
    const p=rideStart(hash),walker=mapBike(world,nearRoad,p);
    assert.equal(walker.road.campus,'hongfu');
    assert.deepEqual([walker.x,walker.z,walker.h],[p.x,p.z,p.h]);
  }
  const gate=rideStart(photo.start);
  assert.ok(Math.hypot(gate.x-photo.x,gate.z-photo.z)<7);
  const [,bars]=data.D.sitePlans.find(([k,p])=>k==='zebra'&&p[0][0]>396&&p[0][1]<-589);
  assert.equal(bars.length,22);
  for(let i=0;i<bars.length;i+=2){
    assert.ok(Math.abs(bars[i][0]-397.43-.4*i)<.01);
    assert.ok(Math.abs(bars[i+1][1]-bars[i][1]-1.247)<.01);
  }
});

test('garage photos land beside the matching ramp or ticket island on the west pavement',()=>{
  const places=catalogue(restoreMap(data),data.pins);
  for(const [photo,id] of [['garageexit','outbound'],['xueyuanentry','canopy'],['ticketwindow','window']]){
    const {x,z,start}=places.cameras.get('#'+photo);
    assert.equal(start,'#xueyuan/'+id);
    const p=groundStart(start);
    assert.ok(p.x<235&&Math.hypot(x-p.x,z-p.z)<8.2);
  }
  const gates=data.D.sitePlans.filter(([k])=>k==='gate').map(([,p])=>p);
  const arms=gates.filter(p=>p[0][0]===254.16);
  assert.deepEqual(arms.map(p=>Math.round((p[0][1]+p[2][1])/2)),[-535,-436,-426]);
  const booth=gates.find(p=>p[0][0]===239.57);
  assert.deepEqual(booth[2],[240.95,-521.77]);
});


test('the Open Day gallery shares its four classroom aisles and doors with the street map',async()=>{
  const {groundRooms}=await import('../international-ground.js');
  const {showcaseStops}=await import('../international-plan.js');
  const {mapBike}=await import('../map-bike.js');
  const {roadIndex}=await import('../navigation.js');
  const world=restoreMap(data),places=catalogue(world,data.pins);
  const {nearRoad}=roadIndex(world.mapRoads);
  assert.deepEqual(groundRooms.map(r=>r.id),['104','105','106','108']);
  for(const room of groundRooms){
    const {id,x,z,h,start,door,left,right}=room;
    const source=showcaseStops.find(s=>s.id===id);
    assert.deepEqual([x,z,h],[source.x,source.z,source.h]);
    for(const u of [left+.1,right-.1])assert.equal(campusMapStart(u,-338),room);
    for(const query of [start,'国际楼'+id,'Clifford School '+id]){
      const item=places.search(query)[0];
      assert.equal(item.start,start,query);
      assert.equal(item.look,room);
    }
    const walker=mapBike(world,nearRoad,room);
    assert.deepEqual([walker.x,walker.z,walker.h],[x,z,h]);
    const path=data.walks.find(r=>r.campus===id);
    assert.deepEqual(path.p,[[door,-329.26],[door,z],[x,z]]);
  }
  assert.equal(campusMapStart(304.5,-338).id,'hedges');
});

test('atrium searches and taps start on a walkable gallery beside the hedges',async()=>{
  const {mapBike}=await import('../map-bike.js');
  const {roadIndex}=await import('../navigation.js');
  const world=restoreMap(data),places=catalogue(world,data.pins);
  const {nearRoad}=roadIndex(world.mapRoads);
  assert.equal(campusMapStart(304.5,-347.21).id,'hedges');
  for(const stop of [lobby,...atriumStops]){
    const {x,z,h,en,zh}=stop;
    assert.equal(campusMapStart(x,z),stop);
    for(const query of [stop.start,'Clifford School '+en,zh]){
      assert.equal(places.search(query)[0]?.look,stop,query);
    }
    const walker=mapBike(world,nearRoad,stop);
    assert.deepEqual([walker.x,walker.z,walker.h],[x,z,h]);
  }
});
