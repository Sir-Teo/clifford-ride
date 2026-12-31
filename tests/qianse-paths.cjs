// Keep the source world's terrain in place. Restore only the map in Node
// and hand the rounded pedestrian paths to the live browser.
const assert=require('node:assert/strict');
const {restoreMap}=require('../map-snapshot.js');
const paths=restoreMap(require('../data/map.json')).mapRoads.filter(r=>r.park);
require('./drive-fixture.cjs')('bike/111.68/-75/0',[async(page,quality)=>{
  const result=await page.evaluate(async paths=>{
    const {at}=await import('./road-surface.js');
    const {player:b,land,tick,render,R,blocked,clearFoot}=ride;
    let samples=0,starts=0,treePaths=0;
    for(const r of paths){
      // At the lattice court a seat and a tree pinch the same turn.
      // Keep the full mapped width clear, including the outside of bends.
      const treePath=r.p[0][1]>-168&&r.p[0][1]<-157;
      if(treePath)treePaths++;
      // Sample the lamp bases, stair rails and gateposts more densely
      // than the landing checks. A 1 m stride can miss a narrow post.
      for(let d=r.inset;d<=r.len-r.inset;d+=.03){
        const [x,z]=at(r,d);
        if(blocked(x,z)||!clearFoot(x,z,.46+(treePath?r.w/2:0)))throw Error('Obstruction at '+[x,z]);
        samples++;
      }
      for(let d=r.inset;d<=r.len-r.inset;d++){
        const [x,z]=at(r,d);
        land(x,z,0);
        if(Math.hypot(x-b.x,z-b.z)>.01)throw Error('Landing moved from '+[x,z]);
        starts++;
      }
      if(r.title){
        const [x,z]=at(r,r.len*(r.stop??.5));
        land(x,z,0);
        for(let j=0;j<46;j++)tick(.05);
        const name=document.querySelector('#street').textContent;
        if(name!==r.title[1])throw Error(r.title[1]+' showed '+name);
      }
    }
    render();
    return {samples,starts,treePaths,gl:R.getContext().getError()};
  },paths);
  assert.equal(result.gl,0);
  assert.equal(result.treePaths,3);
  console.log(quality,result);
}]);
