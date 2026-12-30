// Walk the aligned zebra crossings through the centre pair of stones.
const checkWalk=require('./check-walk.cjs');
const start=[758.75,-615,Math.PI];
const path=[[758.75,-606.5,true],[758.75,-603,true],[758.75,-594],[758.75,-585.7,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:58,max:59,limit:.17}).catch(e=>{console.error(e);process.exitCode=1});
