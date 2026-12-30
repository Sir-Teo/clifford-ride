// From the west booth round the fountain to the east walk and 绿怡路.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {fountainLane}=await import('../outer-walk.js');
  const {courtWalk}=await import('../court-walk.js');
  const {luyiWestWalk}=await import('../luyi-west-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  for(const [i,a,b] of [[454,5,43.104],[455,26.827,10.79],[456,2.202,37.441],[6,14.725,36]]){
    const dir=Math.sign(b-a);
    for(let d=a;;d=dir*(b-d)>.25?d+dir*.25:b){
      const p=W.at(W.roads[i],d);
      if(i===455)path.push([...fountainLane(p,dir).slice(0,2),d===b]);
      else{
        const w=(i===6?luyiWestWalk(d,1):courtWalk(i,d,1)).offset;
        path.push([p[0]-p[3]*w,p[1]+p[2]*w,d===b]);
      }
      if(d===b)break;
    }
  }
  const [x,z]=path.shift(),start=[x,z,0];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:114,max:117});
})().catch(e=>{console.error(e);process.exitCode=1});
