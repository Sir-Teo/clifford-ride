// From the lowered mouth beside 9座 to the last documented stone and
// back through the open centre of the pergola. Repeat with WEBKIT=1.
const checkWalk=require('./check-walk.cjs');
const start=[1473.014,365.828,-.9];
const approach=[[1472.711,365.601],[1468.577,358.266,true],[1466.4,354.13,true],
  [1462.19,357.009],[1457.482,360.228,true]];
const path=approach.concat(approach.slice(0,-1).reverse(),[start.slice(0,2)]);
checkWalk({start,path,min:48.5,max:48.6,limit:.10}).catch(e=>{console.error(e);process.exitCode=1});
