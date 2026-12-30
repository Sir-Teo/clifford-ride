const checkWalk=require('./check-walk.cjs');
const start=[-379.75,856.45,Math.PI];
checkWalk({start,bookmark:'bike/'+start.join('/'),limit:.17,min:65,max:67,
  path:[[-379.75,862],[-379.75,873.48,true],[-364,873.48,true],[-364,862],[-379.75,862],[-379.75,856.45]]})
  .catch(e=>{console.error(e);process.exitCode=1});
