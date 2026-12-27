import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};

test('map import and assembly work without ES2023 array copying methods',async()=>{
  // Some WebGL 2 browsers predate these methods. Lake View builds its
  // outlines at module evaluation, before the map download even starts.
  const saved={};
  for(const name of ['with','toReversed','toSorted','toSpliced']){
    if(!Object.hasOwn(Array.prototype,name))continue;
    saved[name]=Object.getOwnPropertyDescriptor(Array.prototype,name);
    delete Array.prototype[name];
  }
  try{
    const W=await import('../world.js');
    W.setData(data);
    W.prepRoads();
    assert.equal(W.D.hujing.sites.length,366);
    assert.equal(W.D.buildings[766][1],6);
    assert.equal(W.D.buildings[1465][1],23);
    assert.equal(W.D.pois[1][0],'祈福新邨学校');
    assert.equal(W.D.pois[9][0],'祈福文化会所网球场');
    assert.equal(data.pois[1][0],'祈福新村学校');
    assert.equal(data.pois[9][0],'阳光会所');
  }finally{
    Object.defineProperties(Array.prototype,saved);
  }
});

test('planner uses the same courtyard outlines before and after compact assembly',async()=>{
  const W=await import('../world.js');
  const {villas,replacedGardenBuilding}=await import('../garden-lane.js');
  const {mapFootprints}=await import('../ride-charts.js');
  const {default:tops}=await import('../data/compact.json',{with:{type:'json'}});
  W.setData(data);
  for(const scene of [W,{...W,tops}]){
    const polygons=mapFootprints(scene);
    const keys=new Set(polygons.map(p=>JSON.stringify(p)));
    for(const v of villas)assert(keys.has(JSON.stringify(v.p)));
    for(const b of W.D.buildings.filter(replacedGardenBuilding)){
      assert(!keys.has(JSON.stringify(W.pts(b[4]))));
    }
  }
});
