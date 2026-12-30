// The motor route from 459 joins a vehicle making a U-turn at the south
// end of 458. Exercise both orders in the traffic loop and both body sizes.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-645/362/0',[async(p,q)=>{
  const summary=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {resetTurns,turnSpeed}=await import('./traffic-turns.js');
    const {veh,by,tick}=ride,advance=roadFollower(roads);
    const row=by[4].a.filter(t=>t.deckY==null&&t.x>=-683&&t.x<=-604&&t.z>=270&&t.z<=328)
      .map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
    if(row.length<8)throw Error('Parking missing');
    function gap(f,t){
      const X=t.x-f.x,Z=t.z-f.z;
      const a=Math.abs(Math.cos(t.h-f.h)),b=Math.abs(Math.sin(t.h-f.h));
      const axis=(p,q)=>Math.max(Math.abs(X*Math.sin(p.h)+Z*Math.cos(p.h))-p.l-q.l*a-q.w*b,
        Math.abs(X*Math.cos(p.h)-Z*Math.sin(p.h))-p.w-q.w*a-q.l*b);
      return Math.max(axis(f,t),axis(t,f));
    }
    function start(f,id,left){
      const r=roads[id],dir=id===458?-1:1,d=dir===1?r.len-left:left;
      const [,,u,v]=at(r,d),sp=f.bus?7:9;
      Object.assign(f,{r,d,dir,h:Math.atan2(dir*u,dir*v),sp,v:sp,x:null,z:null,braking:0,wait:0});
      resetTurns(f);
      turnSpeed(f,advance,()=>.99);
      if(f.plan.next.r.i!==458||f.plan.next.dir!==1)throw Error('Wrong path');
      veh.push(f);
    }
    const cars=veh.filter(f=>!f.bus),buses=veh.filter(f=>f.bus);
    let parked=Infinity,meeting=Infinity,runs=0,longest=0;
    function run(a,b,left,right,swap=false){
      veh.length=0;
      if(a)start(a,458,left);
      if(b)start(b,459,right);
      if(swap)veh.reverse();
      const context=[a?.bus,b?.bus,left,right,swap];
      for(let i=0;i<800;i++){
        tick(.05);
        const bodies=veh.map(f=>({x:f.x,z:f.z,h:f.h,l:f.bus?5.3:2.5,w:f.bus?1.25:1.01}));
        if(a&&b)meeting=Math.min(meeting,gap(...bodies));
        for(const f of bodies)for(const t of row){
          if(Math.abs(f.x-t.x)<11&&Math.abs(f.z-t.z)<11)parked=Math.min(parked,gap(f,t));
        }
        if(!(meeting>0&&parked>0))throw Error('Overlap '+[context,i,meeting,parked]);
        if(veh.every(f=>f.r.i===458&&f.dir===1&&f.d>25)){
          longest=Math.max(longest,i+1);
          runs++;
          return;
        }
      }
      throw Error('Queue did not clear '+context);
    }
    for(const A of [cars,buses]){
      run(A[0],null,31,0);run(null,A[0],0,31);
      for(const B of [cars,buses]){
        for(const [a,b] of [[31,31],[31,25],[31,49],[31,67],[20,9],[38,13],[48,21],[62,34]])
          for(const swap of [false,true])run(A[0],B[1],a,b,swap);
      }
    }
    return {runs,parked,meeting,longest};
  });
  assert.equal(summary.runs,68);
  console.log(q,summary);
}],false);
