// Start on grass and the entrance walk. Use the normal Walk
// action, reach the neighbouring paving and return to the same spot.
const assert=require('node:assert/strict');
const run=require('./drive-fixture.cjs');
const lawn={
  hash:'survey/-104/33.9/77/1/62/2.1',
  path:[[-104,33.9],[-79.4,33.9],[-104,33.9],[-112,33.9]]
};
const shade={
  hash:'survey/353.4/390.5/219/-5/61/1.67',
  path:[[353.4,390.5],[348.96,394.7],[348.96,398.65],[351.85,398.6],
    [355,397.4],[359.7,395.05],[365,395.6]]
};
const tenth={
  hash:'survey/-185.65/-544.45/1/-15/68/1.68',
  path:[[-185.65,-544.45],[-185.7,-553.44],[-201,-553.32]]
};
const ninth={
  hash:'survey/-1202.5/350.9/325/11/53/1.91',
  path:[[-1202.5,350.9],[-1208.55,350.9],[-1208.55,357],[-1210.5,357],[-1210.5,350.9]]
};
const sixth={
  hash:'survey/-198/-287/166/-8/67/1.75',
  path:[null,[-201,-290.5],[-206,-290.5],[-208,-288.3]]
};
const site=process.env.SHADE?shade:({tenth,ninth,sixth,lawn})[process.env.WALK||'lawn'];
run(site.hash,[async(p,quality)=>{
  if(quality==='compact')await p.tap('#bRideHere');
  else await p.click('#bRideHere');
  const result=await p.evaluate(async path=>{
    const {player:b,key,tick,render,clearFoot,blocked,surf,R}=ride;
    const W=await import('./world.js');
    for(let j=0;j<15;j++)tick(.05);
    if(!path[0]){
      if(Math.hypot(b.x+198,b.z+287)>4.001||b.z> -289.76)throw Error('Planted bed '+[b.x,b.z]);
      path[0]=[b.x,b.z];
    }
    const [x,z]=path[0];
    if(x===-185.65&&Math.abs(b.y-W.ground(x,z)-.055)>.002)throw Error('Door pad height');
    if(ride.mode!=='ride'||Math.hypot(b.x-x,b.z-z)>.002)throw Error('Landing '+[b.x,b.z]);
    if(x===-1202.5&&clearFoot(-1209.54,350.9,.3))throw Error('Missing stair rail');
    render();
    let distance=0,step=0;
    function walk(X,Z){
      key.w=key.shift=1;
      for(let i=0;i<160;i++){
        const {x,y,z}=b,d=Math.hypot(X-x,Z-z);
        if(d<.005){
          key.w=key.shift=0;
          for(let j=0;j<8;j++)tick(.05);
          return;
        }
        b.h=Math.atan2(X-x,z-Z);
        tick(Math.min(.05,d/5.4));
        if(blocked(b.x,b.z)||W.inWater(b.x,b.z)||!clearFoot(b.x,b.z,.3))
          throw Error('Obstruction '+[b.x,b.z]);
        step=Math.max(step,Math.abs(b.y-y));
        distance+=Math.hypot(b.x-x,b.z-z);
      }
      throw Error('Stopped '+[b.x,b.z]+' toward '+[X,Z]);
    }
    for(const a of path.slice(1))walk(...a);
    const lift=surf(b.x,b.z)-W.ground(b.x,b.z);
    if(x===-1202.5&&lift<.4)throw Error('Did not ascend the raised approach');
    render();
    for(const a of path.slice(0,-1).reverse())walk(...a);
    render();
    return {x:b.x,z:b.z,lift,step,distance,gl:R.getContext().getError()};
  },site.path);
  console.log(quality,site.hash,result);
  assert.ok(result.lift>.035&&result.step<.17);
  assert.equal(result.gl,0);
}]);
