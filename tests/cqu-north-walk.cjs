// Western side of First to the footpath on Sixth via the four side streets.
(async()=>{
  const W=await import('../world.js');
  const {northCquWalk}=await import('../funing-walk.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const line=(i,side,...stations)=>stations.map(d=>{
    const [x,z,u,v]=W.at(W.roads[i],d),t=side*northCquWalk(i,d,side).offset;
    return [x-v*t,z+u*t,[123,877.4,830,852].includes(d)];
  });
  const start=[519.04,-575.1,0],path=[
    [489,-572.99],[421,-572.83],...line(9,1,940,925,910),
    ...line(694,1,8,85,123,180),...line(230,-1,905,883,875),
    ...line(695,-1,186,123,59,15),...line(9,1,861,845,830),
    ...line(696,-1,9,66,123,179),...line(230,-1,825,801,792),
    ...line(697,-1,179,123,105.62),[519.72,-414.75,true],[519.72,-449.42],
    [518.94,-455.23],[518.94,-490.03],[518.73,-495.83],[518.73,-530.53],
    [519.04,-536.35],[519.04,-572.29],[519.04,-575.1,true]];
  const ring=W.pts(W.D.estate[0]);
  let [a,b]=start;
  for(const [x,z] of path){
    const n=Math.ceil(Math.hypot(x-a,z-b)*5);
    for(let j=0;j<=n;j++)if(!W.inside(ring,a+(x-a)*j/n,b+(z-b)*j/n))throw Error('Outside Clifford');
    a=x;b=z;
  }
  await require('./check-walk.cjs')({start,bookmark:'bike/519.04/-575.1/0',path,min:970,max:1080,limit:.17});
})();
