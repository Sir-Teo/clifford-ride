// 绿怡东路, southern zebra by the mirror and the 千色园 Sun arch.
// Keep traffic live. A turning bus can push a walker off the stripes.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/118.34/78.27/-1.795',[async(page,quality)=>{
  const result=await page.evaluate(()=>{
    const {player:b,veh,tick,key,render,R,S,clearFoot,blocked}=ride;
    const walker=S.getObjectByName('Walker');
    const east=[118.34,78.27],west=[108.05,80.62];
    const cx=(east[0]+west[0])/2,cz=(east[1]+west[1])/2;
    let maxStep=0,drift=0,distance=0,wait=0;
    for(let i=0;i<15;i++)tick(.05);
    for(let i=0;i<=240;i++){
      const x=east[0]+(west[0]-east[0])*i/240,z=east[1]+(west[1]-east[1])*i/240;
      if(!clearFoot(x,z,.46)||blocked(x,z))throw Error('Fixed obstruction at '+[x,z]);
    }
    // Vary the arrival time relative to the traffic cycle.
    for(let pass=0;pass<16;pass++){
      const [x,z]=pass%2?east:west;
      // Start from rest on the pavement and allow room for the bus tail.
      while(veh.some(f=>f.x!=null&&Math.hypot(f.x-cx,f.z-cz)<16)){
        if(++wait>800)throw Error('No gap in traffic');
        tick(.05);
      }
      const X=b.x,Z=b.z,L=Math.hypot(x-X,z-Z);
      key.shift=key.w=1;
      for(let i=0;i<90;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.005)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        const y=b.y,u=b.x,v=b.z;
        tick(Math.min(.05,d/5.4));
        maxStep=Math.max(maxStep,Math.abs(b.y-y));
        distance+=Math.hypot(b.x-u,b.z-v);
        drift=Math.max(drift,Math.abs((x-X)*(b.z-Z)-(z-Z)*(b.x-X))/L);
      }
      key.shift=key.w=0;
      if(Math.hypot(x-b.x,z-b.z)>.01)throw Error('Stopped at '+[b.x,b.z]);
      for(let i=0;i<8;i++)tick(.05);
      if(pass<2||pass===15)render();
    }
    return {distance,maxStep,drift,wait,same:!!walker&&walker===S.getObjectByName('Walker'),gl:R.getContext().getError()};
  });
  console.log(quality,result);
  assert.ok(result.same&&result.distance>168.7&&result.distance<169);
  assert.ok(result.maxStep<.13&&result.drift<.04);
  assert.equal(result.gl,0);
}],false);
