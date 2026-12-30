// Round the east end of Ninth from 绿怡东路 past the sign and red car.
const checkWalk=require('./check-walk.cjs');
const start=[98.9,-183.3,Math.PI*1.5];
const path=[[94,-182.5,true],[87,-185.5,true],[83,-185.8,true],[74,-185.8,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:49,max:54,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
