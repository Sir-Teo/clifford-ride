// Continue from the bend at the end of the playground test. Walk both
// sides of the road, turning back inside the A区 fork.
(async()=>{
  const W=await import('../world.js');
  const {hillside,northernWalk}=await import('../funing-walk.js');
  const {innerPoint}=await import('../funing-inner-plan.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const r=W.roads[48],ring=W.pts(W.D.estate[0]);
  function side(s){
    const stations=[22,26,29,35,99,385,387,389,435,437,439,...r.L.filter(d=>d>100&&d<580)];
    return stations.sort((a,b)=>a-b).flatMap(d=>{
      if(d===35&&s<0)return hillside.slice(0,-1).map(([a,b],i)=>[...innerPoint(a,b),i===4||i===6||i===8]);
      const [x,z,u,v]=W.at(r,d),t=s*northernWalk(d,s).offset;
      return [[x-t*v,z+t*u,d===22||d===99||d===387||d===437]];
    });
  }
  const path=[...side(1).reverse(),...side(-1),[1170.6,-32,true]];
  let x=1159.4,z=-33;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-x,v-z)*5);
    for(let i=0;i<=n;i++)if(!W.inside(ring,x+(u-x)*i/n,z+(v-z)*i/n))throw Error('Outside Clifford');
    x=u;z=v;
  }
  await require('./check-walk.cjs')({start:[1159.4,-33,0],bookmark:'bike/1159.4/-33/0',path,min:1100,max:1160,limit:.17});
})();
