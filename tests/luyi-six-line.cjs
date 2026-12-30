// From East Road, pass the garden on Sixth and return to the junction.
const checkWalk=require('./check-walk.cjs');
const start=[99.7,-89,Math.PI];
const path=[[99.7,-82,true],[95,-82,true],[90,-83.8,true],[82,-85,true],[74,-85,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:64,max:70,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
