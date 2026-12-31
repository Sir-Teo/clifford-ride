// Inspect the bay fronts by 13, follow 15 to the kindergarten, visit
// the court, then pass the side gate and the parking beyond 16.
(async()=>{
  const {northPoint:p}=await import('../yihu-north-plan.js');
  const start=[...p(42,-2.11),0],view=(s,d=0)=>[...p(s,d),true];
  const path=[view(46.38,-2.11),view(60,-2.11),view(61.88,-2.11),view(67,-2.11),
    view(77.33),view(110),view(133),view(156),[692.55,709.92,true],
    [695.3,712.07],[699.48,712.83,true],[721,716.7,true],[727,717,true],[721,716.7],
    [699.48,712.83],[695.3,712.07],[692.55,709.92],view(156),
    ...[164.9,173.79,182.56,191.38,200.24,209.01,217.86,222].map(s=>view(s))];
  await require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,min:267,max:268,limit:.16});
})().catch(e=>{console.error(e);process.exitCode=1});
