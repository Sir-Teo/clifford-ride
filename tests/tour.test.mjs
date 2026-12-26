import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as world from '../world.js';
import {lakeRoute, lakeTour} from '../tour.js';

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
