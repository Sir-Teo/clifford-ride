// Check access from the raised east pavement at every occupied bay.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/116/343.7/0',[async(p,q)=>{
  const count=await p.evaluate(async()=>{
    const {lakeviewItems}=await import('./lakeview-verges.js');
    const {lakeviewRow}=await import('./lakeview-parking.js');
    const {player,driving,thingH,clearFoot,blocked,surf,veh}=ride;
    veh.length=0;
    const cars=lakeviewItems().concat(lakeviewRow());
    for(const {x,z} of cars){
      const bay=thingH.get(x,z).find(o=>o.x===x&&o.z===z&&o.k===4);
      if(!bay)throw Error('Missing '+[x,z]);
      let found=false;
      for(const delta of [0,.62,-.62,1.3,-1.3]){
        const u=x+1.73,v=z+delta;
        if(!clearFoot(u,v,.32)||blocked(u,v))continue;
        Object.assign(player,{x:u,z:v,y:surf(u,v),h:-Math.PI/2});
        if(driving.nearby(player)?.parked===bay){found=true;break}
      }
      if(!found||!driving.enter(player,player,0))throw Error('Board '+[x,z]);
      if(Math.hypot(driving.car.x-x,driving.car.z-z)>.001||!driving.exit(player))
        throw Error('Exit '+[x,z]);
    }
    return cars.length;
  });
  assert.equal(count,61);
  console.log(q,count,'cars accessible');
}],false,61);
