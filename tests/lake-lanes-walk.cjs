// Walk beside the occupied rows on 倚湖街 and the 祈福广场 curve.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {lakeLane,lakeRuns}=await import('../lake-lanes.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  for(const i of [624,538]){
    const r=W.roads[i],[[a,b]]=lakeRuns[i],path=[];
    for(let d=a;d<=b;d+=.5){
      const [x,z,u,v]=W.at(r,d),w=-lakeLane(i,d,-1).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===b||d===180]);
    }
    const [x,z]=path.shift(),start=[x,z,0];
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:b-a-10,max:b-a+10});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
