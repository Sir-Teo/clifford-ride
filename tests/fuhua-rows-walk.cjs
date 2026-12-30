// One player from First to Twenty-fifth, alternating between the two
// avenue walks. Keep to the near side at each turn.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {cquWalk,terraceWalk,upperFuning}=await import('../funing-walk.js');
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
      const line=i===693?upperFuning(i,d,side):terraceWalk(i,d,side)||cquWalk(i,d,side);
      const w=side*line.offset,t=line.along||0;
      path.push([x-v*w+u*t,z+u*w+v*t,d===b]);
    }
  }
  let avenue=9,from=953;
  for(const i of [693,694,695,696,697,174,251,703,259,261,702,701,700,699,258,709,684,263,686,685]){
    const next=avenue===9?230:9;
    const side=i===684||i===686?1:-1;
    const junction=id=>terraceTurns.find(([r,,j,,,edge,walk])=>
      r===id&&j===i&&edge===side&&walk===(id===9?1:-1));
    const [,d,,a]=junction(avenue),[,D,,b]=junction(next);
    leg(avenue,from,d,avenue===9?1:-1);
    leg(i,a,b,side);
    avenue=next;
    from=D;
  }
  leg(9,from,74.79,1);
  leg(683,5.4,144,-1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:4480,max:4690,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
