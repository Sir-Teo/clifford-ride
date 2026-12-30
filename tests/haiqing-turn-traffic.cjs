const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-688/112/0',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {veh,thingH,tick}=ride,advance=roadFollower(roads);
    const bodies=[veh[0],veh.find(f=>f.bus)],results=[];
    const parked=new Set(),entries=[],exits=[];
    function clearance(f,t){
      const X=t.x-f.x,Z=t.z-f.z;
      if(Math.abs(X)>12||Math.abs(Z)>12)return Infinity;
      const a=Math.abs(Math.cos(t.h-f.h)),b=Math.abs(Math.sin(t.h-f.h));
      const gap=(p,q)=>Math.max(Math.abs(X*Math.sin(p.h)+Z*Math.cos(p.h))-p.l-q.l*a-q.w*b,
        Math.abs(X*Math.cos(p.h)-Z*Math.sin(p.h))-p.w-q.w*a-q.l*b);
      return Math.max(gap(f,t),gap(t,f));
    }
    for(let x=-747;x<=-646;x+=4)for(let z=110;z<=182;z+=4)
      for(const t of thingH.get(x,z,[]))if(t.k===4)parked.add(t);
    if(parked.size<15)throw Error('Parking missing');
    const row=[...parked].map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
    veh.length=1;
    // Approach from the gate and each side street. Start on the ring
    // for the three outward turns and for one uninterrupted circuit.
    for(const f of bodies)for(const [id,d,dir,target] of [
      [454,23,1,455],[457,23,-1,455],[458,201,1,455],
      [455,1,1,456],[455,18,1,457],[455,61,1,458],[455,2,1,455]
    ]){
      veh[0]=f;
      const r=roads[id],[,,u,v]=at(r,d),sp=f.bus?7:9;
      Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null});
      resetTurns(f);
      turnSpeed(f,advance,()=>target===455?.99:0);
      let min=Infinity,max=0,done=false,near,travel=0;
      for(let j=0;j<750;j++){
        const x=f.x,z=f.z;
        tick(.05);
        if(!f.r)throw Error('Lost route '+[id,target,f.x,f.z]);
        const s=Math.sin(f.h),c=Math.cos(f.h);
        if(x!=null)max=Math.max(max,Math.abs((f.x-x)*c-(f.z-z)*s));
        const body={x:f.x,z:f.z,h:f.h,w:f.bus?1.25:1.01,l:f.bus?5.3:2.5};
        if(id===458)entries.push(body);
        if(target===458)exits.push(body);
        for(const t of row){
          const m=clearance(body,t);
          if(m<min){min=m;near=[t.x,t.z,f.x,f.z].map(n=>+n.toFixed(2))}
        }
        if(x!=null)travel+=Math.hypot(f.x-x,f.z-z);
        if(f.r.i===target&&travel>(id===455&&target===455?89:34)){
          done=true;
          break;
        }
      }
      if(!done)throw Error('Wrong turn '+[target,id,f.r.i,f.x,f.z]);
      results.push({id,target,bus:f.bus,min,max,near});
    }
    // Compare every sampled pose through the eastern throat with all
    // opposing poses, so a different arrival time cannot hide overlap.
    let margin=Infinity;
    for(const a of entries)for(const b of exits)margin=Math.min(margin,clearance(a,b));
    ride.render();
    if(ride.R.getContext().getError())throw Error('WebGL');
    return {results,margin};
  });
  console.log(q,JSON.stringify(runs));
  assert.equal(runs.results.length,14);
  assert.ok(Number.isFinite(runs.margin)&&runs.margin>0,String(runs.margin));
  for(const {max,min} of runs.results)assert.ok(max<.08&&min>.14);
}],false);
