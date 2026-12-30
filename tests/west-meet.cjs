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
    const main=roads[20],side=roads[1049],junction=main.L[37];
    ride.hop(...at(side,side.len-95).slice(0,2),0);
    const [x,z]=at(main,junction);
    const row=by[4].a.filter(t=>t.deckY==null&&Math.abs(t.x-x)<50&&Math.abs(t.z-z)<50)
      .map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
    // A, B are departures to increasing and decreasing stations on 20.
    // C, D turn in from those respective flows. E, F continue straight.
    const routes={A:[side,1,main,1],B:[side,1,main,-1],C:[main,1,side,-1],D:[main,-1,side,-1],
      E:[main,1,main,1],F:[main,-1,main,-1]};
    const mark=r=>r===main?junction:r.len;
    for(const pair of ['AD','AF','BC','BD','BE','BF','CD','CF','ED','EF'])
    for(const wet of [0,1])for(const swap of [0,1])for(let mask=0;mask<4;mask++)for(const offset of [-10,-5,0,5,10]){
      veh.length=0;
      ride.setRain(!!wet);ride.weather.wet.value=wet;
      const order=[];
      for(let k=0;k<2;k++){
        const key=pair[k],[r,dir,out,heading]=routes[key];
        const f=pools[mask>>k&1][k],d=mark(r)-dir*(29+offset*k),[,,u,v]=at(r,d),sp=f.bus?7:9;
        Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null,braking:0,wait:0});
        resetTurns(f);
        // The follower scans shared vertices in survey order even
        // when decreasing. Select the seventh branch for D and check it.
        let n=0;
        turnSpeed(f,advance,()=>key==='B'?(n++===1?.99:0):key==='D'?(n++===6?0:.99):key==='C'?0:.99);
        if(r===out?(f.plan.exit-mark(r))*dir<20:f.plan.next.r!==out||f.plan.next.dir!==heading)throw Error('Wrong path '+[key,mask,offset]);
        veh.push(f);order.push(f);
      }
      if(swap)veh.reverse();
      let parked=Infinity,meeting=Infinity,closest,j=0;
      const state=f=>[f.r.i,+f.d.toFixed(1),f.dir];
      for(;j<1200;j++){
        tick(.05);
        const bodies=order.map(f=>({x:f.x,z:f.z,h:f.h,l:f.bus?5.3:2.5,w:f.bus?1.25:1.01}));
        const g=gap(...bodies);
        if(g<meeting){meeting=g;closest=order.map(state)}
        for(const f of bodies)for(const t of row)if(Math.abs(f.x-t.x)<11&&Math.abs(f.z-t.z)<11)parked=Math.min(parked,gap(f,t));
        if(order.every((f,k)=>{const [,,r,dir]=routes[pair[k]];return f.r===r&&f.dir===dir&&(f.d-mark(r))*dir>20}))break;
      }
      results.push({pair,wet,swap,mask,offset,j,parked,meeting,closest});
    }
    ride.render();
    if(ride.R.getContext().getError())throw Error('WebGL');
    return results;
  });
  assert.equal(summary.length,800);
  const bad=summary.filter(r=>r.j===1200||r.meeting<=.05||r.parked!=null&&r.parked<=.05);
  assert.equal(bad.length,0,JSON.stringify(bad.slice(0,2)));
  console.log(q,summary.length,Math.max(...summary.map(r=>r.j)),Math.min(...summary.map(r=>r.meeting)),Math.min(...summary.map(r=>r.parked??Infinity)));
}],false);
