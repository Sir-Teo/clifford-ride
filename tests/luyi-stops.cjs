// From the west end of 576, wind past the bin and enter the rolled shelter.
const walk=require('./check-walk.cjs');
const start=[-116,-463.15,-1.57];
const route=[start.slice(0,2),[-123,-463.15],[-124.63,-462.34],
  [-124.63,-459.45,true],[-123.98,-459.25,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:24,max:26,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
