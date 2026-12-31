// Start at the inner end of each map approach, walk to the street and back.
const checkWalk=require('./check-walk.cjs');
(async()=>{
  const {binfenWalks}=await import('../binfen-walk.js');
  for(const {p:[a,b]} of binfenWalks()){
    const dx=a[0]-b[0],dz=a[1]-b[1],len=Math.hypot(dx,dz);
    const start=[b[0]+4*dx/len,b[1]+4*dz/len,Math.atan2(dx,-dz)];
    const distance=2*len-4;
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path:[[...a,true],[...b,true]],
      min:distance-.08,max:distance+.08,limit:.16});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
