// The median, five angled stalls west of the avenue and the last fountain bay.
// Use the same 50 ms pedal and steering steps on both profiles.
const assert=require('node:assert/strict');
async function check(p,quality){
  const report=await p.evaluate(async()=>{
    const {drivingStreet}=await import('./player-drive.js');
    const {canReverse}=await import('./road-direction.js');
    const {access,thingH,by,surf,blocked,clearFoot,driving,veh,nearRoad,playerModel,R}=ride;
    const trips={17:[],18:[],617:[]};
    const bays=[[-134.9,469,21,17],[-270.85,494.22,617,617],
      [-159.4,466.1,18,18],[-159.4,469,18,18],[-159.4,471.9,18,18],[-159.4,474.8,21,18],
      [-159.4,498,18,18]];
    for(const f of veh)f.x=null;
    access.leave=()=>{};
    const lookup=access.nearby;
    access.nearby=p=>lookup(p);
    for(const [X,Z,from,to] of bays){
      const t=by[4].a.find(t=>Math.hypot(t.x-X,t.z-Z)<.01);
      if(!t)throw Error('Missing bay '+[X,Z]);
      const {x,z,s}=t,player={dist:0};
      if(nearRoad(x,z,drivingStreet)?.r.i!==from)throw Error('Unexpected starting road '+[x,z]);
      const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1]].some(([u,v])=>{
        const a=x+Math.cos(s)*u+Math.sin(s)*v,b=z-Math.sin(s)*u+Math.cos(s)*v;
        if(!clearFoot(a,b,.3)||blocked(a,b))return false;
        Object.assign(player,{x:a,z:b,h:Math.atan2(x-a,b-z),y:surf(a,b)});
        return lookup(player)?.parked===t;
      });
      if(!door||!driving.enter(player,player,0)||!t.taken||driving.car.x!==x||driving.car.z!==z)
        throw Error('Cannot get in '+[x,z]);
      const c=driving.car;
      function run(n,gas,steer=0){
        for(let i=0;i<n;i++){
          const v=Math.abs(c.v);
          driving.move(player,.05,{gas,steer,brake:!gas,wet:0},0);
          if(gas?c.brake:v>.551&&!c.v)throw Error('Contact '+[x,z,c.x,c.z]);
        }
      }
      if(to===17){
        // Reverse out towards the northbound avenue, rotate under lock
        // and pull forward well clear of the last median bay.
        run(24,-.59375);run(47,-.59375,-1);run(5,-.59375);run(12,0);
        run(136,.2);
      }else if(to===18){
        // Back out under right lock, then drive south across the two
        // gate mouths. Stop only once the car has cleared 619.
        run(23,-.6);run(22,-.6,1);run(11,0,1);run(10,0,-1);
        const stop=Math.max(504,z+30);
        for(let i=0;i<265&&c.z<stop;i++){
          const heading=Math.PI+Math.atan2(c.x+152,5);
          run(1,.2,Math.max(-1,Math.min(1,2.6*(heading-c.h)-.4*c.steer)));
        }
        if(c.z<stop)throw Error('Missed gate from '+[x,z]);
      }else{
        // Leave the last shoulder stall and stop eastbound on the
        // straight approach to the fountain, before the turn onto 447.
        run(13,.2);run(37,.2,1);run(12,.2);
      }
      run(12,0);
      const end=player.on,h=playerModel.halfLength-.91,d=Math.hypot(c.x-x,c.z-z);
      if(c.v||d<(to===17?24:8)||end?.r.i!==to||canReverse(end.r,end.at)||end.e> -1.15||
        Math.cos(c.h+Math.atan2(end.tx,end.tz))>-.97||
        [-h,h].some(l=>!(nearRoad(c.x+l*Math.sin(c.h),c.z-l*Math.cos(c.h),drivingStreet)?.e<-.5)))
        throw Error('Missed '+to+' from '+[x,z]+' at '+[c.x,c.z,c.h,d,end?.r.i]);
      if(!driving.exit(player))throw Error('No exit '+[x,z]);
      trips[to].push(+d.toFixed(2));
      t.taken=false;ride.indexCar(thingH,t);
    }
    access.nearby=lookup;
    ride.render();
    return {trips,quality:ride.quality,gl:R.getContext().getError()};
  });
  assert.equal(report.quality,quality);
  assert.equal(report.gl,0);
  assert.deepEqual(Object.values(report.trips).map(rows=>rows.length),[1,5,1]);
  console.log(quality,'avenue and fountain departures in metres',report.trips);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-133/468/1.5',[check]);
