// At the south bend of 458 a U-turn and the end of 459 feed the same
// lane. Queue following alone misses these crossing trajectories.
// Each stop leaves room for the zebra at 8.8 m and the front overhang.
const stop=f=>f.bus?17:14;
// With the normal 7 m/s² deceleration, a vehicle too close to stop
// before the crossing takes priority over a more distant U-turn.
function committed(f,left){
  return left<stop(f)+f.v*f.v/14;
}

export function haiqingYield(f,o){
  if(f.r.i===459){
    if(o.r.i!==458||o.d>=37)return Infinity;
    const left=f.r.len-f.d;
    const hold=o.dir>0?o.d<13:o.d<14||!committed(f,left);
    if(hold)return Math.max(0,(left-stop(f))*.88);
  }else if(f.d>=14){
    // Wait for the coach tail to clear the bend. Once the U-turn
    // itself is committed it must finish before 459 is released.
    const entering=o.r.i===459&&committed(o,o.r.len-o.d);
    const leaving=o.r.i===458&&o.dir>0&&o.d<13;
    if(entering||leaving)return Math.max(0,(f.d-18)*.88);
  }
  return Infinity;
}
