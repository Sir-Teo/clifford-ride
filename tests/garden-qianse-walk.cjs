// Leave 绿怡花园一街 via the east service lane. Keep behind the parked
// row on 绿怡南路, round the mirror and enter 千色园 from 绿怡东路.
const checkWalk=require('./check-walk.cjs');
const start=[205,71.665,Math.PI/2];
const out=[[222.8,71.6,true],[222.8,82.2],[220.75,80.89],[176,80.93,true],
  [133,80.96],[121,82.98],[119,82.98],[118.18,79.3],[115.8,68.8,true],
  // Ten 16.7 cm risers lead up to the landing below the Sun arch.
  [117.25,68.38],[123.48,68.38,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...out,...out.slice(0,-1).reverse(),start.slice(0,2)],
  min:309,max:311,limit:.18}).catch(e=>{console.error(e);process.exitCode=1});
