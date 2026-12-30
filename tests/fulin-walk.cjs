// From the approach south of the pediment to Sixth Street and back.
(async()=>{
  const W=await import('../world.js');
  const {fulinWalk}=await import('../fulin-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const r=W.roads[698],ring=W.pts(W.D.estate[0]);
  function path(side){
    const stations=[90,107,127,131,139,143,146,149,152,156,195,198,201,224,252,257,262,310,360,410,460,510,
      ...r.L.filter(d=>d>520&&d<660),585,588,591,594,597,600,652,678,686];
    return stations.sort((a,b)=>a-b).map(d=>{
      const [x,z,u,v]=W.at(r,d),o=side*fulinWalk(d,side).offset;
      return [x-v*o,z+u*o,[131,198,310,510,594,652,686].includes(d)];
    });
  }
  const [[x,z],...route]=path(1);
  route.push(...path(-1).reverse());
  let a=x,b=z;
  for(const [u,v] of route){
    const n=Math.ceil(Math.hypot(u-a,v-b)*5);
    for(let i=0;i<=n;i++)if(!W.inside(ring,a+(u-a)*i/n,b+(v-b)*i/n))throw Error('Outside Clifford');
    a=u;b=v;
  }
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path:route,min:1180,max:1230,limit:.17});
})();
