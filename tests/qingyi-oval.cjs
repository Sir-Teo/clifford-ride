// One player from the south end of 青怡路 to the north gate, then back
// via the residential streets. Traverse both sides of the garden.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {rowWalk,lane498Walk}=await import('../lane498-walk.js');
  const {luyiWestWalk}=await import('../luyi-west-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const path=[];
  function leg(i,a,b,side=-1){
    const r=W.roads[i],dir=Math.sign(b-a),stations=[a,b];
    for(const d of r.L)if((d-a)*(d-b)<0)stations.push(d-.001,d+.001);
    for(let d=a+dir*30;dir*(b-d)>0;d+=dir*30)stations.push(d);
    for(const d of stations.sort((x,y)=>dir*(x-y))){
      const [x,z,u,v]=W.at(r,d);
      const w=side*(i===498?lane498Walk(d,side):i===6?luyiWestWalk(d,side):rowWalk(i)).offset;
      path.push([x-v*w,z+u*w,d===b]);
    }
  }
  leg(494,155,144.81);
  leg(85,2.16,718.77,1);
  leg(6,402.12,413,1);
  leg(6,413,397,1);
  leg(85,718.75,410.43);
  leg(253,229.98,162.13);
  leg(495,83.12,2.15);
  leg(498,349.61,338);
  leg(498,338,349.61);
  leg(495,2.15,83.12);
  leg(253,162.13,121.06);
  leg(496,69.8,2.14);
  leg(498,389.52,394.71);
  leg(496,2.15,69.54,1);
  leg(253,116.2,76.41);
  leg(497,79.49,2.13);
  leg(498,433.33,438.54);
  leg(497,2.18,82.58,1);
  leg(253,70.68,2.13);
  leg(85,245.09,236);
  leg(85,236,249.69);
  leg(253,2.47,229.56,1);
  leg(85,405.82,249.69);
  const start=path.shift().slice(0,2);
  start.push(0);
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:2040,max:2220,limit:.155});
})().catch(e=>{console.error(e);process.exitCode=1});
