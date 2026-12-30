// Walk from the garden photograph to both sides of the play tower and back.
const assert=require('node:assert/strict');
const run=require('./drive-fixture.cjs');
const site={
  hash:'survey/-198/-287/166/-8/67/1.75',
  path:[null,[-198,-290.7],[-193,-290.7],[-191,-288],[-186,-288],
    [-186,-292.5],[-183,-292.5],[-183,-284.7],[-186,-284.7],[-186,-288]]
};
run(site.hash,[async(p,quality)=>{
  if(quality==='compact')await p.tap('#bRideHere');
  else await p.click('#bRideHere');
  const result=await p.evaluate(async path=>{
    const {player:b,key,tick,render,clearFoot,blocked,surf,R}=ride;
    const W=await import('./world.js');
    const {positionOnPath}=await import('./campus-life.js');
    const pair=ride.life.estate.filter(o=>o.path.area==='qingyiPlay');
    if(pair.length!==2)throw Error('Missing playground pair');
    function onMat(x,z,lift){
      if(blocked(x,z)||!clearFoot(x,z,.32)||Math.abs(surf(x,z)-W.ground(x,z)-lift)>.002)
        throw Error('Playground clearance '+[x,z]);
    }
    for(const {path:p} of pair){
      if(!p.speed)onMat(p.x,p.z,p.lift);
      else for(let t=0;t<2*p.half/p.speed;t+=.05){
        const {x,z,h}=positionOnPath(p,t,{});
        for(const d of [-p.dodge,0,p.dodge])onMat(x+d*Math.cos(h),z-d*Math.sin(h),p.lift);
      }
    }
    for(let j=0;j<15;j++)tick(.05);
    if(!path[0]){
      if(Math.hypot(b.x+198,b.z+287)>4.001||b.z> -289.76)throw Error('Planted bed '+[b.x,b.z]);
      path[0]=[b.x,b.z];
    }
    const [x,z]=path[0];
    if(ride.mode!=='ride'||Math.hypot(b.x-x,b.z-z)>.002)throw Error('Landing '+[b.x,b.z]);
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
    render();
    for(const a of path.slice(0,-1).reverse())walk(...a);
    render();
    return {x:b.x,z:b.z,lift,step,distance,gl:R.getContext().getError()};
  },site.path);
  console.log(quality,site.hash,result);
  assert.ok(Math.abs(result.lift-.071)<.002&&result.step<.13&&result.distance>65);
  assert.equal(result.gl,0);
}]);
