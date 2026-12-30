// Pass the arcade, turn through the parking gap to the menu, then
// return to the open aisle and continue east past the next two bays.
require('./check-walk.cjs')({
  bookmark:"bike/384/-617.5/1.5708",start:[384,-617.5,Math.PI/2],
  path:[[397.2,-617.5],[397.2,-620.23],[397.2,-617.5],[412,-617.5]],
  min:33,max:34,limit:.1
}).catch(e=>{console.error(e);process.exitCode=1});
