import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as world from '../world.js';
import {lakeRoute,schoolRoute} from './corridors.mjs';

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

test('the morning route uses real shared nodes and can be rebuilt after reordering',()=>{
  const trip=schoolRoute([...world.roads].reverse());
  assert(Math.abs(trip.length-866.07)<.01);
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
