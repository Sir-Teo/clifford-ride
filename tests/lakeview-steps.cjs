// Follow the east pavement past both flights and back toward the lamp.
(async()=>{
  const {lakeWestApproach}=await import('../lake-west-approach.js');
  const W=await import('../world.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  for(let d=710;d<=757;d+=.5){
    const [x,z,u,v]=W.at(W.roads[622],d),{offset}=lakeWestApproach(d,1);
    path.push([x-v*offset,z+u*offset,d===718||d===738]);
  }
  const start=[...path.shift().slice(0,2),0];
  await require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
    path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:94,max:99,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
