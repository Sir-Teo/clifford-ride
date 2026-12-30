const checkWalk=require('./check-walk.cjs');

// Cross the lawn steps, the gallery and the gym threshold on the same
// character. Stop in front of the right pier, then reverse the route.
const start=[307.65,-142.1,Math.PI];
const path=[[307.65,-97.3],[307.65,-91.05,true],[307.2,-80.84],[307.2,-71.92],
  [307.2,-56.4,true],[301.54,-51.3,true],[307.2,-56.4],[307.2,-78.3,true],
  [307.65,-90],[307.65,-142.1]];
checkWalk({campus:'lower',start,path,min:186.55,max:186.76})
  .catch(e=>{console.error(e);process.exitCode=1});
