// Follow both one-way carriageways of 福怡路 and the station side of
// 湖景一街. Targets steer the car. Only the normal drive start places it.
const assert=require('node:assert/strict');
async function check(p,quality){
  const runs=await p.evaluate(()=>{
    const {driving,veh,player,playerModel,cam,R,key}=ride;
    veh.length=0;
    const runs=[];
    for(const [h,roads,points] of [
      [Math.PI,[649,648,647],[
        [-492,795],[-492,835],[-494.2,841.6],[-496.2,847],[-495.7,854],
        [-492.5,859],[-487.5,862.3],[-481,863],[-475.9,861],[-472,857.1],
        [-469.5,853.5],[-465,851.6],[-456,851.6],[-395,851.6]]],
      [Math.PI,[646,645],[
        [-490.3,873],[-490.3,889.7],
        ...Array.from({length:8},(_,i)=>{
          const a=(i+1)*Math.PI/8;
          return [-482.75-7.55*Math.cos(a),889.7+7.55*Math.sin(a)];
        }),
        [-475.2,873]]],
      [-Math.PI/2,[647,648,224],[
        [-375,849.3],[-464,849.3],[-469,847],[-472.3,843.7],[-474,839],[-474,795]]]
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
          // The junction overlaps the three other road ends on 648.
          if(r.i===648&&!seen.has(648))frame();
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
  assert.equal(runs.length,3);
  console.log(quality,runs);
}
require('./drive-fixture.cjs')('bike/-492/795/3.14',[check],false,3);
