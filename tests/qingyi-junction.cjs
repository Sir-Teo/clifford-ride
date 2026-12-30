// Through the yellow hatched apron to the open grille and back.
const walk=require('./check-walk.cjs');
const start=[-313.3,89.5,Math.PI];
const route=[start.slice(0,2),[-313.3,93],[-313.3,96,true],[-313.3,101],[-313.3,105,true],[-313.3,110]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:40.9,max:41.1,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
