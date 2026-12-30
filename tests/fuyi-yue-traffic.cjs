// Use the live traffic step for both circular approaches and the
// complete 福怡路 return. Seed only the initial junction choice.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-454/831/0',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {veh,by,tick,R}=ride,advance=roadFollower(roads);
    const bodies=[veh.find(f=>!f.bus),veh.find(f=>f.bus)],results=[];
    const parked=by[4].a.filter(t=>t.deckY==null&&Math.abs(t.x+483)<22&&t.z>865&&t.z<905);
    if(parked.length!==6)throw Error('Expected six parallel bays, found '+parked.length);
    veh.length=1;
    for(const [id,d,dir,end,reach] of [
      [649,1689,1,648,3],[646,11,1,645,24],[1109,6,1,1108,5]
    ]){
      const yue=id===1109,back=id===646;
      const [cx,cz,radius]=yue?[-969.2,666.6,5.25]:[-482.9,849.8,9.28];
      ride.hop(cx+34,cz-16,0);
      for(const f of bodies){
        if(yue&&f.bus)continue; // coaches cannot enter a 3.75 m lane
        veh[0]=f;
        const r=roads[id],[,,u,v]=at(r,d),sp=f.bus?7:9;
        const w=f.bus?1.25:1.01,l=f.bus?5.3:2.5;
        Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null});
        resetTurns(f);
        turnSpeed(f,advance,()=>.99);
        let min=Infinity,side=0,outer=0,crossed=false,done=false;
        for(let j=0;j<650;j++){
          const x=f.x,z=f.z,old=f.d,road=f.r;
          tick(.05);
          if(!f.r||f.r.i!==end&&f.r.i!==id)throw Error('Wrong turn '+[id,f.r?.i]);
          const s=Math.sin(f.h),c=Math.cos(f.h);
          if(x!=null)side=Math.max(side,Math.abs((f.x-x)*c-(f.z-z)*s));
          if(back){
            outer=Math.max(outer,f.z+l*Math.abs(c)+w*Math.abs(s));
            for(const t of parked){
              const dx=t.x-f.x,dz=t.z-f.z;
              const a=Math.abs(Math.cos(t.s-f.h)),b=Math.abs(Math.sin(t.s-f.h));
              const axis=(h,W,L,B,A)=>Math.max(Math.abs(dx*Math.sin(h)+dz*Math.cos(h))-L-A*a-B*b,
                Math.abs(dx*Math.cos(h)-dz*Math.sin(h))-W-B*a-A*b);
              min=Math.min(min,Math.max(axis(f.h,w,l,1.04,2.52),axis(t.s,1.04,2.52,w,l)));
            }
          }else{
            const dx=f.x-cx,dz=f.z-cz;
            min=Math.min(min,Math.hypot(Math.max(0,Math.abs(dx*s+dz*c)-l),Math.max(0,Math.abs(dx*c-dz*s)-w))-radius);
            if(f.r===road&&old>f.d)crossed=true;
          }
          if(f.r.i===end&&(back||crossed)&&f.d>=reach){done=true;break}
        }
        if(!done)throw Error('Incomplete '+[id,f.d]);
        results.push({id,bus:f.bus,min,side,outer});
      }
    }
    ride.render();
    if(R.getContext().getError())throw Error('WebGL');
    return results;
  });
  console.log(q,JSON.stringify(runs));
  assert.equal(runs.length,5);
  for(const r of runs)assert.ok(r.min>.2&&r.side<.08&&r.outer<902.4,JSON.stringify(r));
}],false);
