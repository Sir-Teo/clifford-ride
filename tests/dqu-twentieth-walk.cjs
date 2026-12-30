// Walk past the towel rail from the western end of the parked car,
// climb the entrance steps and return to the centre of Twentieth.
require('./check-walk.cjs')({
  start:[1200,136.29,Math.PI/2],bookmark:'bike/1200/136.29/1.570796',
  path:[[1205,136.29,true],[1210.2,136.29],[1210.2,138.37,true],
    [1210.2,136.29],[1210.2,131.4,true]],
  min:19,max:20,limit:.18
});
