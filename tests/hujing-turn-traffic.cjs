// Choose each legal direction once. After the first two route choices,
// the simulation drives the entire turn including speed, yaw and parking.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-170/805/0',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {veh,thingH,tick}=ride,advance=roadFollower(roads);
    const bodies=[veh[0],veh.find(f=>f.bus)],results=[];
    const parked=new Set();
    for(let x=-184;x<=-98;x+=4)for(let z=810;z<=856;z+=4)
      for(const t of thingH.get(x,z,[]))if(t.k===4)parked.add(t);
    if(parked.size<15)throw Error('Parking missing');
    veh.length=1;
    for(const f of bodies)for(const [id,d,dir,choice,end] of [
      [18,690,1,'west',1],[18,690,1,'east',-1],[18,690,1,'return',0],
      [647,215,1,'north',0],[647,295,-1,'north',0]
    ]){
      veh[0]=f;
      const r=roads[id],[,,u,v]=at(r,d),sp=f.bus?7:9;
      Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null});
      resetTurns(f);
      let count=0;
      turnSpeed(f,advance,()=>(choice==='west'&&count++===0||choice==='east')?.99:0);
      let min=Infinity,max=0,done=false;
      for(let j=0;j<500;j++){
        const x=f.x,z=f.z;
        tick(.05);
        if(!f.r||f.v<1)throw Error('Lost route '+[choice,f.x,f.z]);
        const s=Math.sin(f.h),c=Math.cos(f.h);
        if(x!=null)max=Math.max(max,Math.abs((f.x-x)*c-(f.z-z)*s));
        for(const t of parked){
          const X=t.x-f.x,Z=t.z-f.z;
          if(Math.abs(X)>10||Math.abs(Z)>10)continue;
          const a=Math.abs(Math.cos(t.s-f.h)),b=Math.abs(Math.sin(t.s-f.h));
          const gap=(h,w,l,W,L)=>Math.max(Math.abs(X*Math.sin(h)+Z*Math.cos(h))-l-L*a-W*b,
            Math.abs(X*Math.cos(h)-Z*Math.sin(h))-w-W*a-L*b);
          const w=f.bus?1.25:1.01,l=f.bus?5.3:2.5;
          min=Math.min(min,Math.max(gap(f.h,w,l,1.04,2.52),gap(t.s,1.04,2.52,w,l)));
        }
        if(end?f.r.i===647&&f.dir===end&&(end>0?f.x< -176:f.x> -105):f.r.i===17&&f.z<827){
          done=true;
          break;
        }
      }
      if(!done)throw Error('Wrong turn '+[choice,id,f.r.i,f.x,f.z]);
      results.push({id,choice,bus:f.bus,min,max});
    }
    return results;
  });
  console.log(q,JSON.stringify(runs));
  assert.equal(runs.length,10);
  for(const {max,min} of runs)assert.ok(max<.08&&min>.14);
}],false);
