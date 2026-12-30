// Walk the north pavement opposite the fire station in both directions.
const checkWalk=require('./check-walk.cjs');
const start=[-459,844.25,Math.PI/2];
checkWalk({start,bookmark:'bike/'+start.join('/'),limit:.045,min:27.95,max:28.05,
  path:[[-452,844.25,true],[-445,844.25,true],[-459,844.25,true]]})
  .catch(e=>{console.error(e);process.exitCode=1});
