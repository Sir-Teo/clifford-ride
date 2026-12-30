// Use a real car through both breaks in the 湖景一街 parking row.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-33/851/1.57',[async(p,q)=>{
  const result=await p.evaluate(()=>{
    const {driving,player,veh,playerModel,key}=ride;
    veh.length=0;
    if(!driving.enter(player,{x:-33,z:851,h:Math.PI/2},0))throw Error('Entry');
    const c=driving.car,rear=playerModel.axles?.rear??1.35;
    const route=[[-33,851.3],[-15,851.3],[-11,852.3],[-9,855],[-9,861],[-8,864],[-5,866],[-2,866.5],
      [27,866.5],[30,865.9],[32,864],[33,861],[33,853],[32,850],[29,848],[25,847.5],[8,847.5]];
    let dist=0,max=0,visits=0;
    for(let j=1;j<route.length;j++){
      const [a,b]=route[j-1],[x,z]=route[j],l=Math.hypot(x-a,z-b),u=(x-a)/l,v=(z-b)/l;
      while((x-c.x)*u+(z-c.z)*v>0){
        const d=Math.min(l,(c.x-a)*u+(c.z-b)*v+3.1);
        const dx=a+u*d-c.x+rear*Math.sin(c.h),dz=b+v*d-c.z-rear*Math.cos(c.h);
        const steer=2*(dx*Math.cos(c.h)+dz*Math.sin(c.h))/(dx*dx+dz*dz)/.225;
        key.w=.16;
        key.d=Math.min(1,Math.max(0,steer));
        key.a=Math.min(1,Math.max(0,-steer));
        const X=c.x,Z=c.z;
        ride.tick(.05);
        max=Math.max(max,c.z);
        if(c.z>861&&c.z<862)visits|=c.x<0?1:2;
        dist+=Math.hypot(c.x-X,c.z-Z);
        if(c.brake||!c.v||dist>140)throw Error('Lost line '+[j,c.x,c.z,c.h,c.v]);
      }
      if(j===9)ride.render();
    }
    key.a=key.d=key.w=0;key[' ']=1;
    for(let j=0;j<9;j++)ride.tick(.05);
    key[' ']=0;
    if(c.v||player.on.r.i!==647||!driving.exit(player))throw Error('Exit');
    ride.render();
    return {dist,max,visits,gl:ride.R.getContext().getError()};
  });
  assert.ok(result.dist>85&&result.max>866&&result.visits===3&&result.gl===0);
  console.log(q,result);
}],false,1);
