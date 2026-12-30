// Walk down the eastern edge of lane 498 and back on the western one.
// Keep the same player through both bends and the southern turn.
const walk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {lane498Walk}=await import('../lane498-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const r=W.roads[498],path=[];
  const stations=[6,r.len-6];
  for(let d=16;d<r.len-6;d+=10)stations.push(d);
  for(const d of r.L.slice(1,-1))stations.push(d-.01,d+.01);
  stations.sort((a,b)=>a-b);
  for(const side of [-1,1]){
    if(side===1)stations.reverse();
    for(const d of stations){
      const [x,z,u,v]=W.at(r,d);
      const w=side*lane498Walk(d,side).offset;
      path.push([x-v*w,z+u*w,d===r.len-6||d===6]);
    }
  }
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await walk({start,bookmark:'bike/'+start.join('/'),path,min:1500,max:1515,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
