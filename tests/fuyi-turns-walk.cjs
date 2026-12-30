// Visit both edges of each arm out and back. Cross the divided avenue
// only at the board zebra, with one walker and no change of scene.
const assert=require('node:assert/strict');
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {fuyiWalk}=await import('../fuyi-walk.js');
  const {loopWalk}=await import('../west-loop-walk.js');
  const {luyiWestWalk}=await import('../luyi-west-walk.js');
  const {westApproachWalk}=await import('../west-approach-walk.js');
  const {lakeFootway}=await import('../lake-footways.js');
  const {kerbShift}=await import('../funing-walk.js');
  const {boardStripes:[[west,a],[east,b]]}=await import('../fuyi-crossings.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const {fuyiCorners}=await import('../fuyi-corners.js');
  const turns=[...fuyiCorners].sort((a,b)=>a[1]-b[1]);
  assert.equal(turns.length,12);
  const path=[];
  function follow(i,side,start,end){
    const r=W.roads[i],dir=Math.sign(end-start);
    for(let d=start;;d=dir*(end-d)>1?d+dir:end){
      const [x,z,u,v]=W.at(r,d),main=i===west||i===east;
      const line=main?fuyiWalk(i,d):i===6?luyiWestWalk(d,side):i===20?loopWalk(d,side):
        i===461?lakeFootway(r,d,side,z):westApproachWalk(i,d,side);
      const w=side*line.offset,t=main?kerbShift(r,d,w):0;
      const X=x-v*w+u*t,Z=z+u*w+v*t;
      if(d===start&&path.length&&!(i===east&&d===b)){
        const [px,pz]=path.at(-1);
        assert.ok(Math.hypot(X-px,Z-pz)<.01,[i,d,X,Z,px,pz]);
      }
      path.push([X,Z,d===end]);
      if(d===end)break;
    }
  }
  for(const [i,start,end] of [[west,726,a],[east,b,1450]]){
    let prev=start;
    for(const [road,d,j,t,out,side] of turns)if(road===i){
      follow(i,1,prev,d);
      follow(j,side,t,t+out*12);
      follow(j,side,t+out*12,t);
      prev=d;
    }
    follow(i,1,prev,end);
  }
  const [x,z]=path.shift(),start=[x,z,0];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:2141,max:2144,limit:.12});
})().catch(e=>{console.error(e);process.exitCode=1});
