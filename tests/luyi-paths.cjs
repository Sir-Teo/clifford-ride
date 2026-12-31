// Validate the exact map stops in the source street scene, including
// both approaches to the roundabout and the paved ends at paired gates.
const assert=require('node:assert/strict');
const {restoreMap}=require('../map-snapshot.js');
const paths=restoreMap(require('../data/map.json')).mapRoads.filter(r=>r.luyi);
require('./drive-fixture.cjs')('bike/-110.73/28.44/0',[async(page,quality)=>{
  const checks=await page.evaluate(async paths=>{
    const {at}=await import('./road-surface.js');
    const {player:b,tick,land,render,R,blocked,clearFoot}=ride;
    let starts=0;
    for(const r of paths){
      const check=d=>{
        const [x,z,u,v]=at(r,d);
        if(blocked(x,z)||!clearFoot(x,z,.46))throw Error('No clearance at '+[x,z]);
        land(x,z,Math.atan2(u,-v));
        if(Math.hypot(x-b.x,z-b.z)>.01)throw Error('Landing moved from '+[x,z]);
        starts++;
      };
      for(let d=r.inset;d<r.len-r.inset;d+=.5)check(d);
      check(r.len-r.inset);
      if(!r.title)continue;
      check(r.len*r.stop);
      for(let j=0;j<46;j++)tick(.05);
      const name=document.querySelector('#zone').textContent;
      if(name!==r.title[1])throw Error(r.title[1]+' showed '+name);
    }
    render();
    return {starts,gl:R.getContext().getError()};
  },paths);
  assert.equal(checks.gl,0);
  console.log(quality,checks);
}]);
