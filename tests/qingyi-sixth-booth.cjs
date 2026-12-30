// Approach the booth from the avenue and walk beside its raised arm.
const checkWalk=require('./check-walk.cjs');
const start=[-169,-242.7,Math.PI*1.5];
const path=[[-175.75,-245.15,true],[-182.58,-245.15,true],[-189,-244,true]];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...path,...path.slice(0,-1).reverse(),start.slice(0,2)],min:40,max:43,limit:.155})
  .catch(e=>{console.error(e);process.exitCode=1});
