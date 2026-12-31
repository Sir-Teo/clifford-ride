(async()=>{
  const W=await import('../world.js');
  const {upperFuning}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const line=(i,side,stations)=>stations.map(d=>{
    const [x,z,u,v]=W.at(W.roads[i],d),t=side*upperFuning(i,d,side).offset;
    return [x-v*t,z+u*t,[101,70,40,155,280].includes(d)];
  });
  const path=[...line(693,1,[192,240,280,330,338]),
    ...line(689,1,[21,24,32,41,49,57,65,81,130,175]),
    ...line(692,-1,[204,155,101,70,40,8]),[670.5,-493.4],[619.3,-533.8],
    ...line(672,1,[8,40,101,155,177]),[803.3,-534.4],
    ...line(689,-1,[78,65,57,49,41,32,24,20]),
    // Cross Funing in one movement. Follow the south edge of First
    // past the turning lane before crossing First at right angles.
    ...line(693,1,[338,335]),
    ...line(693,-1,[335,280,240,192])];
  const ring=W.pts(W.D.estate[0]),[x,z]=path.shift();
  let a=x,b=z;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-a,v-b)*5);
    for(let i=0;i<=n;i++)if(!W.inside(ring,a+(u-a)*i/n,b+(v-b)*i/n))throw Error('Outside Clifford');
    a=u;b=v;
  }
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path,min:940,max:1060,limit:.17});
})();
