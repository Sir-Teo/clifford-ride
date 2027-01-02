// Walk along 耀福街 to each bay, then drive straight out to the road.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/895/-516/0',[async(p,q)=>{
  const runs=await p.evaluate(()=>{
    const {driving,player,veh,key,thingH}=ride;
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
    const a=Math.atan2(44.3,104.9),s=Math.sin(a),c=Math.cos(a);
    for(let i=0;i<5;i++){
      const u=14.55+3.1*i;
      const [x,z]=[923.6+c*(u-46)+s*10.75,-499.2+s*(u-46)-c*10.75];
      const t=thingH.get(x,z).find(o=>o.k===4&&Math.hypot(o.x-x,o.z-z)<.01);
      if(!t)throw Error('Missing bay '+[i,x,z]);
      const P=(d,b)=>[x+d*c-s*b,z+d*s+c*b];
      if(i){
        const dx=player.x-x,dz=player.z-z;
        walk(...P(dx*c+dz*s,5.15));
      }
      walk(...P(0,5.15));
      walk(...P(0,3.15));
      player.h=a;
      if(driving.nearby(player)?.parked!==t||!driving.enter(player,player,0))throw Error('Board '+i);
      const car=driving.car;
      let dist=0;
      while(dist<11){
        key.w=.16;
        ride.tick(.05);
        dist=Math.hypot(car.x-x,car.z-z);
        if(!car.v||car.brake)throw Error('Departure '+[i,dist,car.x,car.z]);
      }
      key.w=0;
      key[' ']=1;
      for(let j=0;j<10;j++)ride.tick(.05);
      key[' ']=0;
      if(car.v||player.on.r.i!==567||!driving.exit(player))throw Error('Exit '+[i,car.x,car.z]);
      ride.render();
      if(ride.R.getContext().getError())throw Error('GL');
      runs.push({i,dist,walked});
    }
    return runs;
  });
  console.log(q,runs);
  assert.equal(runs.length,5);
}],false,5);
