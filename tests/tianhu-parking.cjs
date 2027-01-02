// Walk along 绿怡南路 to each bay, then drive straight out to the road.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/1249.5/75/0',[async(p,q)=>{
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
    for(let i=0;i<13;i++){
      const x=i<3?1253.8+i*3:i<8?1272.2+(i-3)*2.4:1287.07+(i-8)*2.4,side=i<3?-1:1;
      const axis=X=>81+(1322.8-X)*.6/153,z=axis(x)+side*10;
      const t=thingH.get(x,z).find(o=>o.k===4&&Math.hypot(o.x-x,o.z-z)<.01);
      if(!t)throw Error('Missing bay '+[i,x,z]);
      if(i&&i!==3)walk(player.x,axis(player.x)+side*6.25);
      if(i===3){walk(player.x,82);walk(x,82)}
      walk(x,axis(x)+side*6.25);
      walk(x,z-side*3.03);
      player.h=side>0?Math.PI:0;
      if(driving.nearby(player)?.parked!==t||!driving.enter(player,player,0))throw Error('Board '+i);
      const car=driving.car;
      let dist=0;
      while(dist<7.1){
        key.w=.16;
        ride.tick(.05);
        dist=Math.hypot(car.x-x,car.z-z);
        if(!car.v||car.brake)throw Error('Departure '+[i,dist,car.x,car.z]);
      }
      key.w=0;
      key[' ']=1;
      for(let j=0;j<10;j++)ride.tick(.05);
      key[' ']=0;
      if(car.v||player.on.r.i!==4||!driving.exit(player))throw Error('Exit '+[i,car.x,car.z]);
      ride.render();
      if(ride.R.getContext().getError())throw Error('GL');
      runs.push({i,dist,walked});
    }
    return runs;
  });
  console.log(q,runs);
  assert.equal(runs.length,13);
}],false,13);
