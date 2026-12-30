// Walk between the striped posts to Second Street and return under the canopy.
const walk=require('./check-walk.cjs');
const start=[-112.62,37,0];
const route=[start.slice(0,2),[-110.73,32,true],[-110.73,27.6,true],[-113.5,22.6],[-113.5,20.25,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:35,max:37,limit:.12}).catch(e=>{console.error(e);process.exitCode=1});
