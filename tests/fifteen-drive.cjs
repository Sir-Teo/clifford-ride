// Reverse the small blue hatch around the corner and follow the westbound lane.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/92.9/-435.32/-1.57',[async(p,q)=>{
  const trip=await p.evaluate(async()=>{
    const {fifteenAxis}=await import('./cuiyi-fifteen.js');
    const {access,by,surf,blocked,clearFoot,driving,veh,R,player}=ride;
    for(const f of veh)f.x=null;
    const t=by[4].a.find(o=>o.x===91.28);
    if(!t||!clearFoot(player.x,player.z,.3)||blocked(player.x,player.z)||
        access.nearby(player)?.parked!==t||!driving.enter(player,player,0)||!t.taken)throw Error('Door');
    const c=driving.car;
    function step(gas,steer){
      const v=Math.abs(c.v);
      driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
      if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[c.x,c.z,c.h,v]);
    }
    const stop=()=>{for(let i=0;i<14;i++)step(0,0)};
    for(let i=0;i<48;i++)step(-.59375,i>=11?1:0);
    stop();
    for(let i=0;i<250&&c.x>66;i++){
      const dx=-6,dz=fifteenAxis(c.x-6)-c.z;
      step(.2,2*(Math.cos(c.h)*dx+Math.sin(c.h)*dz)/(.225*(dx*dx+dz*dz)));
    }
    stop();
    const result=[c.x,c.z,player.on?.r.i,c.v,c.k];
    if(!driving.exit(player)||!Number.isFinite(surf(player.x,player.z)))throw Error('Exit');
    ride.render();
    if(R.getContext().getError())throw Error('WebGL');
    return result;
  });
  console.log(q,trip);
  const [x,z,road,v,k]=trip;
  assert.ok(x<66&&Math.abs(z+431.8)<.65&&road===597&&v===0&&k===4);
}],false,1);
