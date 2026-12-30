const assert=require('node:assert/strict');
// Each row gives the road, x, z and [50 ms ticks, throttle, steering]
// inputs. No teleport or collision bypass between entry and exit.
module.exports=(name,spaces)=>async function check(p,quality){
  const result=await p.evaluate(async spaces=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {canReverse}=await import('./road-direction.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,R}=ride;
    const trips=[];
    for(const f of veh)f.x=null;
    const leave=access.leave;
    access.leave=()=>{};
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    for(const [id,X,Z,plan] of spaces){
      const t=by[4].a.find(t=>Math.hypot(t.x-X,t.z-Z)<.01);
      if(!t)throw Error('Missing bay '+[X,Z]);
      const {x,z,s}=t,player={dist:0};
      const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
        [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
      const door=doors.some(([u,v])=>{
        const a=x+Math.cos(s)*u+Math.sin(s)*v,b=z-Math.sin(s)*u+Math.cos(s)*v;
        if(!clearFoot(a,b,.3)||blocked(a,b))return false;
        Object.assign(player,{x:a,z:b,h:Math.atan2(x-a,b-z),y:surf(a,b)});
        return lookup(player)?.parked===t;
      });
      if(!door||!access.available(player)||!driving.enter(player,player,0)||!t.taken||driving.car.x!==x||driving.car.z!==z)
        throw Error('No entry '+[x,z]);
      const c=driving.car;
      for(const [frames,gas,steer] of plan){
        for(let i=0;i<frames;i++){
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[x,z,c.x,c.z]);
        }
      }
      const end=player.on,h=playerModel.halfLength-.91,d=Math.hypot(c.x-x,c.z-z);
      if(c.v||d<8||end?.r.i!==id||end.e> -1.15)throw Error('Missed '+id+' from '+[x,z]);
      const yaw=c.h+Math.atan2(end.tx,end.tz);
      if(Math.abs(Math.sin(yaw))>=.25||(!canReverse(end.r,end.at)&&Math.cos(yaw)>0)||
        [-h,h].some(l=>!(nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)))
        throw Error('Alignment '+[x,z,c.x,c.z]);
      if(!driving.exit(player))throw Error('No exit '+[x,z]);
      trips.push(+d.toFixed(2));
      t.taken=false;ride.indexCar(thingH,t);
    }
    access.nearby=lookup;
    access.leave=leave;
    ride.render();
    return {trips,quality:ride.quality,gl:R.getContext().getError()};
  },spaces);
  assert.equal(result.quality,quality);
  assert.equal(result.gl,0);
  assert.equal(result.trips.length,spaces.length);
  console.log(quality,name,'departures in metres',result.trips);
};
