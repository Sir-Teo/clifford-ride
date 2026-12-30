// Meet the simulated oncoming driver alongside the parked row on 湖景一街.
// Seed one real traffic body, then steer and accelerate via the normal inputs.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-407/852/1.57',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads}=await import('./world.js');
    const {resetTurns}=await import('./traffic-turns.js');
    const {driving,veh,player,playerModel,cam,thingH,R,key}=ride;
    const road=roads[647],mid=-381.7,results=[];
    // The 24 m westbound start is immediately behind a parked car.
    // Previously the starter stopped after 0.69 m despite a clear lane.
    const row=thingH.get(mid,848,[]).filter(o=>o.k===4&&Math.abs(o.x-mid)<7);
    if(row.length!==3)throw Error('Missing parked cars '+row.length);
    const sedan=veh[0],coach=veh.find(f=>f.bus);
    veh.length=1;
    for(const [dir,car,from] of [[1,sedan,24],[1,coach,37],[-1,coach,37],[-1,sedan,24]]){
      veh[0]=car;
      car.x=null;
      const x=mid-dir*from,z=dir>0?852.1:848.85;
      if(!driving.enter(player,{x,z,h:dir*Math.PI/2},0))throw Error('Enter');
      const c=driving.car,rear=playerModel.axles?.rear??1.35;
      if(Math.abs(c.x-x)>2||Math.sin(c.h)*dir<.99)throw Error('Start '+[c.x,c.z,c.h]);
      resetTurns(car);
      Object.assign(car,{x:null,z:null,r:road,d:road.p[0][0]-mid-dir*(from===24?42:63),dir,h:-dir*Math.PI/2,v:6.3,sp:6.3});
      // Check lateral centre spacing over the entire body overlap,
      // allowing 5.3 m for the coach half-length and 2.7 m for cars.
      const overlap=car.bus?8:5.4;
      let meet=null,park=Infinity,pass=Infinity,traffic=Infinity;
      for(let j=0;j<420;j++){
        const dz=z-c.z-rear*Math.cos(c.h),dx=dir*4.5+rear*Math.sin(c.h);
        const steer=2*(dx*Math.cos(c.h)+dz*Math.sin(c.h))/(dx*dx+dz*dz)/.225;
        key.w=.2;
        key.d=Math.min(1,Math.max(0,steer));
        key.a=Math.min(1,Math.max(0,-steer));
        ride.tick(.05);
        if(Math.abs(c.x-car.x)<overlap)pass=Math.min(pass,Math.abs(c.z-car.z));
        for(const o of row){
          if(Math.abs(c.x-o.x)<5.4)park=Math.min(park,Math.abs(c.z-o.z));
          if(Math.abs(car.x-o.x)<overlap)traffic=Math.min(traffic,Math.abs(car.z-o.z));
        }
        if(!meet&&dir*(c.x-car.x)>=0){
          meet=[c.x,c.z,car.x,car.z,c.v,car.v];
          ride.render();
          const view=cam.position.clone().set(c.x,c.y+.75,c.z).project(cam);
          if(!(Math.hypot(view.x,view.y)<1&&Math.abs(view.z)<1)||R.getContext().getError())throw Error('Camera');
        }
        if(!c.v||c.brake||player.on.r!==road||car.r!==road||car.v<1)
          throw Error('Lost lane '+[dir,j,c.x,c.z,c.v,car.x,car.z,car.v,park,pass,traffic]);
        if(dir*(c.x-mid)>24)break;
      }
      key.a=key.d=key.w=0;
      key[' ']=1;
      for(let j=0;j<10;j++)ride.tick(.05);
      key[' ']=0;
      if(c.v||!driving.exit(player))throw Error('Exit');
      results.push({dir,bus:car.bus,meet,park,traffic,pass,end:c.x});
    }
    return results;
  });
  console.log(q,runs);
  assert.equal(runs.length,4);
  for(const run of runs){
    assert.ok(run.meet&&Math.abs(run.meet[0]+381.7)<2&&run.meet[4]>3&&run.meet[5]>5);
    assert.ok(Number.isFinite(run.park+run.traffic+run.pass));
    assert.ok(run.park>2.2&&run.traffic>(run.bus?2.45:2.2)&&run.pass>2.9);
    assert.ok((run.end+381.7)*run.dir>24);
  }
}],false,4);
