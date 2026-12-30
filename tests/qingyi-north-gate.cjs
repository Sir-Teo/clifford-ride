// Follow the south kerb, pass the east panel and return to the gate.
const walk=require('./check-walk.cjs');
const start=[-315.8,-578,0];
const path=[[-315.8,-587.16,true],[-310.55,-587.16,true],[-305.87,-587.16,true],[-303.5,-587.16],[-303.5,-585.65,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],
  min:45,max:47,limit:.155}).catch(e=>{console.error(e);process.exitCode=1});
