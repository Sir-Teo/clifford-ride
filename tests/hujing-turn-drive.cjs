// 祈福大道 has separate southbound and northbound carriageways.
// Approach from the southbound arm and leave by the northbound one.
// Use the player's actual motor and steering, with parked cars solid.
const assert=require('node:assert/strict');
async function check(p,quality){
  const runs=await p.evaluate(()=>{
    const {driving,veh,player,playerModel,cam,R,key}=ride;
    veh.length=0;
    const runs=[];
    for(const [h,roads,points] of [
      [Math.PI,[18,647],[
        [-152.3,799],[-152.3,842.3],[-153.1,845.6],[-155.4,847.9],
        [-158.8,848.8],[-208,849]]],
      [Math.PI,[18,647],[
        [-152.3,802],[-152.3,845],[-151.4,848.4],[-149.1,850.7],
        [-145.8,851.7],[-113,851.7],[-75,851.3]]],
      [Math.PI/2,[647,17],[
        [-202,851.7],[-126.5,851.7],[-123.2,850.8],[-120.9,848.5],
        [-120,845.2],[-120,795]]],
      [-Math.PI/2,[647,17],[
        [-74,847.6],[-115,848],[-118.2,847.2],[-120.6,844.8],
        [-121.5,841.5],[-120,785]]],
      [Math.PI,[18,647,17],[
        [-152.3,798],[-152.3,845],[-151.4,848.4],[-149.1,850.7],
        [-145.8,851.7],[-126.5,851.7],[-123.2,850.8],[-120.9,848.5],
        [-120,845.2],[-120,798]]]
    ]){
      const [x,z]=points[0];
      if(!driving.enter(player,{x,z,h},0))throw Error('No car');
      const c=driving.car,seen=new Set(),rear=playerModel.axles?.rear??1.35;
      if(Math.hypot(c.x-x,c.z-z)>2)throw Error('Wrong start '+[c.x,c.z]);
      let dist=0,clearance=Infinity;
      const frame=()=>{
        ride.render();
        const q=cam.position.clone().set(c.x,c.y+.75,c.z).project(cam);
        if(!(Math.hypot(q.x,q.y)<1&&Math.abs(q.z)<1)||R.getContext().getError())throw Error('Camera');
      };
      for(let k=1;k<points.length;k++){
        const [x,z]=points[k-1],[X,Z]=points[k];
        const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len;
        while((X-c.x)*u+(Z-c.z)*v>0){
          // Aim from the rear axle to a point up to 4.5 m ahead.
          const advance=Math.min(len,(c.x-x)*u+(c.z-z)*v+4.5);
          const dx=x+advance*u-c.x+rear*Math.sin(c.h);
          const dz=z+advance*v-c.z-rear*Math.cos(c.h);
          const steer=2*(dx*Math.cos(c.h)+dz*Math.sin(c.h))/(dx*dx+dz*dz)/.225;
          const a=c.x,b=c.z;
          key.w=.2;
          key.d=Math.min(1,Math.max(0,steer));
          key.a=Math.min(1,Math.max(0,-steer));
          ride.tick(.05);
          const {r,e}=player.on;
          if(r.i!==roads[0]&&!seen.has(r.i)&&roads.includes(r.i))frame();
          if(roads.includes(r.i))seen.add(r.i);
          dist+=Math.hypot(c.x-a,c.z-b);
          clearance=Math.min(clearance,-e);
          if(!c.v||c.brake||dist>180||e> -1.5)throw Error('Lost lane '+[k,c.x,c.z,c.h,c.v,e,r.i]);
        }
      }
      key.a=key.d=key.w=0;
      key[' ']=1;
      for(let i=0;i<10;i++)ride.tick(.05);
      key[' ']=0;
      frame();
      if(c.v||player.on.r.i!==roads.at(-1)||[...seen].join()!==roads.join()||!driving.exit(player))throw Error('Failed arrival '+[[...seen],c.v,c.x,c.z]);
      runs.push({roads,dist,clearance});
    }
    return runs;
  });
  assert.equal(runs.length,5);
  console.log(quality,runs);
}
require('./drive-fixture.cjs')('bike/-152.3/799/3.14',[check],false,5);
