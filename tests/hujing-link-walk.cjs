// From the station side of the roundabout follow the north walk to the
// avenue, turn north and return to the stripes. Continue east on the
// uninterrupted south pavement to the parking court behind the trees.
const walk=require('./check-walk.cjs');
(async()=>{
  const W=await import('../world.js');
  const {hujingWalk,avenueCorners}=await import('../hujing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const [,[,corner,,end]]=avenueCorners;
  const points=[];
  function follow(i,a,b,side){
    const n=Math.ceil(Math.abs(b-a));
    for(let k=0;k<=n;k++){
      const d=a+(b-a)*k/n,[x,z,u,v]=W.at(W.roads[i],d);
      const w=side*(i===647?hujingWalk(d,side).offset:5);
      points.push([x-v*w,z+u*w,k===n]);
    }
  }
  const stripe=W.roads[647].len-9.25;
  follow(647,stripe,corner,1);
  follow(18,end,650,1);
  follow(18,650,end,1);
  follow(647,corner,stripe,1);
  follow(647,stripe,125.3,-1);
  points.push([-8,861.32,true],[-8,871.2],[-21,872.5],[-73,872.5,true]);
  const start=[...points.shift().slice(0,2),0];
  let distance=0,prev=start;
  for(const p of points){
    distance+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);
    prev=p;
  }
  await walk({start,path:points,min:distance-1,max:distance+1,bookmark:'bike/'+start.join('/')});
})().catch(e=>{console.error(e);process.exitCode=1});
