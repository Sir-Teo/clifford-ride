// Come off 福荫路 between the scooter rows, cross the welcome mat and
// pass the ride and turn through the hedge to the Gate 2 footway.
const checkWalk=require('./check-walk.cjs');
const start=[412.4,54.38,-Math.PI/2];
const path=[[409.4,54.38],[406.46,54.38,true],[404.66,54.38,true],
  [405.33,55.4],[405.46,57.8,true],[405.46,59.31,true],
  [405.56,59.72],[405.56,61.08,true],[405,62.25],[405,73,true],[405,77.5],
  [398.68,77.5,true],[398.68,82.96,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:85,max:87,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
