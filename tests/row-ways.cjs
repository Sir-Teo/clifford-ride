// Play the same baked lines used by the flat map with normal walking
// input in both directions. Include map starts between the vertices.
const assert=require('node:assert/strict');
const {restoreMap}=require('../map-snapshot.js');
const paths=restoreMap(require('../data/map.json')).mapRoads.filter(r=>r.verge);
require('./drive-fixture.cjs')('bike/-121.005/-100.25/0',[async(page,quality)=>{
  const result=await page.evaluate(async paths=>{
    const {at}=await import('./road-surface.js');
    const {player:b,key,tick,land,clearFoot,blocked,render,R}=ride;
    let starts=0,distance=0,step=0;
    for(const r of paths){
      for(let d=r.inset;d<r.len-r.inset;d+=2){
        const [x,z,u,v]=at(r,d);
        land(x,z,Math.atan2(u,-v));
        if(!clearFoot(x,z,.46)||blocked(x,z)||Math.hypot(x-b.x,z-b.z)>.01)
          throw Error('Landing at '+[r.verge,x,z]);
        starts++;
      }
      land(...r.p[0],0);
      key.w=key.shift=1;
      for(const [x,z] of [...r.p.slice(1),...r.p.slice(0,-1).reverse()]){
        for(let j=0;j<=1100;j++){
          const d=Math.hypot(x-b.x,z-b.z);
          if(d<.01)break;
          const {x:X,z:Z,y:Y}=b;
          b.h=Math.atan2(x-X,Z-z);
          tick(Math.min(.05,d/5.4));
          distance+=Math.hypot(b.x-X,b.z-Z);
          step=Math.max(step,Math.abs(b.y-Y));
          if(j===1100)throw Error('Stopped at '+[r.verge,b.x,b.z]);
        }
      }
      key.w=key.shift=0;
    }
    render();
    return {distance,starts,step,gl:R.getContext().getError()};
  },paths);
  console.log(quality,result);
  assert.equal(result.gl,0);
  assert.ok(result.starts>2200&&result.distance>8980&&result.distance<8985);
  assert.ok(result.step<.16);
}],false);
