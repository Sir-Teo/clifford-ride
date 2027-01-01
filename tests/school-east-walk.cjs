// Past the barriers on 鸿福路, under the deck to the bank at its south end, back to
// the gap in the tiled wall and out onto 福荫路.
require('./check-walk.cjs')({
  start:[405.75,-588.8,Math.PI],
  path:[[405.75,-582.5,true],[404.1,-574],[404.1,-530,true],[402.4,-521],[402.4,-428,true],
    [402.4,-456.8],[408.1,-456.8,true],[408.1,-470]],
  min:200,max:208,limit:.16
});
