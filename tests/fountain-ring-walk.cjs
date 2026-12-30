// Two laps around the parked cars, crossing the survey seam twice.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {fountainLane}=await import('../outer-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const r=W.roads[455],path=[];
  for(let k=0;k<=360;k++){
    const [x,z]=fountainLane(W.at(r,k%180*r.len/180),1);
    path.push([x,z,k%90===0]);
  }
  const [x,z]=path.shift(),start=[x,z,0];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:223,max:226});
})().catch(e=>{console.error(e);process.exitCode=1});
