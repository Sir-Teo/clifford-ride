// Walk the same bends drawn on both campus maps in both directions.
const check=require('./check-walk.cjs');
(async()=>{
  const {fieldWalk}=await import('../academy-entrance-plan.js');
  const start=[352.5,-410,0];
  const route=fieldWalk.map(([x,z],i)=>[x,z,i%3===1]);
  route.push([346.5,-52.24,true]);
  const path=route.concat(route.slice(0,-1).reverse(),[start]);
  await check({start,bookmark:'bike/352.5/-410/0',path,min:769.4,max:769.6,limit:.11});
})().catch(error=>{console.error(error);process.exitCode=1});
