// Walk from the upper bend to Eighteenth, alternating between 福临路 and 福宁路.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift,gardenWalk,northernWalk,fuxiangWalk,terraceWalk,upperFuning}=await import('../funing-walk.js');
  const {fulinWalk}=await import('../fulin-walk.js');
  const {terraceTurns}=await import('../fuhua-turns.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir;dir*(b-d)>0;d+=dir)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      const [x,z,u,v]=W.at(r,d);
      const line=i===698?fulinWalk(d,side):i===48?gardenWalk(z,side)||northernWalk(d,side):
        i===690||i===691?fuxiangWalk(i,d,side):terraceWalk(i,d,side)||upperFuning(i,d,side);
      const w=side*line.offset,t=[689,698,48].includes(i)?kerbShift(r,d,w):line.along||0;
      path.push([x-v*w+u*t,z+u*w+v*t,d===b]);
    }
  }
  let avenue=698,from=894;
  for(const i of [672,692,691,690,174,251,703,259,261,702,701,700,699,258,709]){
    const next=avenue===698?(i===672?689:48):698;
    const junction=id=>terraceTurns.find(([r,,j,,,edge,walk])=>
      r===id&&j===i&&edge===-1&&walk===1);
    const [,d,,a]=junction(avenue),[,D,,b]=junction(next);
    leg(avenue,from,d,1);
    leg(i,a,b,-1);
    avenue=next;
    from=D;
  }
  leg(48,from,667,1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:4390,max:4400,limit:.12});
})().catch(e=>{console.error(e);process.exitCode=1});
