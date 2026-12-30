const check=require('./check-walk.cjs');
const start=[775,-620.1,Math.PI/2];
const path=[[779,-620.1,true],[782,-620.1],[786,-620.1,true],[788,-621.1],[790.2,-624],[791.65,-627],[791.65,-632,true]];
check({start,bookmark:'bike/'+start.join('/'),path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:50,max:51,limit:.05}).catch(e=>{console.error(e);process.exitCode=1});
