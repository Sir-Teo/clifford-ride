// Follow the service lane beside the palm bays, cross at the painted
// opening and return along the parking side of the fence.
require('./check-walk.cjs')({
  start:[614.5,-926,0],bookmark:'bike/614.5/-926/0',
  path:[[614.5,-943,true],[614.5,-958],[614.5,-962,true],
    [611.6,-962,true],[611.6,-955],[611.6,-947,true],[611.6,-945]],
  min:55.8,max:56,limit:.055
}).catch(e=>{console.error(e);process.exitCode=1});
