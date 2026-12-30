// Check both ends and each south kerb bay beside 毓正小学.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-1300/-70/1.5',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {seg}=await import('./navigation.js');
    const {veh,by,driving,access,clearFoot,surf,blocked,R}=ride;
    veh.length=0;
    const road=roads[1049],row=[];
    for(const t of by[4].a){
      if(t.z< -69||t.z> -60||t.x< -1481||t.x> -1120)continue;
      for(let i=1;i<road.p.length;i++){
        const [m,,,u]=seg(t.x,t.z,road.p[i-1],road.p[i]);
        if(m<3){
          const d=road.L[i-1]+u*(road.L[i]-road.L[i-1]);
          row.push({t,d});
          break;
        }
      }
    }
    row.sort((a,b)=>b.d-a.d);
    for(const {t,d} of row){
      const [X,Z,u,v]=at(road,d),x=X-v*5,z=Z+u*5;
      const driver={x,z,h:Math.atan2(v,u),y:surf(x,z),dist:0};
      if(!clearFoot(x,z,.32)||blocked(x,z)||access.nearby(driver)?.parked!==t||
        !driving.enter(driver,driver,0,null,true)||!t.taken)throw Error('Board '+d);
      const c=driving.car;
      for(let i=0;i<80;i++){
        driving.move(driver,.05,{gas:.2,steer:i<24?-1:i<48?1:0,wet:0,brake:i>=50},0);
        if(i<50&&c.brake)throw Error('Contact '+[d,i,c.x,c.z]);
      }
      if(c.v||driver.on.r!==road||!driving.exit(driver))throw Error('Exit '+[d,c.x,c.z]);
    }
    ride.render();
    return {count:row.length,gl:R.getContext().getError()};
  });
  console.log(q,result);
  assert.deepEqual(result,{count:21,gl:0});
}],false,21);
