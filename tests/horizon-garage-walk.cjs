// Cross the entrance grate, pass the access cover and turn around
// before the closed lintel. Repeat with WEBKIT=1 for compact mode.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const {drivePoint:p,L,yaw}=await import('../horizon-drive.js');
  const start=[...p(-1.446,-2.96),Math.PI-yaw];
  const path=[...[-.25,1.716,6,L-1].map(d=>[...p(-1.446,d),true]),
    ...[L-1,6,1.716,-.25,-2.96].map(d=>[...p(1.446,d),true]),start.slice(0,2)];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:52.8,max:53,limit:.08});
})().catch(e=>{console.error(e);process.exitCode=1});
