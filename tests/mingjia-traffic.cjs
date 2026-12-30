// Meet moving traffic on both sides of the kindergarten lane. Start on
// the usual lane centre, then use normal controls past the old kerb row.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/924.6/-630.5/-2.76',[async(p,q)=>{
  const results=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {resetTurns}=await import('./traffic-turns.js');
    const {driving,veh,player,key,R}=ride,r=roads[268],out=[];
    const sedan=veh.find(o=>!o.bus),coach=veh.find(o=>o.bus);
    const [a,b,u,v]=at(r,0);
    const station=o=>(o.x-a)*u+(o.z-b)*v;
    const offset=o=>(o.z-b)*u-(o.x-a)*v;
    veh.length=1;
    for(const dir of [1,-1])for(const f of [sedan,coach]){
      veh[0]=f;f.x=null;
      const d=64-dir*(f.bus?34:39),[x,z]=at(r,d);
      const h=Math.atan2(dir*u,-dir*v);
      if(!driving.enter(player,{x:x-v*dir*1.75,z:z+u*dir*1.75,h},0))throw Error('Enter');
      const car=driving.car;
      resetTurns(f);
      Object.assign(f,{x:null,z:null,r,d:64+dir*49,dir:-dir,h:Math.atan2(-dir*u,-dir*v),v:5,sp:5});
      let gap=Infinity,travel=0,overlap=0;
      for(let i=0;i<500;i++){
        key.w=.22;
        ride.tick(.05);
        travel=(station(car)-d)*dir;
        if(player.on.r!==r||f.r!==r||car.brake||!car.v||f.v<1)
          throw Error('Lane '+[dir,i,travel,station(f),car.v,f.v,offset(car),offset(f)]);
        if(Math.abs(station(car)-station(f))<(f.bus?8:5.4)){
          if(!overlap++)ride.render();
          gap=Math.min(gap,dir*(offset(car)-offset(f)));
        }
        if((station(car)-station(f))*dir>12)break;
      }
      key.w=0;key[' ']=1;
      for(let j=0;j<10;j++)ride.tick(.05);
      key[' ']=0;
      if(car.v||!driving.exit(player)||R.getContext().getError())throw Error('Exit');
      out.push({dir,bus:f.bus,travel,overlap,gap});
    }
    return out;
  });
  console.log(q,results);
  assert.equal(results.length,4);
  for(const r of results)assert.ok(r.overlap>=12&&r.gap>3&&r.travel>32);
}],false,4);
