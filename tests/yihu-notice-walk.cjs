// Start on the lake crossing and walk the concrete return twice.
(async()=>{
  const {drive,driveEdge,noticeEdge}=await import('../yihu-link-plan.js');
  const middle=s=>drive.point(s,(driveEdge(s)+noticeEdge(s))/2);
  const start=[...middle(2.1),Math.PI/2],rows=[3.6,5.6,7.7,9.1,9.65];
  await require('./check-walk.cjs')({
    start,bookmark:'bike/'+start.join('/'),
    path:[...rows,...rows.slice(0,-1).reverse(),2.1].map(s=>[...middle(s),s===9.1||s===3.6]),
    min:15.95,max:16.05,limit:.06
  });
})().catch(e=>{console.error(e);process.exitCode=1});
