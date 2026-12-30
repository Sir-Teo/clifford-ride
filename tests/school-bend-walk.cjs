// From the west pergola across the southern curve to the east pergola.
require('./check-walk.cjs')({
  campus:'bend',start:[284.9,-414.5,Math.PI+.625],
  path:[[278.93,-406.23,true],[280.25,-406.23],[280.25,-413],[305.5,-412],[317.8,-413,true],
    [329.02,-413],[329.02,-406.23,true],[323.4,-406.23],[329.02,-406.23],
    [329.02,-414.5],[284.9,-414.5,true]],
  min:137,max:140,limit:.1
});
