// Come off 福荫路 between the scooter rows, cross the welcome mat and
// follow the tiled strip as far as the children's ride before returning.
const checkWalk=require('./check-walk.cjs');
const start=[412.4,54.38,-Math.PI/2];
const path=[[409.4,54.38],[406.46,54.38,true],[404.66,54.38,true],
  [405.33,55.4],[405.46,57.8,true],[405.46,59.31,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:25,max:27,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
