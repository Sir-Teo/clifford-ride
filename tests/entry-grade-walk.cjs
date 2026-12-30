// Test the four raised pavement crossings between the estate edge and vehicle junctions.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  for(const [i,a,b] of [[449,14,23],[725,14,21]])
  for(const side of [-1,1]){
    const r=W.roads[i],path=[];
    for(let d=a;d<=b;d+=.5){
      const [x,z,u,v]=W.at(r,d),w=side*5.05,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===b]);
    }
    const [x,z]=path.shift(),start=[x,z,0];
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,limit:.04,min:b-a-1,max:b-a+1});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
