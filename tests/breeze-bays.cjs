// Sweep the arc with two 10.6 m coaches. Check their opposing paths
// across a range of arrival times and the pavement behind each bay.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-921/345/0',[async(p,q)=>{
  const slots=require('../data/world.json').items.filter(([x,z,k])=>k===4&&x>=-10260&&x<=-9140&&z>=2290&&z<=4380);
  const result=await p.evaluate(async slots=>{
    const {roads,at}=await import('./world.js');
    const {laneTarget}=await import('./junction-path.js');
    const {clearFoot,laneOffset,dodge,by}=ride;
    const road=roads[14],row=by[4].a.filter(t=>t.x>=-1032&&t.x< -912&&t.z>228&&t.z<438)
      .map(t=>({x:t.x,z:t.z,h:t.s,w:1.04,l:2.52}));
    function gap(a,b){
      const x=a.x-b.x,z=a.z-b.z,c=Math.abs(Math.cos(a.h-b.h)),s=Math.abs(Math.sin(a.h-b.h));
      const axis=(f,g)=>Math.max(Math.abs(x*Math.sin(f.h)+z*Math.cos(f.h))-f.l-c*g.l-s*g.w,
        Math.abs(x*Math.cos(f.h)-z*Math.sin(f.h))-f.w-c*g.w-s*g.l);
      return Math.max(axis(a,b),axis(b,a));
    }
    const step=.3,k=1-Math.exp(-.25);
    function coach(dir){
      const poses=[];
      let x,z,h;
      for(let j=0;j<=1200;j++){
        const i=dir===1?j:1200-j,d=80+step*i;
        const [a,b,u,v,X,Z]=laneTarget({r:road,dir,bus:true,d,plan:{}},laneOffset);
        const [A,B]=dodge(a,b,u,v,X,Z,2.4);
        const target=Math.atan2(u,v);
        if(j===0){x=A;z=B;h=target}
        x+=k*(A-x);z+=k*(B-z);
        h+=k*Math.atan2(Math.sin(target-h),Math.cos(target-h));
        poses[i]={x,z,h,l:5.3,w:1.25};
      }
      return poses;
    }
    const a=coach(1),b=coach(-1);
    let oncoming=Infinity,parked=Infinity;
    for(let i=50;i<=1150;i++){
      for(let j=i-40;j<=i+50;j++)oncoming=Math.min(oncoming,gap(a[i],b[j]));
      for(const t of row)parked=Math.min(parked,gap(a[i],t),gap(b[i],t));
      const [x,z,u,v]=at(road,80+step*i);
      if(!clearFoot(x-5*v,z+5*u,.32))throw Error('Blocked outer walk at '+(80+step*i));
    }
    // Reconstruct each moved survey slot and approach from the footway.
    const {breezeBay}=await import('./breeze-bays.js');
    const {driving,player,surf,blocked,veh}=ride;
    veh.length=0;
    let count=0;
    for(const [X,Z,k,S] of slots){
      if(k!==4)continue;
      const t={x:X/10,z:Z/10,k,s:S/100};
      breezeBay(t);
      if(t.x===X/10&&t.z===Z/10)continue;
      const bay=by[4].a.find(o=>o.x===t.x&&o.z===t.z);
      if(!bay)throw Error('Lost bay '+[X,Z]);
      const u=Math.sin(t.s),v=Math.cos(t.s);
      let found=false;
      for(const shift of [0,.65,-.65,1.2,-1.2]){
        const x=t.x-1.68*v+shift*u,z=t.z+1.68*u+shift*v;
        if(!clearFoot(x,z,.32)||blocked(x,z))continue;
        Object.assign(player,{x,z,y:surf(x,z),h:Math.atan2(v,u)});
        if(driving.nearby(player)?.parked===bay){found=true;break}
      }
      if(!found||!driving.enter(player,player,0)||!driving.exit(player))throw Error('Board '+[X,Z]);
      count++;
    }
    return {oncoming,parked,count};
  },slots);
  console.log(q,result);
  assert.ok(result.count===24&&result.oncoming>0&&result.parked>0);
}],false,24);
