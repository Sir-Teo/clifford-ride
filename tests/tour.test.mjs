import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as world from '../world.js';
import {lakeRoute, lakeTour} from '../tour.js';
import {schoolRoute} from '../itinerary.js';

world.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
world.prepRoads();

test('lake corridor remains southbound at every restored junction', () => {
  const route=lakeRoute(world.roads);
  assert(route);
  assert.equal(route.target(89.1).r.n,'学院路');
  assert.equal(route.target(370).r.n,'环湖西路');
  for(let z=-156;z<=553;z++) {
    const {r,d,dir,x}=route.target(z);
    const [px,pz,,tz]=world.at(r,d);
    assert(Math.abs(pz-z)<1e-6 && Math.abs(px-x)<1e-6);
    assert(tz*dir>.99);
  }
});

test('unavailable or disconnected street disables the trip', () => {
  assert.equal(lakeRoute([]),null);
  const roads=world.roads.map(r=>r.n!=='环湖西路'?r:{...r,p:[[0,380],[0,660]]});
  assert.equal(lakeRoute(roads),null);
});

test('staying on the route, arriving and leaving restore the expected controls', () => {
  const nodes={};
  const $=id=>nodes[id]??={classList:new Set(),dataset:{},style:{}};
  $('hud').classList.remove=$('hud').classList.delete;
  let lang='en';
  const tour=lakeTour(world.roads,$,()=>lang);
  tour.ui(true);
  assert.equal($('bTour').hidden,false);
  tour.begin();
  tour.update({x:237,z:80},.05);
  assert.equal($('tourCue').textContent,'Straight across');
  lang='zh';
  tour.ui(false);
  assert.equal($('tourCue').textContent,'直行过路口');
  assert.equal(tour.update({x:236,z:553},.05),'arrived');
  assert(!tour.active);
  assert.equal($('tourDistance').textContent,'已到达');
  tour.update({x:236,z:553},11);
  assert($('journey').hidden);
  tour.begin();
  assert.equal(tour.update({x:305,z:35},.05),'off');
  assert($('journey').hidden);
  assert(!tour.active);
});


test('the morning route uses real shared nodes and can be rebuilt after reordering',()=>{
  const trip=schoolRoute([...world.roads].reverse());
  assert(Math.abs(trip.length-866.21)<.01);
  assert.deepEqual(trip.course.at(-1),lakeRoute(world.roads).course[0]);
  const roads=new Set();
  let progress=0;
  for(let i=0;i<trip.course.length-1;i++){
    const [x,z]=trip.course[i], [X,Z]=trip.course[i+1];
    const l=Math.hypot(X-x,Z-z);
    for(let j=0;j<l;j++){
      const bike={x:x+(X-x)*j/l,z:z+(Z-z)*j/l};
      const {position,gap}=trip.project(bike);
      assert(gap<1e-6 && Math.abs(position-progress-j)<1e-6);
      const {r,d,dir}=trip.target(bike);
      roads.add(r.i);
      assert.equal(dir,1);
      const [tx,tz]=world.at(r,d);
      const future=trip.project({x:tx,z:tz});
      assert(Math.abs(future.position-Math.min(trip.length,position+6))<1e-6);
    }
    progress+=l;
  }
  assert.deepEqual([...roads],[8,120,569,11,192]);
});

test('missing, reversed or ambiguous roundabout connections disable the morning ride',()=>{
  const roads=world.roads, missing=roads.filter(r=>r.i!==120);
  assert.equal(schoolRoute(missing),null);
  assert.equal(schoolRoute([...roads,roads[120]]),null);
  assert.equal(schoolRoute([...missing,{...roads[120],p:[...roads[120].p].reverse()}]),null);
});

test('directions follow the rider through the roundabout, takeover and continuation',()=>{
  const nodes={};
  const $=id=>nodes[id]??={classList:new Set(),dataset:{},style:{}};
  $('hud').classList.remove=$('hud').classList.delete;
  const guide=lakeTour(world.roads,$,()=>'zh');
  guide.ui(true);
  assert.equal($('bSchool').hidden,false);
  guide.begin('school');
  assert.equal($('tourDistance').textContent,'866 米');
  guide.update({x:-122,z:-582},.05);
  assert.equal($('tourCue').textContent,'从第一出口驶出');
  const held=guide.remaining;
  guide.update({x:-122,z:-582},5);
  assert.equal(guide.remaining,held);
  guide.update({x:222,z:-589},.05);
  assert.equal($('tourCue').textContent,'右转进入学院路');
  assert.equal(guide.update({x:290,z:-480},.05),'off');
  guide.begin('school');
  assert.equal(guide.update({x:237,z:-156},.05),'arrived');
  assert.equal($('bLake').textContent,'继续前往祈福湖');
  guide.update({x:237,z:-156},30);
  assert(guide.atSchool && !$('bLake').hidden);
  guide.update({x:238,z:-140},.05);
  assert(!guide.atSchool && $('bLake').hidden);
  guide.begin('school');
  guide.update({x:237,z:-156},.05);
  guide.begin();
  assert(guide.active && $('bLake').hidden);
  assert.equal($('tourDistance').textContent,'709 米');
});
