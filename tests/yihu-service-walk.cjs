// Pass the two grilles through the narrow space between the doors
// and planting, then retrace the same line beside the globe lamp.
const start=[326.1,913.8,0];
require('./check-walk.cjs')({
  start,bookmark:'bike/'+start.join('/'),
  path:[[328.97,913.8,true],[335,913.8,true],[328.97,913.8],[326.1,913.8,true]],
  min:17.7,max:17.9,limit:.05
}).catch(e=>{console.error(e);process.exitCode=1});
