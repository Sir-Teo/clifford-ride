// Walk west around the hanging plate and back to the 福华路 footway.
const checkWalk=require('./check-walk.cjs');
const start=[599.26,68.6,0];
const path=[[599.26,79.4],[599.26,82.88,true],[595.88,82.88],[593.79,82.88,true],[587.52,82.88,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:51,max:53,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
