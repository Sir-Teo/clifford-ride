// Walk through the parked-car gap to the shop side and return by the notice.
const walk=require('./check-walk.cjs');
const start=[-87.2,126.94,Math.PI/2];
const path=[[-83,126.94,true],[-80.5,126.94,true],[-79,127,true],[-76,127,true],[-74,127,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:26,max:27,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
