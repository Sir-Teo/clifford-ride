// Enter under the long shelter, pass both padded posts and return
// through the same bay without crossing the centre of the net.
const start=[329.71,835.55,Math.PI/2];
require('./check-walk.cjs')({
  start,bookmark:'bike/'+start.join('/'),
  path:[[337,835.55,true],[354,835.55,true],[354,829],[357.6,829],
    [357.6,835.55,true],[357.6,842.1],[354,842.1],[354,835.55],
    [337,835.55,true],[329.71,835.55]],
  min:81.9,max:82.1,limit:.065
});
