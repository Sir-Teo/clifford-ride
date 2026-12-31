// Walk from the north brick footway to the south one, visiting every
// branch on the outward trip. Stop two sections short of each dead end.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const {fernWalk,trails}=await import('../horizon-fern-plan.js');
  const path=fernWalk.rows.flatMap(({p},i)=>{
    const spur=trails.slice(1).find(({rows})=>Math.hypot(rows[0].p[0]-p[0],rows[0].p[1]-p[1])<.001);
    if(!spur)return [[...p,i%14===0]];
    const points=spur.rows.slice(1,-2).map(r=>r.p);
    return [[...p,true],...points,...points.slice(0,-1).reverse(),p];
  });
  const start=[...fernWalk.rows[0].p,1.5];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),
    path:path.slice(1).concat(fernWalk.rows.slice(0,-1).reverse().map(r=>r.p)),
    min:90,max:91,limit:.04});
})().catch(e=>{console.error(e);process.exitCode=1});
