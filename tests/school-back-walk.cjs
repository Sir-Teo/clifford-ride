// From the 福荫路 pavement through the wicket of 3号门, north behind the
// pool to the secondary wing, then south to the dormitory lawn.
require('./check-walk.cjs')({
  start:[409.3,-148.3,-Math.PI/2],
  path:[[397.2,-148.3,true],[396.6,-172],[396.6,-270],[398.9,-284,true],[396.6,-270],[396.6,-172],
    [396,-152,true],[396,-100],[395.3,-74],[395.1,-57],[395.1,-7,true]],
  min:418,max:430,limit:.16
});
