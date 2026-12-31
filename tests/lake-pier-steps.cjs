// Walk both flights at the open sides of the landing pavilion. The lower
// stone treads belong to the jetty, even below the height of its deck.
const walk=require('./check-walk.cjs');
(async()=>{
  const {pierPoint}=await import('../lake-pier.js');
  const point=u=>pierPoint(-7.825,u-.8);
  const start=[...point(0),0],path=[];
  for(const side of [-1,1])for(const u of [5.72,6.03,5.72,0])
    path.push([...point(side*u),true,['Boat jetty','Clifford Lake']]);
  await walk({start,bookmark:'bike/'+start.join('/'),path,min:24,max:24.2,limit:.145});
})().catch(e=>{console.error(e);process.exitCode=1});
