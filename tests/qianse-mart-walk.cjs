// From the shop's north corner along the tiled side passage to the park.
const start=[103.55,-292.72,Math.PI/2];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[[106.8,-292.72,true],[112.9,-292.72],[119.24,-292.72,true],
    [112.9,-292.72],[106.8,-292.72,true],start.slice(0,2)],
  min:31.3,max:31.5,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
