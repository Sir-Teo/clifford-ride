// Start on the west footway, leave each parallel bay and pass Fifteenth.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/94.25/-437/1.57',[async(p,q)=>{
  const trips=await p.evaluate(async()=>{
    const {bendParking}=await import('./luyi-east-parking.js');
    const {roads}=await import('./world.js');
    const {by,driving,access,blocked,clearFoot,surf,veh,R}=ride;
    const trips=[];
    for(const f of veh)f.x=null;
    const {leave,nearby}=access;
    access.leave=()=>{};
    access.nearby=p=>nearby(p);
    for(const {x,z,parkModel} of bendParking(roads[580])){
      const t=by[4].a.find(o=>o.x===x&&o.z===z);
      const player={dist:0,x:x-1.56,z,h:Math.PI/2,y:surf(x-1.56,z)};
      if(!t||blocked(player.x,z)||!clearFoot(player.x,z,.3)||nearby(player)?.parked!==t||
         !driving.enter(player,player,0)||!t.taken)throw Error('Door '+[player.x,z]);
      const c=driving.car;
      for(let i=0;i<280&&c.z< -415;i++){
        const dx=98.15-c.x,dz=5.2;
        const steer=2*(Math.cos(c.h)*dx+Math.sin(c.h)*dz)/(.225*(dx*dx+dz*dz));
        driving.move(player,.05,{gas:.2,steer,brake:false,wet:0},0);
        if(c.brake)throw Error('Contact '+[z,c.x,c.z,c.h]);
      }
      for(let i=0;i<16;i++)driving.move(player,.05,{gas:0,steer:0,brake:true,wet:0},0);
      if(c.v||c.k!==parkModel||player.on?.r.i!==580||Math.abs(c.x-98.15)>.3||c.z< -415||
         !driving.exit(player))throw Error('Exit '+[c.x,c.z,c.v,c.k]);
      trips.push([z,c.x,c.z]);
      t.taken=false;
      ride.indexCar(ride.thingH,t);
    }
    Object.assign(access,{leave,nearby});
    ride.render();
    if(R.getContext().getError())throw Error('WebGL');
    return trips;
  });
  console.log(q,trips);
  assert.equal(trips.length,2);
}],false,2);
