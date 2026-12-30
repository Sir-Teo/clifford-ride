// Follow the bends on the western drive and the clear side at the hospital.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {westLane,westRuns}=await import('../west-lanes.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  for(const i of [22,610]){
    const r=W.roads[i],[[a,b]]=westRuns[i],path=[];
    for(let d=a;d<=b;d+=.5){
      const [x,z,u,v]=W.at(r,d),w=westLane(i,d,1).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===b||d===180]);
    }
    const [x,z]=path.shift(),start=[x,z,0];
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:b-a-10,max:b-a+10});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
