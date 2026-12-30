// Northern curve of 祈福广场, local source server only. Each stage
// gives 50 ms ticks, throttle (negative to reverse), and steering.
// Zero throttle means brake to a halt while turning the wheel.
const rev=-.59375,gas=.2;
const swing=(straight,turn)=>[[7,rev,-1],[10,0,1],[straight,gas,0],[turn,gas,1],[8,gas,0],[12,0,0]];
const back=(start,turn,lock,follow)=>[[start,rev,0],[turn,rev,1],[12,0,-1],
  [lock,gas,-1],[40,gas,follow],[12,0,0]];
const spaces=[
  [389.1,-991.2,swing(3,61)],
  [389,-996.7,[[13,gas,1],[10,0,-1],[13,rev,-1],[10,0,1],[52,gas,1],[12,0,0]]],
  [390.3,-1001.2,back(12,13,19,.4)],
  [393,-1004.7,back(12,13,16,0)],
  [396.5,-1007.5,back(12,16,19,.4)],
  [405.6,-1011.9,swing(3,58)],
  [421.7,-1014.6,swing(6,55)],
  [458.2,-1033.8,back(18,16,19,.4)],
  [459.5,-1036.2,back(12,13,19,0)],
  [467.1,-1046.4,back(12,13,19,.4)]
];
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async spaces=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {access,thingH,by,playerModel,surf,blocked,clearFoot,driving,veh,nearRoad}=ride;
    let min=Infinity;
    const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
      [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
    // Restore the original row after every attempt. Other parked cars
    // remain solid. Do not queue moving vehicles across scripted runs.
    ride.tick(.05);ride.render();
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    let tested=0;
    for(const [x,z,plan] of spaces){
      const t=by[4].a.find(a=>a.x===x&&a.z===z&&a.deckY==null);
      if(!t||nearRoad(x,z,drivingStreet)?.r.i!==538)throw Error('Missing space '+[x,z]);
      const sn=Math.sin(t.s),cs=Math.cos(t.s);
      const player={dist:0};
      const door=doors.some(([u,v])=>{
        const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door)throw Error('No door '+[x,z]);
      if(!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)
        throw Error('Entry '+[x,z]);
      const c=driving.car;
      const step=(gas,steer)=>{
        const v=Math.abs(c.v);
        driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
        if(gas?c.brake:v>.551&&!c.v)throw Error('Blocked from '+[x,z]+' at '+[c.x,c.z]);
      };
      for(const [n,g,u] of plan)
        for(let i=0;i<n;i++)step(g,u);
      const end=player.on,dist=Math.hypot(c.x-x,c.z-z);
      const angle=end&&c.h+Math.atan2(end.tx,end.tz);
      const h=playerModel.halfLength-.91;
      if(c.v||dist<8||end?.r.i!==538||end.e>=-1.15||Math.abs(Math.sin(angle))>=.25||
        Math.cos(angle)>=0||![-h,h].every(d=>nearRoad(c.x+d*Math.sin(c.h),c.z-d*Math.cos(c.h),drivingStreet)?.e<-.5)||
        !driving.exit(player))throw Error('Missed 538 from '+[x,z]+' at '+[c.x,c.z,c.h,dist,end?.e]);
      tested++;
      min=Math.min(min,dist);
      t.taken=false;ride.indexCar(thingH,t);
    }
    ride.render();
    return {quality:ride.quality,tested,min,gl:ride.R.getContext().getError()};
  },spaces);
  console.log(report);
  assert.equal(report.quality,quality);
  assert.equal(report.tested,10);
  assert.equal(report.gl,0);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/386/-990/0',[check]);
