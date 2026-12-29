// From Fifth across 绿怡东路 to the seat, then follow the eastern
// side of the wall down to the cascade and return via the same gate.
const walk=require('./check-walk.cjs');
walk({start:[82,-48.576,Math.PI/2],path:[
  [100.5,-48.65],[100.5,-38.51,true],[106.58,-38.51],[111.68,-41.47,true],
  [111.68,-76.98],[110.88,-76.98,true],[111.68,-76.98],[111.68,-82.9],
  [111.68,-21.5],[111.68,-12.3,true],[111.68,-41.47],[106.58,-38.51],[100.5,-38.51,true]
],min:194,max:197});
