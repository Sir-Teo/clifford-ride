(async()=>{
  const W=await import('../world.js');
  const {insideWalk,insidePoint}=await import('../tianhu-footway.js');
  W.setData(require('../data/world.json'));
  W.prepRoads();
  const k=insideWalk(W.roads[687]),[x,z]=insidePoint(k,5,1);
  const path=k.slice(1,-1).map(([s,x,z],i)=>[x,z,[3,7,10,15,20,25].includes(i)]);
  path.push([...insidePoint(k,453,1).slice(0,2),true]);
  await require('./check-walk.cjs')({start:[x,z,0],bookmark:'bike/'+x+'/'+z+'/0',path,min:415,max:470,limit:.17});
})();
