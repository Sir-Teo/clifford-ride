// Traverse both sides of the drain and return before the closed portal.
// Repeat with WEBKIT=1 for compact mode.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const {exitPlan:{p,L,yaw},walk}=await import('../horizon-south-drive.js');
  const start=[...p(-1.1,-2.45),Math.PI-yaw];
  const path=[...[-1.4,-.3,3,L-1.1].map(d=>[...p(-1.1,d),true]),
    ...[L-1.1,3,-.3,-1.4,-2.45].map(d=>[...p(1.1,d),true]),start.slice(0,2)];
  await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:50,max:51,limit:.09});
  const strip=walk.slice(7).map(([,a,b],i)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,i%10===0]);
  const bend=[...strip[0].slice(0,2),1.1];
  await checkWalk({start:bend,bookmark:'bike/'+bend.join('/'),
    path:strip.slice(1).concat(strip.slice(0,-1).reverse()),min:31.8,max:32,limit:.14});
})().catch(e=>{console.error(e);process.exitCode=1});
