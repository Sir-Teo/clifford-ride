// Two vehicles approach on each arm, with the actual lane, queue and
// turn code. The pattern bits choose which of the two on 20 turn in.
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
    for(const west of [true,false]){
      const side=roads[west?1049:458],main=roads[west?20:459];
      const origin=west?main.L[37]:main.len;
      ride.hop(...at(side,west?side.len-95:100).slice(0,2),0);
      const [x,z]=at(main,origin);
      const row=by[4].a.filter(t=>t.deckY==null&&Math.abs(t.x-x)<55&&Math.abs(t.z-z)<55)
        .map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
      if(!row.length)throw Error('Empty parking row');
      for(const pattern of west?[1,2,3,0]:[0])for(const wet of [0,1])for(const swap of [0,1])
      for(const mask of [0,3,5,6,9,10,12])for(const offset of [-9,0,9]){
        ride.setRain(!!wet);
        ride.weather.wet.value=wet;
        veh.length=0;
        const used=[0,0],order=[];
        for(let k=0;k<4;k++){
          const bus=mask>>k&1,f=pools[bus][used[bus]++];
          const branch=k<2,r=branch?side:main,dir=branch&&!west?-1:1;
          const left=29+19*(k%2)+(branch?0:offset);
          const d=branch?west?r.len-left:left:origin-left,[,,u,v]=at(r,d),sp=f.bus?7:9;
          Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null,braking:0,wait:0});
          resetTurns(f);
          const turn=k>=2&&(pattern>>(k-2)&1);
          turnSpeed(f,advance,()=>turn?0:.99);
          if(west&&!branch&&!turn?f.plan.exit<origin+20:f.plan.next.r!==(west&&branch?main:side))throw Error('Wrong path '+k);
          veh.push(f);order.push(f);
        }
        if(swap)veh.reverse();
        let parked=Infinity,meeting=Infinity,closest,j=0;
        const state=f=>[f.r.i,Math.round(f.d*10)/10,f.dir];
        function cleared(f,k){
          if(!west)return f.r===side&&f.dir===1&&f.d>20;
          if(k>=2&&(pattern>>(k-2)&1))return f.r===side&&f.dir===-1&&f.d<side.len-20;
          return f.r===main&&f.d>origin+20;
        }
        for(;j<1200;j++){
          tick(.05);
          const bodies=order.map(f=>({x:f.x,z:f.z,h:f.h,l:f.bus?5.3:2.5,w:f.bus?1.25:1.01}));
          for(const [i,f] of bodies.entries()){
            for(let m=0;m<i;m++){
              const g=gap(f,bodies[m]);
              if(g<meeting){meeting=g;closest=[m,i,...order.map(state)]}
            }
            for(const t of row)if(Math.abs(f.x-t.x)<11&&Math.abs(f.z-t.z)<11)parked=Math.min(parked,gap(f,t));
          }
          if(order.every(cleared))break;
        }
        results.push({west,pattern,mask,offset,wet,swap,parked,meeting,closest,j,end:order.map(state)});
      }
    }
    ride.render();
    if(ride.R.getContext().getError())throw Error('WebGL');
    return results;
  });
  assert.equal(summary.length,420);
  for(const west of [true,false]){
    const a=summary.filter(r=>r.west===west);
    console.log(q,west?'west':'Haiqing',a.length,Math.min(...a.map(r=>r.meeting)),Math.min(...a.map(r=>r.parked)),Math.max(...a.map(r=>r.j)));
  }
  const failed=summary.filter(r=>r.j>=1200||!(r.parked>0&&r.meeting>0));
  assert.equal(failed.length,0,JSON.stringify(failed.slice(0,3)));
}],false);
