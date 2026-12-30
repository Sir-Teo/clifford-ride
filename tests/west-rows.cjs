// Walk south from 蝶舞十街, taking every residential turn on lane 498.
// Return on the same edge where angled parking blocks the opposite side.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {lane498Walk,rowWalk,rowTurns,avenueTurns}=await import('../lane498-walk.js');
  const {southAvenueWalk}=await import('../south-avenue-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const spine=W.roads[498],path=[];
  function line(i,from,to,side){
    const r=W.roads[i],dir=Math.sign(to-from);
    const ds=[from,to];
    for(const d of r.L)if((from-d)*(to-d)<0)ds.push(d-.001,d+.001);
    for(let d=from+dir*40;dir*(to-d)>0;d+=dir*40)ds.push(d);
    for(const d of ds.sort((a,b)=>dir*(a-b))){
      const [x,z,u,v]=W.at(r,d);
      const w=side*(r===spine?lane498Walk(d,side):i===18?southAvenueWalk(i,d):rowWalk(i)).offset;
      path.push([x-v*w,z+u*w,d===to&&r===spine]);
    }
  }
  let last=60;
  for(const i of [482,483,484,485,486,487,495,496,497,488,489,490,491,492,493,494]){
    const turns=rowTurns.filter(t=>t[1]===i);
    const [a,,b,,out]=turns[0],[c,,d,,back]=turns.at(-1);
    const end=W.roads[i].len-6;
    line(498,last,a,-1);
    const east=avenueTurns.filter(t=>t[1]===i);
    if(east.length){
      const [[north,,to],[south,,from]]=east;
      line(i,b,to,out);
      line(18,north,north-9,1);
      line(18,north-9,south,1);
      line(i,from,d,back);
    }else{
      line(i,b,end,out);
      line(i,end,d,back);
    }
    last=c;
  }
  line(498,last,750,-1);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:8200,max:8600,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
