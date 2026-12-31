// From 翠湖二十五路 through the M6 passage, east on 翠湖二十六路,
// then north through E6 to 福华二十五街. Return along the same route.
const start=[359.96,297.47,Math.PI];
const path=[[359.925,313.82,true],[359.89,330.17],[416.6,330.3],
  [482.69,330.45],[482.694,313.95,true],[482.695,297.45,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:376.8,max:377.2,limit:.17})
  .catch(e=>{console.error(e);process.exitCode=1});
