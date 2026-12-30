// Four photographed positions along 环湖西路. Only the northern white
// car faces the park, so it backs out before joining road 621.
const rows=[789.25,792.75,799.25,812.75].map((z,i)=>{
  const gas=i ? .2 : -.59375;
  return [621,245.4-.7*(z-369.9)/500.2,z,
    [[17,gas,0],[37,gas,-1],[15,gas,0],[12,0,0]]];
});
const bays=require('./aisle-fixture.cjs')('环湖西路',rows);
async function trip(p,quality){
  const toggle=()=>quality==='compact'?p.tap('#bDrive'):p.keyboard.press('f');
  const walk=points=>p.evaluate(points=>{
    const {key,player:b,tick,render,R}=ride;
    let distance=0,step=0;
    if(ride.driving.active)throw Error('Still driving');
    for(const [x,z] of points){
      key.w=key.shift=1;
      for(let i=0;i<320;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.005)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        const X=b.x,Y=b.y,Z=b.z;
        tick(Math.min(.05,d/5.4));
        distance+=Math.hypot(b.x-X,b.z-Z);
        step=Math.max(step,Math.abs(b.y-Y));
      }
      key.w=key.shift=0;
      if(Math.hypot(x-b.x,z-b.z)>.01)throw Error('Blocked at '+[b.x,b.z]+' toward '+[x,z]);
    }
    for(let i=0;i<12;i++)tick(.05);
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return {distance,step};
  },points);
  await walk([[248.2,802.75],[244.8,802.75],[244.8,800.95]]);
  await toggle();
  const end=await p.evaluate(steps=>{
    const {driving:d,player:b}=ride;
    if(!d.active||Math.abs(b.z-799.25)>.01)throw Error('Missed red car '+[b.x,b.z]);
    for(const [n,gas,steer] of steps)for(let i=0;i<n;i++)
      d.move(b,.05,{gas,steer,brake:!gas,wet:0},0);
    if(b.v||b.on?.r.i!==621)throw Error('Missed road 621');
    return [b.x,b.z,b.h];
  },rows[2][3]);
  await toggle();
  // Clear the stopped car, go through the empty bay, then turn at
  // the circular garden and follow path 718 all the way north.
  const path=await p.evaluate(async()=> (await import('./world.js')).roads[718].p.slice(14));
  // No confirmed paving between 718 and the taper at the pool.
  // Walk on grass between the trees, then join the curved path.
  const grove=[[274.6,430],[272,432],[272,444],[268,446.8],[260.23,443.07],
    [260.89,439.85],[259.94,433.2],[259.46,425.1],[257.93,420.5],
    [257.19,416],[257.45,413],[258.5,409.9]];
  const rim=Array.from({length:10},(_,i)=>{
    const a=(9-i)*Math.PI/12;
    return [268.5+10.36*Math.cos(a),398.3+10.36*Math.sin(a)];
  });
  const north=await p.evaluate(async()=> (await import('./lake-north-trail.js')).northTrail
    .map(([x,a,b])=>[x,(a+b)/2]));
  const foot=await walk([[237.7,802.75],[248.2,802.75],[248.2,815.6],
    [243.25,818.4],[243.25,825],[247,825],...path,...grove,...rim,...north.slice(1),
    [365,395.6],[375,395.5],[385.65,395.5],[387.8,402.7],[389.1,407],[393.9,412.7]]);
  console.log(quality,end,foot);
  if(foot.distance<630||foot.step>.15)throw Error('Unexpected shore walk');
}
require('./drive-fixture.cjs')('bike/248.2/816/0',[bays,trip],true,4);
