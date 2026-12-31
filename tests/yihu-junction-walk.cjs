// Cross the brick-filled lids, turn east at the lake road and follow
// the brick return to 环湖西路. Come back along the same route.
const start=[227.9,883,0];
const path=[[227.9,878,true],[227.9,875.6,true],[227.9,870.1],
  [237.6,870.1,true],[237.6,851]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),[227.9,883,true]],
  min:83,max:84,limit:.09}).catch(e=>{console.error(e);process.exitCode=1});
