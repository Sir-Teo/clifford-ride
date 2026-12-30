// Pass the bicycle on 湖景路 and return via the raised strip on 十五街.
const checkWalk=require('./check-walk.cjs');
const start=[111.45,427.5,0];
const path=[[111.45,439,true],[111.45,445.4,true],[106.8,445.42,true],[92,445.42,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:74,max:76,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
