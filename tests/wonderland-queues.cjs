// Leave both one-way drop-offs behind the rails at Clifford Wonderland.
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async()=>{
    const W=await import('./world.js'),estate=W.pts(W.D.estate[0]);
    const {drivingStreet}=await import('./player-drive.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad}=ride;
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
    const attempts=[];
    for(const t of by[4].a){
      const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
      const north=x>382&&x<476&&z> -893&&z< -886;
      if(!north&&!(x>330&&x<464&&z> -621&&z< -617))continue;
      const dir=north?1:-1,player={dist:0};
      const door=doors.some(([u,v])=>{
        const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door||!driving.enter(player,player,0))throw Error('Entry '+[x,z]);
      const c=driving.car;
      const rail=u=>north?(u<390.7?-897.9+(390.7-u)*9.8/50.9:
        u<416.3?-900.1+(416.3-u)*2.2/25.6:-900.1+(u-416.3)*2.7/292.5)+5.51:
        (u<335.6?-607.5-(u-299.2)*6.6/36.4:-614.1-(u-335.6)*1.9/262.8)-1.09;
      const line=u=>rail(u)+dir*((north?1.55:1.51)-7.55*Math.min(1,Math.max(0,(dir*u-(north?482.95:-324.85))/13)));
      const stop=north?500:306;
      let hit=false;
      for(const [n,gas,steer] of [[12,-.5,0],[12,0,0],[9,0,-1],[16,.2,-1]]){
        for(let i=0;i<n;i++){
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas&&c.brake){hit=true;break}
        }
        if(hit)break;
      }
      for(let j=0;!hit&&j<1000;j++){
        const target=c.x+dir*3.23;
        const a=Math.atan2(dir*3.23,c.z-line(target))-c.h;
        const steer=Math.max(-1,Math.min(1,3.2*Math.atan2(Math.sin(a),Math.cos(a))-.4*c.steer));
        const brake=dir*(stop-c.x)<=0;
        driving.move(player,.05,{gas:brake?0:.2,steer,brake,wet:0},0);
        if(!brake&&c.brake){hit=true;break}
        if(brake&&!c.v)break;
      }
      const end=player.on;
      const ok=!hit&&c.v===0&&dir*(c.x-stop)>=0&&end?.r.i===(north?724:568)&&end.e< -1.15&&driving.exit(player);
      attempts.push([x,+z.toFixed(2),ok, +c.x.toFixed(2),+c.z.toFixed(2),+c.h.toFixed(2),end?.r.i]);
      if(!ok)driving.park();
      t.taken=false;ride.indexCar(thingH,t);
    }
    ride.render();
    return {attempts,gl:ride.R.getContext().getError()};
  });
  for(const a of report.attempts)console.log(quality,a.join(' '));
  assert.equal(report.attempts.length,18);
  assert.ok(report.attempts.every(a=>a[2]));
  assert.equal(report.gl,0);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/407/-888.05/0',[check],false);
