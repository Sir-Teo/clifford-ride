// Enter from the north gate approach, circle the housing blocks and
// return to the approach, keeping the player on one side of the lane.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {shanLoopWalk}=await import('../shan-loop-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  for(const [i,side,start,end] of [[12,1,5,166.243],[13,-1,362.77,1.882],[12,1,45.657,5]]){
    const r=W.roads[i],dir=Math.sign(end-start);
    for(let d=start;;d=dir*(end-d)>.5?d+dir*.5:end){
      const [x,z,u,v]=W.at(r,d),w=side*shanLoopWalk(i,d,side).offset,t=kerbShift(r,d,w);
      path.push([x-v*w+u*t,z+u*w+v*t,d===end]);
      if(d===end)break;
    }
  }
  const [x,z]=path.shift(),start=[x,z,0];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:540,max:580});
})().catch(e=>{console.error(e);process.exitCode=1});
