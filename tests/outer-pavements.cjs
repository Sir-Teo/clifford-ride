// Follow the taper beside the parked row and both tunnel walls.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {outerWalk}=await import('../outer-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  for(const [i,side,a,b] of [[474,1,6,849],[567,1,18,619],[567,-1,18,619]]){
    const r=W.roads[i],path=[];
    for(let d=a;d<=b;d++){
      const [x,z,u,v]=W.at(r,d),w=side*outerWalk(i,d,side).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===b||d===365]);
    }
    const [x,z]=path.shift(),start=[x,z,0];
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:b-a-30,max:b-a+30});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
