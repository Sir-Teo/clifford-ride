// Follow the private drive from the garage to the open door and back.
const start=[641,737,1.57];
const route=[[651,739],[661,741.8],[670,740],[680,737],[690,735.7],
  [698,736.5,true],[700.83,737.58,true],[704,736.58,true],[704,735.85,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...route,...route.slice(0,-1).reverse(),start.slice(0,2)],min:130,max:137,limit:.1})
  .catch(e=>{console.error(e);process.exitCode=1});
