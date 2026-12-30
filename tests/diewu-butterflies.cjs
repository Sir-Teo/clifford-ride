// Walk from the unnamed lane between 八街 and 七街 past both screens.
const walk=require('./check-walk.cjs');
const start=[-312,358.8,Math.PI];
const route=[start.slice(0,2),[-312,374],[-312,384.5,true],[-312,393,true],[-312,401]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:84,max:85,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
