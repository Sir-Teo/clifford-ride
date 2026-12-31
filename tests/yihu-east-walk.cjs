// Follow drive 623 between the parallel bays, cross the hump and
// inspect both sides of booth 58 before returning to the lake road.
const start=[501.3,870.2,Math.PI];
const path=[[501.3,883],[501.3,898,true],[501.3,913.7,true],[501.3,920],
  [505.67,921.55,true],[508,921.9,true],[505.67,922.4],[501.3,922,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...path,[501.3,913.7,true],[501.3,898],[501.3,870.2,true]],
  min:113,max:120,limit:.11}).catch(e=>{console.error(e);process.exitCode=1});
