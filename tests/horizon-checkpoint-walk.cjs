// Follow each pavement past the retracted gates on road 242.
// Run with WEBKIT=1 for compact mode.
const checkWalk=require('./check-walk.cjs');
const a=Math.atan2(32.3,73.1),c=Math.cos(a),s=Math.sin(a);
const point=(u,d)=>[1384.9+u*c+d*s,450.1-u*s+d*c];
(async()=>{
  for(const u of [-4.86,4.86]){
    const start=[...point(u,5),Math.PI-a];
    const path=[10,18,26,18,10,5].map(d=>[...point(u,d),d===10]);
    await checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:41.9,max:42.1,limit:.14});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
