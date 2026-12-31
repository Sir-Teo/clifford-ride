// Pass both signs on the way out and back. The diagonal points are
// 40 cm from the clipped hedge but only 7 cm from its old square corner.
const checkWalk=require('./check-walk.cjs');
const west=[[549.0936,853.0934],[549.1818,853.562],[549.0874,854.0118,true],
  [548.823,854.4009],[548.4335,854.6568]];
const east=[[555.9342,849.7561],[556.2398,850.122],[556.647,850.3352,true],
  [557.1155,850.3785],[557.5606,850.2406]];
const start=[552,853.3,0];
const path=[...west,...west.slice(0,-1).reverse(),start.slice(0,2),
  ...east,...east.slice(0,-1).reverse(),start.slice(0,2)];
const length=path.reduce((d,[x,z],i)=>{
  const [a,b]=i?path[i-1]:start;
  return d+Math.hypot(a-x,b-z);
},0);
// checkWalk stops within 5 mm of each waypoint.
const slack=.005*path.length;
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:length-slack,max:length+slack,limit:.03})
  .catch(e=>{console.error(e);process.exitCode=1});
