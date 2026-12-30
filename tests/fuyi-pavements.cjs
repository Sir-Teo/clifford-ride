// Walk both outer edges with the same player via the crossing at the board.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {fuyiWalk}=await import('../fuyi-walk.js');
  const {boardStripes:[[west,a],[east,b]]}=await import('../fuyi-crossings.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  for(const [i,start,end] of [[west,94,1706],[west,1706,a],[east,b,6],[east,6,1640]]){
    const r=W.roads[i],dir=Math.sign(end-start);
    for(let d=start;;d=dir*(end-d)>1?d+dir:end){
      const [x,z,u,v]=W.at(r,d),w=fuyiWalk(i,d).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===end]);
      if(d===end)break;
    }
  }
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:3850,max:3990,limit:.16});
})().catch(e=>{console.error(e);process.exitCode=1});
