// Pass all four parked spaces on the northbound one-way curve. Use a
// straight-through plan until the last bay to isolate parking avoidance.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-477/-720/0',[async(p,q)=>{
  const report=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {resetTurns}=await import('./traffic-turns.js');
    const {veh,by,tick,render,R}=ride,r=roads[224];
    if(!r.one)throw Error('One-way approach changed');
    const row=by[4].a.filter(t=>t.deckY==null&&t.x>=-481&&t.x< -444&&t.z<=-754&&t.z>=-809);
    if(!row.some(t=>t.x===-474&&t.z===-774.2))throw Error('Corner car missing');
    const fleet=[veh.find(t=>t.bus),veh.find(t=>!t.bus)];
    veh.length=1;
    let min=Infinity,trips=0;
    for(const wet of [0,1])for(const f of fleet){
      ride.setRain(!!wet);
      ride.weather.wet.value=wet;
      const d=1575,[,,u,v]=at(r,d),sp=f.bus?7:9.9;
      veh[0]=f;
      resetTurns(f);
      Object.assign(f,{r,d,dir:1,sp,v:sp,x:null,z:null,h:Math.atan2(u,v),
        plan:{r,exit:r.len,dir:1,side:0,next:null}});
      const w=f.bus?1.25:1.01,l=f.bus?5.3:2.5;
      for(let j=0;j<460&&f.d<1657;j++){
        tick(.05);
        if(f.r!==r||f.dir!==1)throw Error('Lost route');
        for(const t of row){
          const x=f.x-t.x,z=f.z-t.z;
          const c=Math.abs(Math.cos(f.h-t.s)),s=Math.abs(Math.sin(f.h-t.s));
          const gap=(a,W,L,m,n)=>Math.max(Math.abs(x*Math.sin(a)+z*Math.cos(a))-L-m*s-n*c,
            Math.abs(x*Math.cos(a)-z*Math.sin(a))-W-m*c-n*s);
          min=Math.min(min,Math.max(gap(f.h,w,l,1.04,2.52),gap(t.s,1.04,2.52,w,l)));
        }
      }
      if(f.d<1657)throw Error('Did not pass final bay');
      trips++;
    }
    render();
    return {trips,min,gl:R.getContext().getError()};
  });
  console.log(q,report);
  assert.equal(report.trips,4);
  assert.ok(report.min>.05);
  assert.equal(report.gl,0);
}],false);
