// Walk up to each of the six parked bodies, drive east along the
// manoeuvring aisle, then turn through the west gap onto 湖景一街.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-68/870/0',[async(p,q)=>{
  const runs=await p.evaluate(()=>{
    const {driving,player,veh,key,thingH,clearFoot,blocked,playerModel}=ride;
    veh.length=0;
    let walked=0;
    function walk(x,z){
      key.w=key.shift=1;
      for(let i=0;i<300;i++){
        const d=Math.hypot(player.x-x,player.z-z);
        if(d<.005){
          key.w=key.shift=0;
          for(let j=0;j<8;j++)ride.tick(.05);
          return;
        }
        const {x:a,z:b}=player;
        player.h=Math.atan2(x-a,b-z);
        ride.tick(Math.min(.05,d/7.1));
        walked+=Math.hypot(player.x-a,player.z-b);
      }
      throw Error('Walk blocked '+[x,z,player.x,player.z]);
    }
    const runs=[];
    for(const x of [-70.125,-42.625,-31.625,-65.875,-60.375,-52.125]){
      const sign=runs.length<3?1:-1;
      const t=thingH.get(x,sign>0?866:880).find(o=>o.x===x&&o.k===4);
      if(!t)throw Error('Missing bay '+x);
      const z=t.z+3.08*sign;
      if(!clearFoot(x,z,.32)||blocked(x,z))throw Error('No access '+x);
      // Leave the previous car on the street and walk back through the gap.
      if(runs.length){
        walk(-8.7,853.1);
        walk(-8.7,866.5);
        walk(-18,870);
        walk(x,872);
      }
      walk(x,z);
      player.h=sign>0?0:Math.PI;
      if(driving.nearby(player)?.parked!==t||!driving.enter(player,player,0))throw Error('Board '+x);
      const c=driving.car,rear=playerModel.axles?.rear??1.35;
      if(Math.hypot(c.x-x,c.z-t.z)>.001||c.v)throw Error('Wrong vehicle '+x);
      const path=[[x,t.z],[x,872.8-sign*5.5],[x+.82,872.8-sign*2.68],
        [x+2.74,872.8-sign*.78],[x+5.5,872.8],[-20,870.65],[-14.2,869.8],[-11.45,869.07],
        [-9.43,867.05],[-8.7,864.3],[-8.7,857],[-7.96,854.25],[-5.95,852.24],
        [-3.2,851.5],[48-runs.length*8,851.5]];
      let dist=0,passed=false;
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[X,Z]=path[j],l=Math.hypot(X-a,Z-b),u=(X-a)/l,v=(Z-b)/l;
        while((X-c.x)*u+(Z-c.z)*v>0){
          const d=Math.min(l,(c.x-a)*u+(c.z-b)*v+3.1);
          const dx=a+u*d-c.x+rear*Math.sin(c.h),dz=b+v*d-c.z-rear*Math.cos(c.h);
          const steer=2*(dx*Math.cos(c.h)+dz*Math.sin(c.h))/(dx*dx+dz*dz)/.225;
          key.w=.16;
          key.d=Math.min(1,Math.max(0,steer));
          key.a=Math.min(1,Math.max(0,-steer));
          const px=c.x,pz=c.z;
          ride.tick(.05);
          dist+=Math.hypot(c.x-px,c.z-pz);
          if(c.z>861&&c.z<862&&c.x> -14&&c.x< -3.4)passed=true;
          if(!c.v||c.brake||dist>165)throw Error('Departure '+[x,j,c.x,c.z,c.h]);
        }
        if(j===9)ride.render();
      }
      key.a=key.d=key.w=0;
      key[' ']=1;
      for(let i=0;i<10;i++)ride.tick(.05);
      key[' ']=0;
      if(!passed||c.v||player.on.r.i!==647||!driving.exit(player))throw Error('Exit '+[x,c.x,c.z]);
      ride.render();
      if(ride.R.getContext().getError())throw Error('GL');
      runs.push({x,dist,end:c.x,walked});
    }
    return runs;
  });
  console.log(q,runs);
  assert.equal(runs.length,6);
}],false,6);
