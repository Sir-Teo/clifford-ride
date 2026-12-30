// 祈福医院, the two sharp bends on the service road east of No. 2.
// Each stage is [50 ms ticks, throttle, steer]. Zero throttle brakes.
const assert=require('node:assert/strict');
const reverse=-.59375;
const bays=[
  [-184,-639.1,[[7,reverse,0],[41,reverse,-1],[22,reverse,0]]],
  [-184,-647,[[16,.2,0],[21,.2,1],[16,.2,0]]],
  [-186.8,-731.8,[[10,.2,0],[37,.2,1],[7,.2,0]]],
  [-190.6,-734.2,[[29,reverse,-1],[12,0,0],[65,.2,0]]]
];
async function check(p,quality){
  const report=await p.evaluate(async bays=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,player,R}=ride;
    const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
      [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
    // Keep the rest of the parked fleet in the original bays.
    veh.length=0;
    access.leave=()=>{};
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    const distances=[];
    for(const [x,z,plan] of bays){
      const t=by[4].a.find(t=>t.x===x&&t.z===z);
      const sn=Math.sin(t.s),cs=Math.cos(t.s);
      const door=doors.some(([u,v])=>{
        const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door||!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)
        throw Error('Entry '+[x,z]);
      const c=driving.car;
      for(const [frames,gas,steer] of [...plan,[12,0,0]])for(let i=0;i<frames;i++){
        const v=Math.abs(c.v);
        driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
        if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[x,z,c.x,c.z,c.h]);
      }
      const end=player.on,h=playerModel.halfLength-.91,dist=Math.hypot(c.x-x,c.z-z);
      if(c.v||dist<8||end?.r.i!==610||end.e>=-1.15||
        Math.abs(Math.sin(c.h+Math.atan2(end.tx,end.tz)))>=.25||
        ![-h,h].every(l=>nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)||
        !driving.exit(player))throw Error('Missed 610 '+[x,z,c.x,c.z,c.h]);
      distances.push(dist);
      t.taken=false;ride.indexCar(thingH,t);
    }
    ride.render();
    return {distances,quality:ride.quality,gl:R.getContext().getError()};
  },bays);
  assert.equal(report.quality,quality);
  assert.equal(report.gl,0);
  assert.equal(report.distances.length,4);
  console.log(quality,'610',report.distances);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-181/-643/0',[check],true,4);
