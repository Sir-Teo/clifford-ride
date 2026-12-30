// Follow 绿怡南路 and 鸿福路 around their islands and cross at the
// two painted zebras. Every point is reached by normal walking input.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {bendWalk}=await import('../bend-walk.js');
  const {luyiWestWalk}=await import('../luyi-west-walk.js');
  const {shadeWalk}=await import('../luyi-east-parking.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const {westApproachWalk}=await import('../west-approach-walk.js');
  const {hongfuApproach}=await import('../hongfu-walk.js');
  const path=[];
  let ring=W.roads[119];
  function point(i,d,side,view=false){
    const [x,z,u,v]=W.at(W.roads[i],d);
    const p=i===ring.i?bendWalk(i,d,side):i===6?luyiWestWalk(d,side):
      i===67?westApproachWalk(i,d,side):i===569?hongfuApproach(d,side):shadeWalk(x,side);
    path.push([x-v*p.offset*side,z+u*p.offset*side,view]);
  }
  function curve(a,b){
    // Include both ends of each straight. The connecting chord at
    // each vertex follows the outside of the turn.
    point(ring.i,a,1,true);
    const stations=[];
    for(const d of ring.L)if(d<a&&d>b)stations.push(d+.001,d);
    // Sample changes in setback between vertices too, including the
    // planted corner beside the First Street bus shelter.
    for(let d=Math.floor(a);d>b;d--)if(!stations.some(v=>Math.abs(v-d)<.2))stations.push(d);
    for(const d of stations.sort((u,v)=>v-u))point(ring.i,d,1);
    point(ring.i,b,1,true);
  }
  point(6,504.25,-1);
  point(6,516.85,-1);
  curve(72.28,0);
  curve(ring.len,225.87);
  point(4,9.58,-1);
  point(4,14.5,-1);
  point(4,14.5,1,true);
  point(4,9.88,1);
  curve(215.97,81.03);
  point(6,517.22,1);
  point(6,504.25,1);
  point(6,504.25,-1);
  async function check(min,max){
    const start=path.shift().slice(0,2);
    start.push(Math.PI/2);
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min,max,limit:.155});
    path.length=0;
  }
  await check(395,397);
  ring=W.roads[120];
  point(67,9.5,1);
  point(67,6.18,1);
  curve(47.45,0);
  curve(ring.len,140.48);
  point(569,6.38,-1);
  point(569,9.5,-1);
  point(569,9.5,1,true);
  point(569,4.03,1);
  curve(130.08,56.26);
  point(67,5.18,-1);
  point(67,9.5,-1);
  point(67,9.5,1);
  await check(220,290);
})().catch(e=>{console.error(e);process.exitCode=1});
