// From the ninth court along 十街, pass the drying rack and the
// parked scooter and walk up to the arch next to the two lanterns.
const checkWalk=require('./check-walk.cjs');
const start=[55,-217.1,Math.PI/2];
const path=[[72,-217.24,true],[80.1,-217.27,true],[80.1,-211,true],[80.1,-208.8,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:66,max:68,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
