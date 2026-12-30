// Pass all six twin garden entrances on the way to the mirror.
// Stay on foot around the palm and continue behind the parked cars, then return on the south side.
require('./check-walk.cjs')({
  start:[-85,82.82,0],bookmark:'bike/-85/82.82/0',
  path:[[-51.4,82.84],[-5,82.89,true],[52.3,82.94],[80.8,82.97,true],
    [119,82.98],[121,82.98],[133,80.96],[176,80.93],[220.75,80.89],[225,82.9],[235,82.9,true],
    [235,95.3],[130,95.38],[45,95.33,true],[-30,95.26],[-85,95.2,true]],
  min:652,max:654,limit:.17
});
