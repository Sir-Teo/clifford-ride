// Follow the western bank through the lookout junction in both directions.
(async()=>{
  const {lakeRoute}=await import('../lake-walk.js');
  const [x,z]=lakeRoute[0],start=[x,z,Math.PI/2];
  const path=lakeRoute.filter((_,i)=>i%4===0||i===lakeRoute.length-1)
    .map(([x,z])=>[x,z,Math.abs(z-741)<1.5||Math.abs(z-768)<1.5]);
  await require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
    path:[...path.slice(1),...path.slice(0,-1).reverse()],min:325,max:330,limit:.16});
})();
