// Aerial taps on the approach, both ends of the zebra and the two roads.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/245.3/79.4/0',[async p=>{
  const taps=await p.evaluate(()=>{
    function tap(x,z,h){
      ride.hop(x,z,h);
      const b=ride.player;
      return [b.x,b.z,b.h];
    }
    const clear=[[245.3,79.4,0],[245.3,80,Math.PI],[245.3,82.96,1.5],
      [248.5,82.96,Math.PI],[248.5,95.1,0],[253,82.96,-1.5]];
    return {clear:clear.map(a=>[a,tap(...a)]),speed:tap(246.28,74.56,1),
      plate:tap(246.34,80.51,0),free:tap(245.3,79.4),
      north:tap(239,72,0),east:tap(248.5,89.1,Math.PI/2)};
  });
  for(const [point,actual] of taps.clear)assert.deepEqual(actual,point);
  assert.deepEqual(taps.speed,[245.3,74.56,1]);
  assert.deepEqual(taps.plate,[245.3,80.51,0]);
  assert.deepEqual(taps.free.slice(0,2),[245.3,79.4]);
  assert.ok(Math.cos(taps.free[2])<-.99);
  assert.ok(taps.north[0]>240&&taps.north[0]<242);
  assert.ok(taps.east[1]>90&&taps.east[1]<92);
}]);
