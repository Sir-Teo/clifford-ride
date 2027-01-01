// From the front lawn through the gap beside Administration, along
// the straight gallery, into kindergarten and back out by the same door.
const check=require('./check-walk.cjs');
const start=[335,-127.3,0];
const route=[[340.4,-127.3],[340.4,-102,true],[340.4,-81],[346.5,-81,true],
  [346.5,-65,true],[346.5,-52.24,true]];
const path=route.concat(route.slice(0,-1).reverse(),[start]);
check({start,bookmark:'bike/335/-127.3/0',path,min:172,max:174,limit:.13})
  .catch(error=>{console.error(error);process.exitCode=1});
