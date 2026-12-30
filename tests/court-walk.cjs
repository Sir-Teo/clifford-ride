// North gate to the fountain and back on the same player. Use the
// existing tactile crossing on 绿怡南路 and both sides of the booths.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {courtWalk}=await import('../court-walk.js');
  const {entryLane}=await import('../qingyi-entry.js');
  const {jointZebra}=await import('../qingyi-junction.js');
  const {luyiWestWalk}=await import('../luyi-west-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side=1){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    const step=i===479||i===6?1:20;
    for(let d=a+dir*step;dir*(b-d)>0;d+=dir*step)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      if(i===479){
        const [x,z]=entryLane(r,d,dir,side,true);
        path.push([x,z,d===b]);continue;
      }
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===6?luyiWestWalk(d,side).offset:i===85?2.6:courtWalk(i).offset);
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  leg(573,206,2.3,-1);
  leg(574,54.97,103.293);
  leg(479,49.252,4.805,-1);
  leg(6,396.66,jointZebra,-1);
  leg(6,jointZebra,402.12);
  leg(85,718.77,335.09);
  leg(618,36.62,1.8);
  leg(447,85.02,47.09);
  leg(21,107.33,7,-1);
  leg(21,7,107.33,-1);
  leg(447,47.09,37.91);
  leg(619,1.6,104);
  leg(619,104,1.6);
  leg(447,37.91,4.46);
  leg(617,37.3,2.54);
  leg(85,320.8,324.98);
  leg(617,2.57,35.9,-1);
  leg(447,.56,0);
  leg(447,W.roads[447].len,88.81);
  leg(618,3.1,36.56,-1);
  leg(85,330.79,718.77);
  leg(6,402.12,jointZebra);
  leg(6,jointZebra,402.425,-1);
  leg(479,4.85,49.257);
  leg(574,2.04,50.32);
  leg(573,2.35,206);
  const start=path.shift().slice(0,2);
  start.push(Math.PI);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:1930,max:2130,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
