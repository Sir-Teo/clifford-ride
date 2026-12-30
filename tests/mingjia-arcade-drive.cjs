// Mingjia west lane to the 遇见湘 court entrance and back via the
// opposite carriageway. Stop on 鸿福路, outside the pedestrian approach.
const assert=require('node:assert/strict');
async function check(p,quality){
  const runs=await p.evaluate(()=>{
    const {driving,veh,player,playerModel,cam,R,key}=ride;
    veh.length=0; // Isolate street geometry while keeping parked cars solid.
    const runs=[];
    for(const [h,roads,points] of [
      [Math.atan2(-47.1,-118.3),[268,567,437,568],[
        [924.6,-630.5],[882,-523.4],[880.1,-520.4],[877.7,-520],
        [819.6,-544.9],[810.2,-551.5],[802,-559.6],[795.1,-569],
        [790,-579.1],[786.7,-590],[788.1,-603.9],[787.3,-608.3],
        [784.9,-611.1],[781,-611.7],[598.4,-613.2],[478,-612.4]]],
      [Math.PI/2,[11,567,268],[
        [478,-593.9],[600.7,-593.2],[749.1,-589.1],[779.2,-588.2],
        [782,-587.4],[784.2,-584.6],[786.9,-577.9],[792.2,-567.2],
        [799.4,-557.4],[808,-548.9],[818,-542],[876,-517.5],
        [879.7,-516.9],[882.6,-517.8],[885.2,-522.5],[927.9,-630]]]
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
          if(!c.v||c.brake||dist>650||e> -1.5)throw Error('Lost lane '+[k,c.x,c.z,c.h,c.v,e,r.i]);
        }
      }
      key.a=key.d=key.w=0;
      key[' ']=1;
      for(let i=0;i<10;i++)ride.tick(.05);
      key[' ']=0;
      frame();
      const [endX,endZ]=points.at(-1);
      if(Math.hypot(c.x-endX,c.z-endZ)>2)throw Error('Missed destination '+[c.x,c.z]);
      if(c.v||player.on.r.i!==roads.at(-1)||[...seen].join()!==roads.join()||!driving.exit(player))throw Error('Failed arrival '+[[...seen],c.v,c.x,c.z]);
      runs.push({roads,dist,clearance});
    }
    return runs;
  });
  assert.equal(runs.length,2);
  console.log(quality,runs);
}
require('./drive-fixture.cjs')('bike/924.6/-630.5/-2.76',[check],false,2);
