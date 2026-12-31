// Pass under both ends of the bridge and cross the convention centre
// zebra in both directions, testing the uphill and downhill transitions.
const start=[691,-912.1,0];
const path=[[679.75,-912.3,true],[656.85,-912.7,true],[656.85,-902.66,true],
  [656.85,-893.1,true],[679.75,-892.92,true],[691,-892.83]];
require('./check-walk.cjs')({
  start,bookmark:'bike/691/-912.1/0',
  path:[...path,...path.slice(0,-1).reverse(),start],
  min:175.7,max:175.9,limit:.05
}).catch(e=>{console.error(e);process.exitCode=1});
