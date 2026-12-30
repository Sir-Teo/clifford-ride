(async()=>{
  const W=await import('../world.js');
  const {insideWalk,insidePoint}=await import('../tianhu-footway.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const k=insideWalk(W.roads[687]),[x,z]=[1297,174];
  const path=k.slice(1,-1).map(([s,x,z],i)=>[x,z,[3,7,10,15,20,25].includes(i)]);
  // Use the same marked crossing as the 绿怡南路 walk, away from
  // turning traffic at the end of the approach.
  path.splice(3,0,[1317.69,87.8],[1312.8,87.29],[1312.8,74.79]);
  path.unshift([1300.4,172.4],[1303.8,171.8,true]);
  path.push([...insidePoint(k,453,1).slice(0,2),true],
    [1168,-26],[1169.8,-18],[1174.78,-14],[1174.78,-9],[1175.2,2],[1176.5,5],
    [1176.56,27,true],[1175.28,30],[1175.3,40],[1176.62,43],[1176.68,76,true],
    [1164.2,76],[1164.2,71],[1161.94,68],[1161.94,43,true],[1164.1,40],
    [1164.04,20],[1164,4.35],[1156,4.35],[1153.8,5.2,true],[1156,4.35],[1164,4.35],[1164,2,true],[1164,-17],[1163.2,-23],[1161.65,-28],[1159.4,-33,true]);
  const estate=W.pts(W.D.estate[0]);
  let a=x,b=z;
  for(const [u,v] of path){
    const n=Math.ceil(Math.hypot(u-a,v-b)*5);
    for(let j=0;j<=n;j++)if(!W.inside(estate,a+(u-a)*j/n,b+(v-b)*j/n))
      throw Error('Outside estate on approach to '+[u,v]);
    a=u;b=v;
  }
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path,min:719,max:721,limit:.17});
})();
