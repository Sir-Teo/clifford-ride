// All 57 radial cars at the kettle fountain. Ticks are 50 ms.
// Run with SHOTS=/tmp to record the straight and curved approaches.
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async save=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,player,R,cam}=ride;
    const counts={inner:0,outer:0},shots={};
    let minimum=Infinity;
    function frame(name){
      for(let i=0;i<10;i++)ride.tick(.05);
      ride.render();
      const c=driving.car,centre=cam.position.clone().set(c.x,c.y+.75,c.z).project(cam);
      if(Math.max(Math.abs(centre.x),Math.abs(centre.y),Math.abs(centre.z))>1||R.getContext().getError())
        throw Error('Camera '+name);
      if(save)shots[name]=R.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
    // At the inner bays the radial turn is longer, but less straight
    // travel is needed to stop aligned with the curve at its eastern end.
    function* turns(inner,pull){
      const gas=pull?.2:-.59375;
      const schedules=inner?(pull?[[29,39],[29,38]]:[[16,37],[16,38]]):
        pull?[[20,34]]:[[13,39],[11,37],[12,39],[12,37],[10,37],[11,36]];
      for(const [lead,hold] of schedules)for(const steer of [-1,1])for(const roll of [17,8])
        yield [[lead,gas,0],[hold,gas,steer],[roll,gas,0],[12,0,0]];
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
      if(x< -359||x> -270||z< -287||z> -198)continue;
      const lane=nearRoad(x,z,drivingStreet),id=lane?.r.i;
      if(id!==68||lane.e>7)continue;
      const inner=Math.hypot(x+314.5,z+242.45)<35;
      const pull=(lane.x-x)*sn+(lane.z-z)*cs>0;
      const door=doors.some(([u,v])=>{
        const X=x+cs*u+sn*v,Z=z-sn*u+cs*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door)throw Error('No door '+[x,z]);
      const start={...player};
      const row=inner?'inner':'outer';
      const shot=x===-347.3&&z===-219.3||Math.abs(x+288.35537)<.01;
      let success=false;
      for(const stages of turns(inner,pull)){
        Object.assign(player,start);
        if(!driving.enter(player,player,0)||driving.car.x!==x||driving.car.z!==z)throw Error('Entry '+[x,z]);
        const c=driving.car;
        if(shot)frame(row+'-start');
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
          if(shot)frame(row+'-end');
          minimum=Math.min(minimum,Math.hypot(c.x-x,c.z-z));
          success=driving.exit(player);
        }
        driving.park();t.taken=false;ride.indexCar(thingH,t);
        if(success)break;
      }
      if(!success)throw Error('No departure from '+[x,z]);
      counts[row]++;
    }
    return {quality:ride.quality,counts,minimum,shots};
  },!!process.env.SHOTS);
  assert.equal(report.quality,quality);
  assert.deepEqual(report.counts,{inner:37,outer:20});
  if(process.env.SHOTS)for(const [name,jpeg] of Object.entries(report.shots))
    require('node:fs').writeFileSync(require('node:path').join(process.env.SHOTS,quality+'-68-'+name+'.jpg'),Buffer.from(jpeg,'base64'));
  console.log(quality,report.counts,'minimum displacement',report.minimum);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-309/-208/0',[check],true,57);
