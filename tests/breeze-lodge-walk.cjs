// Follow the approach to the tennis fence, then return under the raised arms.
const checkWalk=require('./check-walk.cjs');
const start=[-1105,436.4,Math.PI/2];
const path=[[-1098,436.4],[-1095.2,436.4,true],[-1091.8,439.4,true],[-1086,439.4,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:40,max:42,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
