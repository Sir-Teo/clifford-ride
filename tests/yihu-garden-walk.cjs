// Turn off the drive behind 16座, walk through the bollards and return.
const path=[[663,745],[663.47,747.61],[664.82,747.48],[669.4,747.25],
  [671.6,747.64],[673.2,748.86],[674,750.9],[674,753.3]];
require('./check-walk.cjs')({start:[663,741.8,Math.PI],
  path:[...path,...path.slice(0,-1).reverse(),[663,741.8]],min:39,max:43,limit:.09})
  .catch(e=>{console.error(e);process.exitCode=1});
