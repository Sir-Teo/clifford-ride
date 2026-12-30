// Face the paired lanterns at 1006 from the north, pass through
// the gap in the rail and return to the south edge of lane 493.
const walk=require('./check-walk.cjs');
const start=[-271,772.2,Math.PI];
const path=[[-263.32,772.15,true],[-263.30,774.7],[-263.28,775.59,true],[-263.30,774.7],[-263.32,772.15],[-256,772.1,true]];
walk({start,bookmark:'bike/'+start.join('/'),path,min:21,max:23,limit:.16})
  .catch(e=>{console.error(e);process.exitCode=1});
