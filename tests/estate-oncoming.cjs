// Replay the narrowest station of each flagged road in the Q122 screen.
// Seed straight-through plans to isolate steering from the random choice
// of side streets. Use normal speed control, parking avoidance and yaw.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/924.6/-630.5/-2.76',[async(p,q)=>{
  const runs=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {resetTurns}=await import('./traffic-turns.js');
    const {veh,player,R,thingH}=ride;
    const cars=veh.filter(f=>!f.bus),buses=veh.filter(f=>f.bus);
    veh.length=2;
    const out=[];
    function gap(a,b){
      const x=a.x-b.x,z=a.z-b.z,c=Math.abs(Math.cos(a.h-b.h)),s=Math.abs(Math.sin(a.h-b.h));
      const axis=(f,g)=>Math.max(Math.abs(x*Math.sin(f.h)+z*Math.cos(f.h))-f.l-c*g.l-s*g.w,
        Math.abs(x*Math.cos(f.h)-z*Math.sin(f.h))-f.w-c*g.w-s*g.l);
      return Math.max(axis(a,b),axis(b,a));
    }
    const box=f=>({x:f.x,z:f.z,h:f.h,l:f.bus?5.3:2.5,w:f.bus?1.25:1.01});
    const stations=[
      [20,1280],[622,527],[48,108],[1049,177],[14,34],[698,604],[437,152],[723,46],[67,26],[245,356],[243,195],[458,189],[687,240],
      // Additional swept-body minima as the rear axle clears a bend.
      [437,162],[437,249],[48,212],[245,360],[1049,378],[687,51],[687,98],[687,419],[458,152],[458,16],
      [620,320],[620,336],[620,360]
    ];
    // Original baseline, free-running traffic near the speed cap, and a
    // slower approach. Keep arrival times aligned for unequal speeds.
    const speeds=[[6,6],[7,9.9],[4.5,6]];
    for(const [i,d] of stations){
      const r=roads[i],[x,z]=at(r,d),parked=new Set();
      for(let X=x-24;X<=x+24;X+=5)for(let Z=z-24;Z<=z+24;Z+=5)
        for(const t of thingH.get(X,Z,[]))if(t.k===4)parked.add(t);
      const row=[...parked].map(t=>({x:t.x,z:t.z,h:t.s,l:2.52,w:1.04}));
      const [X,Z]=at(r,d>40?d-40:d+34);
      ride.hop(X,Z,0);
      const length=Math.min(13,d-1,r.len-d-1);
      // Replay the closest encounters with either driver arriving
      // late. Start dry and at full wetness to include braking to the
      // lower rain speed cap without depending on the fade duration.
      const sharp=i===437&&d===249||i===687&&d===98;
      const tight=sharp||i===620||i===458&&d>100||i===687&&d===419||i===20&&d===1280||
        i===67||i===245||i===437&&d<190||i===48&&d===212;
      // At 458 the long rear overhang meets the coach coming out of
      // the diagonal even when the two starts differ by more than 10 m.
      const delays=sharp?[0,...Array.from({length:10},(_,j)=>j+5).flatMap(n=>[-n,n])]:
        i===458&&d===189?[-10,-5,0,5,10,14,16,18]:tight?[-10,-5,0,5,10]:[0];
      for(const wet of tight?[0,1]:[0]){
        ride.setRain(!!wet);
        ride.weather.wet.value=wet;
        for(const delay of delays)for(const [coach,sedan] of speeds)for(let mask=0;mask<4;mask++){
          const fastest=mask===3?coach:sedan;
          for(let k=0;k<2;k++){
            const f=veh[k]=mask&(1<<k)?buses[k]:cars[k];
            const sp=f.bus?coach:sedan;
            const dir=k?-1:1,start=d-dir*(length+Math.max(0,dir*delay))*sp/fastest,[,,u,v]=at(r,start);
            resetTurns(f);
            Object.assign(f,{r,dir,d:start,x:null,z:null,v:sp,sp,h:Math.atan2(dir*u,dir*v),
              plan:{r,dir,exit:dir>0?r.len:0,side:0,next:null}});
          }
          let min=Infinity,park=Infinity,closest,slot;
          for(let j=0;j<260;j++){
            ride.tick(.05);
            if(veh.some(f=>f.r!==r||f.v<1))throw Error('Unexpected stop '+[i,d,j,mask,player.x,player.z]);
            const a=box(veh[0]),b=box(veh[1]);
            const g=gap(a,b);
            if(g<min){min=g;closest=veh.map(f=>f.d)}
            for(const t of row){
              const ga=gap(a,t),gb=gap(b,t);
              if(Math.min(ga,gb)<park){
                park=Math.min(ga,gb);
                slot=[t.x,t.z,ga<gb?1:-1,veh[ga<gb?0:1].d];
              }
            }
            if(veh[0].d>d+7&&veh[1].d<d-7)break;
          }
          if(veh[0].d<d+7||veh[1].d>d-7)throw Error('Incomplete '+i);
          if(ride.weather.wet.value!==wet)throw Error('Weather drift');
          out.push({i,d,mask,coach,min,park,...(tight?{wet,delay,closest,slot}:{})});
        }
      }
    }
    ride.render();
    if(R.getContext().getError())throw Error('WebGL');
    return out;
  });
  console.log(q,JSON.stringify(runs));
  assert.equal(runs.length,2772);
  for(const run of runs){
    assert.ok(run.min>0&&(run.park==null||run.park>0),JSON.stringify(run));
    // The fitted bends used to leave less than 3 cm. Keep
    // clearance at both mirrors even when the arrivals are staggered.
    if(run.wet!=null){
      assert.ok(run.min>.05,JSON.stringify(run));
      // The last turn on 437 has no bays within the test window.
      if(run.i!==437||run.d!==249||run.park!=null)assert.ok(run.park>.05,JSON.stringify(run));
    }
  }
}],false);
