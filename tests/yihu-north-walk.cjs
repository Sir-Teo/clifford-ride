// Walk the road-facing side of the 13座 island and return before
// the parked car. Leave its collision envelope intact.
(async()=>{
  const {northPoint}=await import('../yihu-north-plan.js');
  const p=s=>northPoint(s,3.16), start=[...p(49),0];
  await require('./check-walk.cjs')({
    start,bookmark:'bike/'+start.join('/'),
    path:[55.48,61.88,55.48,49].map(s=>[...p(s),true]),
    min:24.72,max:24.93,limit:.15
  });
})().catch(e=>{console.error(e);process.exitCode=1});
