// From 湖景径 turn east on 翠湖二十二路 to the first W4 stair.
const start=[143.6,207.2,0];
const approach=[[143.6,217.3],[153.21,217.32,true],[153.21,219.9,true],[153.21,224.3,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[...approach,...approach.slice(0,-1).reverse(),start.slice(0,2)],
  min:52,max:55,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
