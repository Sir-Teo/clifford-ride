// Follow each live waypoint from the middle of either lane and around
// the edges of the plaza. Stop just inside the International Building.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/247/-303.23/1.57',[async(page,quality)=>{
  const count=await page.evaluate(async()=>{
    const {trailGuide}=await import('./school-trail.js');
    const {showcaseStops}=await import('./international-plan.js');
    const {internationalWalk}=await import('./school-international.js');
    const wing=internationalWalk(null,()=>33,true),target=showcaseStops[1];
    const {player:b,key,tick,render,R,safeStart,snap}=ride;
    const starts=[[233.68,-395.35],[241.57,-307.75],[246.87,-307.75],[248.46,-303.23],
      [252.75,-307.75],[252.75,-303.23],[256.21,-307.75],[258.125,-303.23],
      [293.25,-319.2],[293.25,-323],[298.875,-323],[310.49,-323],[318.48,-323],
      [334,-323],[334,-321.1],[334,-291],[334.38,-307.37],[334,-302.17]];
    for(const [x,z] of starts){
      Object.assign(b,safeStart({x,z,h:0},true));snap();
      if(Math.hypot(b.x-x,b.z-z)>.01)throw Error('Moved start '+[x,z]);
      key.shift=key.w=1;
      for(let i=0;i<900;i++){
        if(b.z< -327.1&&Math.abs(b.x-304.5)<.68)break;
        const guide=trailGuide(target,b,wing,'en');
        if(!guide)throw Error('Dropped route '+[x,z,b.x,b.z]);
        const [u,v]=guide.line[1],d=Math.hypot(u-b.x,v-b.z);
        b.h=Math.atan2(u-b.x,b.z-v);
        tick(Math.min(.05,d/5.4));
        if(i===899)throw Error('Blocked '+[x,z,b.x,b.z,guide.text]);
      }
      key.w=key.shift=0;tick(.05);
    }
    render();
    if(R.getContext().getError())throw Error('Plaza render');
    return starts.length;
  });
  assert.equal(count,18);
  console.log(quality,count,'gate and plaza approaches');
}]);
