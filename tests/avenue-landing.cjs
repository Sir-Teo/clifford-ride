// Cross the northbound zebra to the median, step off the north kerb
// of 119, and follow the opening between the palms to the pool.
const checkWalk=require('./check-walk.cjs');
const start=[-125.94998,23.9475,-.0499584];
const way=[[-127,26.9],[-142.48,27.68,true],[-143.55,49.34],[-140.914,69.4,true]];
checkWalk({start,path:[...way,...way.slice(0,-1).reverse()],min:117.7,max:118.3,limit:.105})
  .catch(err=>{console.error(err);process.exitCode=1});
