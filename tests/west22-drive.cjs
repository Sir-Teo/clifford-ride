// 山泉居. Keep the parked cars on the other two tangents in place.
const assert=require('node:assert/strict');
async function check(p,quality){
  const results=await p.evaluate(async()=>{
    const {drivingStreet}=await import('./player-drive.js');
    const W=await import('./world.js'),road=W.roads[22];
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,player,R}=ride;
    const runs=[];
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    for(const t of by[4].a){
      const {x,z,s}=t;
      if(x< -1201||x> -1180||z<369||z>383)continue;
      const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1]].some(([u,v])=>{
        const X=x+Math.cos(s)*u+Math.sin(s)*v,Z=z-Math.sin(s)*u+Math.cos(s)*v;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return lookup(player)?.parked===t;
      });
      if(!door||!driving.enter(player,player,0)||!t.taken||driving.car.x!==x||driving.car.z!==z)throw Error('Entry '+[x,z]);
      const c=driving.car,north=x> -1185;
      function run(frames,steer,gas=.2){
        for(let i=0;i<frames;i++){
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[x,z,c.x,c.z]);
        }
      }
      // The inner car takes a longer lock. Straighten all three before
      // following the road centre into the next straight.
      run(16,0);run(north?47:32,1);run(north?14:10,0);
      for(let i=0;i<180&&(north?c.z>335:c.x< -1154);i++){
        const at=nearRoad(c.x,c.z,r=>r===road).at;
        const [u,v]=W.at(road,at+(north?5:-5));
        const turn=Math.atan2(u-c.x,c.z-v)-c.h;
        run(1,Math.max(-1,Math.min(1,2.4*Math.sin(turn)-.43*c.steer)));
      }
      run(12,0,0);
      const end=player.on,h=playerModel.halfLength-.91,d=Math.hypot(c.x-x,c.z-z);
      if(c.v||d<36||end?.r.i!==22||end.e> -1.15||Math.cos(c.h-(north?0:Math.PI/2))<.98||
        [-h,h].some(l=>!(nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)))
        throw Error('Missed straight '+[x,z,c.x,c.z,c.h,d,end?.r.i]);
      if(!driving.exit(player))throw Error('No exit '+[x,z]);
      runs.push([x,z,c.x,c.z,d]);
      t.taken=false;ride.indexCar(thingH,t);
    }
    access.nearby=lookup;
    ride.render();
    return {runs,quality:ride.quality,gl:R.getContext().getError()};
  });
  assert.equal(results.quality,quality);
  assert.equal(results.runs.length,3);
  assert.equal(results.gl,0);
  console.log(quality,'road 22 departures in metres',results.runs.map(t=>t[4].toFixed(2)));
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/-1183.5/380.49/304/-12/72/2.32',[check]);
