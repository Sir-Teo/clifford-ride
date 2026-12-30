// Start just before each parked car, including short unoccupied gaps.
// Try the full westbound approach first and keep the parked row solid.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-132/848.6/-1.57',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {driving,player,veh,thingH,key}=ride;
    veh.length=0;
    const parked=new Set();
    for(let x=-450;x<=-130;x+=3)for(const t of thingH.get(x,846,[]))
      if(t.k===4&&t.x>=-450&&t.x< -120&&Math.abs(t.z-846.4)<.4)parked.add(t);
    if(parked.size!==24)throw Error('Row '+parked.size);
    // Start each probe east of the previous stop, outside the 8 m resume radius.
    const cars=[...parked].sort((a,b)=>a.x-b.x),results=[];
    for(const x of [-132,...cars.map(c=>c.x+5.7)]){
      if(!driving.enter(player,{x,z:848.7,h:-Math.PI/2},0))throw Error('No car');
      const c=driving.car;
      if(Math.abs(c.x-x)>.2||Math.sin(c.h)>-.99)throw Error('Start '+[x,c.x,c.z]);
      let min=Infinity;
      key.w=.46;
      const target=x===-132?-446:x-12;
      for(let k=0;k<900&&c.x>target;k++){
        ride.tick(.05);
        if(!c.v||c.brake||Math.abs(c.z-849.6)>1.4)throw Error('Obstruction '+[x,c.x,c.z,c.v,c.brake,player.on.r.i]);
        for(const t of cars)if(Math.abs(t.x-c.x)<5.2)min=Math.min(min,c.z-t.z);
      }
      if(c.x>target||min<2.1)throw Error('Clearance '+[x,c.x,c.z,min]);
      key.w=0;key[' ']=1;
      for(let i=0;i<20;i++)ride.tick(.05);
      key[' ']=0;
      if(c.v||!driving.exit(player))throw Error('Exit '+[x,c.x,c.z]);
      results.push(min);
    }
    ride.render();
    if(ride.R.getContext().getError())throw Error('WebGL');
    return results;
  });
  console.log(q,runs.length,Math.min(...runs));
  assert.equal(runs.length,25);
}],false,25);
