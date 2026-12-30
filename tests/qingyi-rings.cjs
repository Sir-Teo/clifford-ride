// Cross 祈福大道 twice at the yellow walk north of the gate.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtWalk}=await import('../court-walk.js');
  const {eastArmLane}=await import('../qingyi-east.js');
  const {northAvenueWalk}=await import('../north-avenue-walk.js');
  const {westApproachWalk}=await import('../west-approach-walk.js');
  const {eastWalk}=await import('../luyi-east-parking.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side=1){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      if(i===78){
        const [x,z]=eastArmLane(r,d,1,side,true);
        path.push([x,z,d===b]);continue;
      }
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===67?westApproachWalk(i,d,side):i===7||i===8?northAvenueWalk(i,d):
        i===580?eastWalk(r,z,side):courtWalk(i,d,side)).offset;
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  leg(573,10,211.287);
  leg(68,2.41,53.627);
  leg(78,2.07,115.165);
  leg(7,333.39,345);
  leg(7,345,306.31);
  leg(8,310.76,288.19);
  leg(594,7.2,224.718,-1);
  leg(580,338.59,350,-1);
  leg(580,350,338.59,-1);
  leg(594,224.718,7.2,-1);
  leg(8,288.19,310.76);
  leg(7,306.31,322.83);
  leg(78,116.295,1.905,-1);
  leg(68,57.672,107.152);
  leg(77,1.935,223.151);
  leg(90,117.595,62.18,-1);
  leg(92,2.28,45.59);
  leg(67,141.24,130,-1);
  leg(67,130,145.98,-1);
  leg(92,45.61,2.24,-1);
  leg(90,57.66,2.23,-1);
  leg(77,223.181,1.91,-1);
  leg(68,111.982,216.683);
  leg(573,211.307,10,-1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:2170,max:2220,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
