// Use the relocated car, keep the adjacent vehicles in place, then cross
// the apron with the normal controls. The median footway stays open.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-131/829/0',[async(p,q)=>{
 const run=await p.evaluate(()=>{
    const {player,veh,driving,thingH,blocked,clearFoot,surf,nearRoad}=ride;
    for(let x=-143;x<=-129;x+=.05)
      if(blocked(x,843.95)||!clearFoot(x,843.95,.35))throw Error('Footway '+x);
    veh.length=0;
    const t=thingH.get(-134.9,828.6).find(c=>c.k===4&&c.x===-134.9&&c.z===828.6);
    if(!t)throw Error('Missing relocated car');
    let seat=false;
    for(const [a,b] of [[1.42,0],[-1.42,0],[0,-3],[0,3],[1.48,1],[-1.48,1]]){
      const x=t.x+a*Math.cos(t.s)+b*Math.sin(t.s),z=t.z-a*Math.sin(t.s)+b*Math.cos(t.s);
      if(!clearFoot(x,z,.31)||blocked(x,z))continue;
      Object.assign(player,{x,z,h:Math.atan2(t.x-x,z-t.z),y:surf(x,z),on:nearRoad(x,z),v:0,dx:0,dz:0});
      if(driving.nearby(player)?.parked===t){seat=true;break}
    }
    if(!seat||!driving.enter(player,player,0))throw Error('No door');
    const c=driving.car,start=c.h;
    let hits=0;
    for(const [duration,gas,steer,brake] of [[99,-.4,0],[17,0,0,1]])
      for(let j=0;j<duration;j++){
        driving.move(player,.05,{gas,steer,brake:!!brake,wet:0},0);
        if(!brake&&c.brake)hits++;
      }
    ride.render();
    return {hits,start,x:c.x,z:c.z,h:c.h,v:c.v,gl:ride.R.getContext().getError(),exit:driving.exit(player)};
  });
  console.log(q,run);
  assert.ok(!run.hits&&!run.gl&&!run.v&&run.exit&&run.x> -126&&run.x< -118);
}],false,1);
