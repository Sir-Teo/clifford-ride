// Follow the paved strip through all three bends, just inside the curb.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {villaMargins}=await import('../fuyi-verge.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const road=W.roads[649],path=[];
  for(let z=547;z<=613;z++){
    const [x]=W.at(road,z+873.041);
    const [a,b]=villaMargins(road,z);
    const lamp=.36*Math.max(0,1-Math.abs(z-599.4)/2.8);
    path.push([x-4.7-(a+b+.17)/2-lamp,z,[560,582,611].includes(z)]);
  }
  const start=[...path.shift().slice(0,2),Math.PI];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:66,max:75,limit:.16});
})().catch(e=>{console.error(e);process.exitCode=1});
