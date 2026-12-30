// Approach the relocated parallel bay from the footway and pull out.
require('./drive-fixture.cjs')('bike/838/-732/0',[async p=>{
  await p.evaluate(()=>{
    const {veh,by,driving,access,clearFoot,surf,blocked,R}=ride;
    veh.length=0;
    const x=838.03,z=-731.94,side=1.65;
    const t=by[4].a.find(a=>a.x===x&&a.z===z);
    if(!t)throw Error('Missing car '+[x,z]);
    const u=Math.sin(t.s),v=Math.cos(t.s),X=x-side*v,Z=z+side*u;
    for(let a=-3;a<=3;a+=.2){
      if(!clearFoot(X+a*u,Z+a*v,.3)||blocked(X+a*u,Z+a*v))throw Error('Footway '+[X,Z,a]);
    }
    const driver={x:X,z:Z,y:surf(X,Z),h:Math.atan2(x-X,Z-z),dist:0};
    if(access.nearby(driver)?.parked!==t||!driving.enter(driver,driver,0,null,true)||!t.taken)
      throw Error('Board '+[x,z]);
    const c=driving.car;
    for(let i=0;i<80;i++){
      driving.move(driver,.05,{gas:.2,steer:i<24?1:i<38?-1:0,wet:0,brake:i>=50},0);
      if(i<50&&c.brake)throw Error('Contact '+[x,z,i,c.x,c.z,c.h]);
    }
    if(c.v||driver.on.r.i!==437||!driving.exit(driver)||R.getContext().getError())throw Error('Exit '+[x,z,c.x,c.z]);
  });
}],false,1);
