// Follow the same pedestrian from the shelters to both sides of 福华路.
(async()=>{
  const W=await import('../world.js');
  const {cquWalk}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  function line(i,side,stations){
    return stations.map(d=>{
      const [x,z,u,v]=W.at(W.roads[i],d),t=side*cquWalk(i,d,side).offset;
      return [x-v*t,z+u*t,[127,310,378,540,711,745].includes(d)];
    });
  }
  const path=[
    ...line(9,-1,[25,65,71.8,74.8,77,80,113,122,125,127,135,138,190,245,283,288,291,310,311,314,320,323,330,333,375,460,560,660,735,781.8]),
    ...line(9,1,[781.8,735,645,555,470,380,310,282]),
    [480,89],[571,88.8],[603.2,88.8],
    ...line(230,-1,[294,342,373,376,380,383,460,536,539,540,543,546,635,720,790.2]),
    ...line(230,1,[790.2,751,748,745,744,741,716,713,711,710,707,630,535,440,383,380,378,376,373,290,200,120])];
  const ring=W.pts(W.D.estate[0]),[x,z]=path.shift();
  let a=x,b=z;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-a,v-b)*5);
    for(let i=0;i<=n;i++)if(!W.inside(ring,a+(u-a)*i/n,b+(v-b)*i/n))throw Error('Outside Clifford');
    a=u;b=v;
  }
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path,min:2580,max:2690,limit:.17});
})();
