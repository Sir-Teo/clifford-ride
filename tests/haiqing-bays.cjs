// Local source server only. Physical doors on both internal drives
// and the 17 radial spaces around the fountain. One tick is 50 ms.
const northWest=[155.7,158.7,164.5,170.8,177.2,200.3,219,222];
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async northWest=>{
    const {canReverse}=await import('./road-direction.js');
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
    const counts={455:0,457:0,458:0};
    for(const t of by[4].a){
      if(t.deckY!=null)continue;
      const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
      const lane=nearRoad(x,z,drivingStreet),id=lane?.r.i;
      const rev=-.59375,go=.2;
      let plan;
      if(id===455){
        // The one-way loop bends left. After backing up, stop and
        // turn the wheel to the right before completing the arc.
        const i=Math.round(Math.atan2(x+706,z-148.3)*19/(2*Math.PI)+18.5)%19;
        if((lane.x-x)*sn+(lane.z-z)*cs>0)
          plan=[[17,go,0],[i===3?59:47,go,-1],[9,go,-.32],[12,0,-.32]];
        else if(i===4||i===7)
          plan=[[23,rev,0],[i===4?17:15,rev,-1],[12,0,1],[i===4?22:24,go,1],
            [i===4?27:35,go,-.5],[12,0,-.3]];
        else plan=[[i===2||i===8?22:i>=13?24:23,rev,0],[17,rev,-1],[12,0,1],
          [23,go,1],[19,go,-.31],[12,0,-.31]];
      }else if(id===457){
        // Keep the steering tight to avoid the central rope.
        if(x< -793?northWest.includes(z):[173.3,176.5,222.9].includes(z))
          plan=[[14,go,0],[37,go,1],[17,go,0],[11,0,0]];
        else if(z===209.3)plan=[[13,rev,0],[14,rev,-1],[11,0,1],[31,go,1],[40,go,0],[11,0,0]];
      }else if(id===458){
        if(z===297.1||z===201.4)plan=[[18,go,0],[37,go,1],[17,go,0],[11,0,0]];
        // The two diagonal cars reverse past the same kerb.
        if(Math.hypot(x+622.08,z-149.23)<.001||Math.hypot(x+620.184,z-151.455)<.001)
          plan=[[14,rev,0],[31,rev,1],[11,0,-1],[7,go,-1],[40,go,0],[11,0,0]];
        if(z===308.7)plan=[[30,rev,0],[14,rev,1],[11,0,-1],[27,go,-1],[40,go,0],[11,0,0]];
      }
      if(!plan)continue;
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
      if(c.v||dist<8||!end||end.e>=-1.15||Math.abs(Math.sin(angle))>=.25||
        (!canReverse(end.r,end.at)&&Math.cos(angle)>0)||!driving.exit(player))
        throw Error('Missed '+id+' from '+[x,z]+' at '+[c.x,c.z,c.h,dist,end?.e]);
      counts[id]++;
      min=Math.min(min,dist);
      t.taken=false;ride.indexCar(thingH,t);

    }
    ride.render();
    return {quality:ride.quality,counts,min,gl:ride.R.getContext().getError()};
  },northWest);
  console.log(report);
  assert.equal(report.quality,quality);
  assert.deepEqual(report.counts,{455:17,457:12,458:5});
  assert.equal(report.gl,0);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-790/167/3.1416',[check]);
