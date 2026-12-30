const walk=require('./check-walk.cjs');
const start=[-240.66,88.98,0];
const route=[start.slice(0,2),[-240.66,93.2,true],[-240.66,99.39,true],[-240.66,100.85],[-242.53,100.85,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:27,max:28,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
