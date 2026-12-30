// Meet a coach and a car at the two bends, then drive from each relocated bay.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-1117/40/0',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {roadFollower}=await import('./follower.js');
    const advance=roadFollower(roads);
    const {veh,by,driving,access,clearFoot,surf,blocked,tick,R}=ride;
    const road=roads[20],car=veh.find(t=>!t.bus),bus=veh.find(t=>t.bus),runs=[];
    veh.length=2;
    for(const d of [1280,1298,1615,1626])for(const sign of [1,-1]){
      veh[0]=car;veh[1]=bus;
      for(const f of veh){
        const dir=f.bus?sign:-sign,start=d-dir*13,[,,u,v]=at(road,start);
        resetTurns(f);
        Object.assign(f,{x:null,z:null,r:road,d:start,dir,h:Math.atan2(u*dir,v*dir),sp:5,v:5});
        turnSpeed(f,advance,()=>.9); // Stay on 20 at the branch to 243.
      }
      let min=Infinity;
      for(let i=0;i<104;i++){
        tick(.05);
        if(bus.r!==road||car.r!==road)throw Error('Off route '+[d,sign,i]);
        // Separating axes of the two moving bodies, including yaw through the curve.
        const X=car.x-bus.x,Z=car.z-bus.z;
        const a=Math.abs(Math.cos(car.h-bus.h)),b=Math.abs(Math.sin(car.h-bus.h));
        const gap=(h,w,l,W,L)=>Math.max(Math.abs(X*Math.sin(h)+Z*Math.cos(h))-l-L*a-W*b,
          Math.abs(X*Math.cos(h)-Z*Math.sin(h))-w-W*a-L*b);
        min=Math.min(min,Math.max(gap(bus.h,1.25,5.3,1.01,2.5),gap(car.h,1.01,2.5,1.25,5.3)));
        if(i===56)ride.render();
      }
      runs.push([d,sign,min,(bus.d-car.d)*sign]);
    }
    veh.length=0;
    for(const [x,z] of [
      [-1115.6,58.7],[-1115.4,73],[-1061,-53],[-1031,-52.9],[-1014,-52.9],[-1003,-52.9],
      [-943.2,-52.75],[-894.16,-64.13],[-872.8,-81.2],[-808.4,-125.5]
    ]){
      const t=by[4].a.find(a=>a.x===x&&a.z===z);
      if(!t)throw Error('Missing car '+[x,z]);
      const side=x===-894.16||z===58.7?2.15:1.65; // Pass outside the lamp at the bend.
      const u=Math.sin(t.s),v=Math.cos(t.s),X=x-side*v,Z=z+side*u;
      for(let a=-3;a<=3;a+=.2){
        if(!clearFoot(X+a*u,Z+a*v,.3)||blocked(X+a*u,Z+a*v))throw Error('Footway '+[X,Z,a]);
      }
      const driver={x:X,z:Z,y:surf(X,Z),h:Math.atan2(x-X,Z-z),dist:0};
      if(access.nearby(driver)?.parked!==t||!driving.enter(driver,driver,0,null,true)||!t.taken)
        throw Error('Board '+[x,z]);
      const c=driving.car;
      for(let i=0;i<80;i++){
        driving.move(driver,.05,{gas:.2,steer:i<24?-1:i<48?1:0,wet:0,brake:i>=50},0);
        if(i<50&&c.brake)throw Error('Contact '+[x,z,i,c.x,c.z,c.h]);
      }
      if(c.v||driver.on.r!==road||!driving.exit(driver)||R.getContext().getError())throw Error('Exit '+[x,z,c.x,c.z]);
    }
    return runs;
  });
  console.log(q,runs);
  for(const [d,dir,gap,travel] of runs)assert.ok(gap>0&&travel>15,'Meeting '+[d,dir,gap,travel]);
}],false,10);
