(async()=>{
  const W=await import('../world.js');
  const {innerPoint}=await import('../funing-inner-plan.js');
  const {fuxiangWalk}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  function line(i,side,stations){
    return stations.map(d=>{
      const [x,z,u,v]=W.at(W.roads[i],d),t=side*fuxiangWalk(i,d,side).offset;
      return [x-v*t,z+u*t,d===66||d===101||d===180];
    });
  }
  const path=[...line(691,-1,[231,199,160,110,104,101,66,63,32,15]),
    [733,-451],[747,-440],[768,-423],[777,-416],
    ...line(690,1,[13,38,45,48,80,120,158,180,183,186,197]),
    [971,-414],[970.2,-416],innerPoint(83,-5.4),innerPoint(49,-5.4),[954,-454,true],
    ...line(691,1,[231,199,160,110,104,101,66,57,54,47,44,32,15]),
    [733,-451],[747,-440],[768,-423],[777,-416],
    [779,-412.9],[781,-413.1],
    ...line(690,-1,[13,38,45,48,80,120,158,180,183,186,197]),
    [970.2,-416],innerPoint(83,-5.4),innerPoint(49,-5.4),[954,-454,true]];
  const ring=W.pts(W.D.estate[0]);
  let x=954,z=-454;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-x,v-z)*5);
    for(let i=0;i<=n;i++)if(!W.inside(ring,x+(u-x)*i/n,z+(v-z)*i/n))throw Error('Outside Clifford');
    x=u;z=v;
  }
  await require('./check-walk.cjs')({start:[954,-454,0],bookmark:'bike/954/-454/0',path,min:1010,max:1060,limit:.17});
})();
