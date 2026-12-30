// Walk the two sides separately before the estate edge at 钟屏岔道.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {outerWalk}=await import('../outer-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  for(const [i,a,b] of [[726,5,97.5],[327,14,244]])
  for(const side of [-1,1]){
    const r=W.roads[i],path=[];
    for(let d=a;d<=b;d+=.5){
      const [x,z,u,v]=W.at(r,d),w=side*outerWalk(i,d,side).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===b||d===42]);
    }
    const [x,z]=path.shift(),start=[x,z,0];
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:b-a-1,max:b-a+1});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
