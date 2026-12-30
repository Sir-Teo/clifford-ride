// Park-side door on 环湖南路. Drive onto road 5, exit and cross
// the reflecting pool plaza into the lower boat landing.
const run=require('./drive-fixture.cjs');
run('bike/574.555/834.941/3.973',[async(p,quality)=>{
  const toggle=()=>quality==='compact'?p.tap('#bDrive'):p.keyboard.press('f');
  await p.evaluate(()=>{
    for(const f of ride.veh)f.x=null;
    for(let i=0;i<12;i++)ride.tick(.05);
  });
  await toggle();
  const end=await p.evaluate(()=>{
    const {driving:d,player:b}=ride;
    if(!d.active||Math.hypot(b.x-573.37,b.z-836.02)>.01)throw Error('Wrong car '+[b.x,b.z]);
    for(const [n,gas,steer] of [[14,.2,0],[32,.2,-1],[25,.2,0],[12,0,0]])
      for(let i=0;i<n;i++)d.move(b,.05,{gas,steer,brake:!gas,wet:0},0);
    if(b.v||b.on?.r.i!==5)throw Error('Missed road 5');
    return [b.x,b.z,b.h];
  });
  await toggle();
  console.log(end,await p.evaluate(()=>[ride.player.x,ride.player.z]));
  const result=await p.evaluate(async()=>{
    const {plazaPoint}=await import('./lake-plaza.js');
    const {pierPoint}=await import('./lake-pier.js');
    const {key,player:b,tick,render,R}=ride;
    if(ride.driving.active)throw Error('Still in vehicle');
    let distance=0,max=0,at;
    const path=[[588.4,834.9],plazaPoint(42,-2.7),plazaPoint(27,-3),plazaPoint(8.5,-3),plazaPoint(8.5,0),
      pierPoint(16.45,-.84),pierPoint(16.45,-23.2),pierPoint(21.9,-23.2)];
    for(const [x,z] of path){
      key.w=key.shift=1;
      for(let i=0;i<360;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.005)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        const X=b.x,Y=b.y,Z=b.z;
        tick(Math.min(.05,d/5.4));
        distance+=Math.hypot(b.x-X,b.z-Z);
        if(Math.abs(b.y-Y)>max){max=Math.abs(b.y-Y);at=[X,Y,Z,b.x,b.y,b.z]}
      }
      key.w=key.shift=0;
      if(Math.hypot(x-b.x,z-b.z)>.01)throw Error('Blocked at '+[b.x,b.z]+' toward '+[x,z]);
      for(let i=0;i<8;i++)tick(.05);
      render();
      if(R.getContext().getError())throw Error('WebGL');
    }
    return {distance,max,at,height:b.y};
  });
  console.log(quality,result);
  if(result.distance<85||result.max>.18||Math.abs(result.height-18.8)>.005)throw Error('Landing');
}],true,1);
