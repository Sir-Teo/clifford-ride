// Stay with the same player through the southern curve and across D区.
// Separately approach the lake from the school and pass the parallel car.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtLink,linkPoint}=await import('../court-link.js');
  const {cquWalk}=await import('../funing-walk.js');
  const {fulinWalk}=await import('../fulin-walk.js');
  const {eastApproachWalk}=await import('../east-approach-walk.js');
  const {lakeFootway}=await import('../lake-footways.js');
  const {academyWalk}=await import('../academy-footway.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  async function walk(legs,min,max){
    const path=[];
    for(const [i,a,b,side] of legs){
      const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
      for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
      for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
      for(const d of stations.sort((x,y)=>dir*(x-y))){
        const p=W.at(r,d),[x,z,u,v]=p,link=courtLink(i,d,side);
        if(link)path.push([...linkPoint(r,d,side,p,link,W.roads),d===b]);
        else{
          const line=i===230?cquWalk(i,d,side):i===698?fulinWalk(d,side):
            i===5?lakeFootway(r,d,side,z):i===192?academyWalk(d,side):eastApproachWalk(i,d,side);
          path.push([x-v*side*line.offset,z+u*side*line.offset,d===b]);
        }
      }
    }
    const start=path.shift().slice(0,2);
    start.push(Math.PI);
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min,max,limit:.16});
  }
  await walk([[230,99,0,1],[688,W.roads[688].len,0,1],[698,0,100,-1]],490,555);
  await walk([[688,302,0,-1],[698,0,109.385,1],
    [707,5.403,307.302,-1],[705,47.157,83,1]],750,780);
  await walk([[192,912,936.963,1],[10,589.076,5.172,-1],[5,40.816,19,-1]],610,655);
})().catch(e=>{console.error(e);process.exitCode=1});
