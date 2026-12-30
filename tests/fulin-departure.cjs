// Enter through a clear door, reverse and pull left out of each parallel space.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/858/144/0',[async(p,q)=>{
  const runs=await p.evaluate(()=>{
    const {player,by,driving,blocked,clearFoot,nearRoad,surf,veh,access,thingH}=ride;
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const out=[];
    for(const z of [143,149.2,155.4]){
      const t=by[4].a.find(t=>t.x===855.1&&t.z===z);
      if(!t)throw Error('Missing car '+z);
      const {x,s}=t;
      const door=[1.6,-1.6].some(d=>{
        const X=x+d*Math.cos(s),Z=z-d*Math.sin(s);
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z),v:0,on:nearRoad(X,Z)});
        return clearFoot(X,Z,.3)&&!blocked(X,Z)&&driving.nearby(player)?.parked===t;
      });
      if(!door||!driving.enter(player,player,0))throw Error('Door '+z);
      let stops=0;
      for(const [n,gas,steer,brake] of [[10,-1,0],[10,0,-1,true],[23,.25,-1],[23,.25,1],[22,.25,0],[14,0,0,true]])
        for(let j=0;j<n;j++){
          driving.move(player,.05,{gas,steer,brake:!!brake,wet:0},0);
          if(!brake&&driving.car.brake)stops++;
        }
      out.push({z,s,road:player.on?.r.i,e:player.on?.e,stops,dx:player.x-x,dz:player.z-z,v:player.v});
      driving.park();t.taken=false;ride.indexCar(thingH,t);
    }
    ride.render();
    return out;
  });
  console.log(q,runs);
  for(const r of runs)assert(r.road===698&&r.e< -1.5&&!r.stops&&r.dz>10&&r.v===0);
}],false);
