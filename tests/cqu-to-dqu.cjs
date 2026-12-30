// Take Seventeenth east through C, B and D, returning along Eighteenth.
(async()=>{
  const W=await import('../world.js');
  const {terraceWalk}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  function line(i,side,stations){
    return stations.map(d=>{
      const [x,z,u,v]=W.at(W.roads[i],d),t=side*terraceWalk(i,d,side).offset;
      return [x-v*t,z+u*t,[187,442,500,615,725].includes(d)];
    });
  }
  const [start,...path]=[
    ...line(258,1,[7,85,187,267,345,442,500,521,527,615,650,656,714,720,725,739,745,751]),
    [1169.6,-5.4],[1169.7,35.5],
    ...line(709,1,[751,725,615,500,456,448,442,345,267,187,85,7]),
    [415.6,38],[415.5,-2.9],[422.5,-.83,true]];
  const ring=W.pts(W.D.estate[0]),[x,z]=start;
  let a=x,b=z;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-a,v-b)*5);
    for(let j=0;j<=n;j++)if(!W.inside(ring,a+(u-a)*j/n,b+(v-b)*j/n))throw Error('Outside Clifford');
    a=u;b=v;
  }
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path,min:1570,max:1620,limit:.17});
})();
