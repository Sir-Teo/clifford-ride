// Walk from the booth past the two circular signs and return.
const checkWalk=require('./check-walk.cjs');
const start=[595.46,-361,Math.PI];
const route=[[595.46,-367.25,true],[595.46,-371.4,true],[595.46,-377,true],[595.46,-384,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...route,...route.slice(0,-1).reverse(),start.slice(0,2)],min:45.9,max:46.1,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
