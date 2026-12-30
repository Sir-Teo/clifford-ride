// Follow the outside walks from 二街 to 十七街 without changing scenes.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtWalk,luyiRows}=await import('../court-walk.js');
  const {northAvenueWalk}=await import('../north-avenue-walk.js');
  const {eastWalk}=await import('../luyi-east-parking.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===8?northAvenueWalk(i,d):
        i===580?eastWalk(r,z,side):courtWalk(i,d,side)).offset;
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  let from=15,eastbound=true;
  for(const i of [588,586,587,591,589,590,592,593,594,595,596,597,598,599]){
    const [west,a,east,b,side]=luyiRows[i-586];
    if(eastbound){
      leg(8,from,west,1);
      leg(i,a,b,side);
      from=east;
    }else{
      leg(580,from,east,-1);
      leg(i,b,a,side);
      from=west;
      if(i===599){
        leg(i,a,b,side);
        leg(580,east,660,-1);
      }
    }
    eastbound=!eastbound;
  }
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:3740,max:3890,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
