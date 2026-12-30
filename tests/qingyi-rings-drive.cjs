// Depart every occupied radial bay at the two ends of 青怡路.
// Ticks are 50 ms. Run again with WEBKIT=1 for the compact fleet.
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async save=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,player,R,cam}=ride;
    const counts={},shots={};
    const frame=name=>{
      for(let i=0;i<10;i++)ride.tick(.05);
      ride.render();
      const c=driving.car,q=cam.position.clone().set(c.x,c.y+.75,c.z).project(cam);
      if(!(Math.hypot(q.x,q.y)<1&&Math.abs(q.z)<1)||R.getContext().getError())throw Error('Camera '+name);
      if(save)shots[name]=R.domElement.toDataURL('image/jpeg',.89).split(',')[1];
    };
    // In a circular lane the tangent rotates during the manoeuvre.
    // The inner rank needs more than a quarter turn, the outer less.
    function* turns(inner,pull){
      const gas=pull?.2:-.59375;
      for(const steer of [-1,1]){
        for(const start of inner?(pull?[22]:[15,12]):[pull?21:16])
          for(const lock of inner?[48,46,50]:[32,30,34])
            yield [[start,gas,0],[lock,gas,steer],[15,gas,0],[10,0,0]];
        if(!inner&&!pull)for(const finish of [17,21])
          yield [[16,gas,0],[25,gas,steer],[16,0,-steer],[finish,.2,-steer],[24,.2,0],[10,0,0]];
      }
    }
    const doors=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1],
      [1.48,-1],[-1.48,-1],[.85,3.1],[-.85,3.1],[.85,-3.1],[-.85,-3.1]];
    // Restore the original row after every attempt. Other parked cars
    // remain solid. Do not queue moving vehicles across scripted runs.
    veh.length=0;
    access.leave=()=>{};
    // Every trial uses a fresh door selection instead of a shortcut
    // back to the car driven by the previous trial.
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    for(const t of by[4].a){
      const {x,z,s}=t,sn=Math.sin(s),cs=Math.cos(s);
      if(x< -345||x> -285||Math.min(Math.abs(z+521.8),Math.abs(z-22.35))>28)continue;
      const lane=nearRoad(x,z,drivingStreet),id=lane?.r.i;
      if(id!==90&&id!==574)continue;
      const north=id===90,inner=Math.hypot(x+(north?315.55:313.55),z+(north?521.8:-22.35))<(north?19.1:16.75);
      const pull=(lane.x-x)*sn+(lane.z-z)*cs>0;
      const door=doors.some(([u,v])=>{
        const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door)throw Error('No door '+[x,z]);
      const start={...player};
      const key=id+(inner?'inner':'outer');
      let success=false;
      for(const stages of turns(inner,pull)){
        Object.assign(player,start);
        if(!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)throw Error('Entry '+[x,z]);
        const c=driving.car;
        if(!counts[key])frame(key+'-bay');
        let hit=false;
        drive:for(const [frames,gas,steer] of stages)for(let i=0;i<frames;i++){
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v){hit=true;break drive}
        }
        const end=player.on,h=playerModel.halfLength-.91;
        if(!hit&&!c.v&&Math.hypot(c.x-x,c.z-z)>=8&&end?.r.i===id&&end.e< -1.15&&
          Math.abs(Math.sin(c.h+Math.atan2(end.tx,end.tz)))<.25&&
          [-h,h].every(l=>nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)){
          if(!counts[key])frame(key+'-lane');
          success=driving.exit(player);
        }
        driving.park();t.taken=false;ride.indexCar(thingH,t);
        if(success)break;
      }
      if(!success)throw Error('No departure '+[id,x,z]);
      counts[key]=(counts[key]??0)+1;
    }
    return {quality:ride.quality,counts,shots};
  },!!process.env.SHOTS);
  assert.equal(report.quality,quality);
  assert.deepEqual(report.counts,{'90inner':12,'90outer':16,'574inner':9,'574outer':7});
  if(process.env.SHOTS)for(const [k,v] of Object.entries(report.shots))
    require('node:fs').writeFileSync(require('node:path').join(process.env.SHOTS,quality+'-'+k+'.jpg'),Buffer.from(v,'base64'));
  console.log(quality,report.counts);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('campus/gardengate',[check],false);
