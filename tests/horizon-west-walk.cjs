// Follow 241 from 2座, turn onto the apron to face the two 3座 grilles,
// and return to the road. Repeat with WEBKIT=1 for the compact profile.
const checkWalk=require('./check-walk.cjs');
const approach=[[1258.1,306.3],[1258,322.5],[1256.5,338.6],[1255.5,343.3],[1258.8,343.3,true]];
checkWalk({
  start:[1257.179490652887,306.37967475319164,-3.135419892485018],
  path:approach.concat(approach.slice(0,-1).reverse()),min:81.8,max:82,limit:.08
}).catch(e=>{console.error(e);process.exitCode=1});
