// Follow the outside walks from 湖景一街 to 湖景二十三街 without changing scenes.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtWalk,lakeRows}=await import('../court-walk.js');
  const {hujingWalk}=await import('../hujing-walk.js');
  const {southAvenueWalk}=await import('../south-avenue-walk.js');
  const {lakeWestApproach}=await import('../lake-west-approach.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===647?hujingWalk(d,side):i===17?southAvenueWalk(i,d):
        i===622?lakeWestApproach(d,side):courtWalk(i,d,side)).offset;
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  leg(622,36,24.23,-1);
  leg(647,5.01,233.93,1);
  let from=5.53,eastbound=true;
  for(const i of [658,659,660,661,662,663,664,665,666,667,668,669,670,671,650,16,657,656,655,654]){
    const [west,a,east,b]=lakeRows[i],side=i===658?1:-1;
    if(eastbound){
      leg(17,from,west,1);
      leg(i,a,b,side);
      from=east;
    }else{
      leg(622,from,east,-1);
      leg(i,b,a,side);
      from=west;
    }
    eastbound=!eastbound;
  }
  leg(17,from,687,1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:5470,max:5590,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
