// Keep both bodies in view until the follower is 20 m into its exit.
// The reverse lane at 458 is the return leg of the same vehicle.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-645/362/0',[async(p,q)=>{
  const summary=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {veh,by,tick}=ride,advance=roadFollower(roads);
    function gap(f,t){
      const X=t.x-f.x,Z=t.z-f.z;
      const a=Math.abs(Math.cos(t.h-f.h)),b=Math.abs(Math.sin(t.h-f.h));
      const axis=(p,q)=>Math.max(Math.abs(X*Math.sin(p.h)+Z*Math.cos(p.h))-p.l-q.l*a-q.w*b,
        Math.abs(X*Math.cos(p.h)-Z*Math.sin(p.h))-p.w-q.w*a-q.l*b);
      return Math.max(axis(f,t),axis(t,f));
    }
    const pools=[veh.filter(f=>!f.bus),veh.filter(f=>f.bus)];
    const results=[];
    const junction=roads[20].L[37];
    for(const [id,out,origin,cross,through] of [[457,459,0],[458,458,0],[1049,20,junction],[1049,20,junction,true],[1049,20,junction,false,true]]){
      const r=roads[id],dir=id===458?-1:1;
      const [x,z]=at(r,dir>0?r.len:0);
      // Keep the player off the main-road approach.
      if(id===1049)ride.hop(...at(r,r.len-95).slice(0,2),0);
      else ride.hop(x+36,z+39,0);
      const spaces=cross?[-14,-9,-4,0,4,9,14]:through?[-9,0,9]:[17,22,29];
      const row=by[4].a.filter(t=>t.deckY==null&&Math.abs(t.x-x)<42&&Math.abs(t.z-z)<42)
        .map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
      for(const wet of [0,1])for(const swap of [0,1])for(let mask=0;mask<4;mask++)for(const space of spaces){
        ride.setRain(!!wet);
        ride.weather.wet.value=wet;
        veh.length=0;
        for(let k=0;k<2;k++){
          const f=pools[mask>>k&1][k],left=29+space*k;
          const incoming=cross&&k,main=(cross||through)&&k,road=main?roads[20]:r;
          const d=main?origin-left:dir>0?r.len-left:left,[,,u,v]=at(road,d),sp=f.bus?7:9;
          Object.assign(f,{r:road,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null,braking:0,wait:0});
          resetTurns(f);
          turnSpeed(f,advance,()=>incoming?0:.99);
          if(through&&k?f.plan.exit<origin+20:f.plan.next.r.i!==(incoming?id:out)||f.plan.next.dir!==(incoming?-1:1))throw Error('Wrong exit '+id);
          veh.push(f);
        }
        if(swap)veh.reverse();
        let parked=Infinity,meeting=Infinity,closest,j=0;
        for(;j<800;j++){
          tick(.05);
          const bodies=veh.map(f=>({x:f.x,z:f.z,h:f.h,l:f.bus?5.3:2.5,w:f.bus?1.25:1.01}));
          const g=gap(...bodies);
          if(g<meeting){meeting=g;closest=veh.map(f=>[f.r.i,+f.d.toFixed(2),f.dir])}
          for(const f of bodies)for(const t of row)
            if(Math.abs(f.x-t.x)<11&&Math.abs(f.z-t.z)<11)parked=Math.min(parked,gap(f,t));
          const clear=f=>f.r.i===out&&f.dir===1&&f.d>=origin+20;
          if(cross ? veh.some(clear)&&veh.some(f=>f.r===r&&f.dir===-1&&f.d<=r.len-20) : veh.every(clear))break;
        }
        results.push({id,cross,through,mask,space,wet,swap,parked,meeting,closest,j});
      }
    }
    return results;
  });
  assert.equal(summary.length,304);
  for(const r of summary){
    assert.ok(r.j<800&&r.meeting>.05&&r.parked>.05,JSON.stringify(r));
  }
  for(const id of [457,458,1049]){
    const runs=summary.filter(r=>r.id===id);
    console.log(q,id,runs.length,Math.min(...runs.map(r=>r.meeting)),Math.min(...runs.map(r=>r.parked)));
  }
}],false);
