// Approach the directory from the speed table, pass through the hospital
// drive opening, then continue south on the opposite side of the hedge.
const start=[-492,-692,0];
require('./check-walk.cjs')({
  start,bookmark:'bike/'+start.join('/'),
  path:[[-492,-699,true],[-492,-706],[-486,-706,true],[-482.4,-706],[-482.4,-690,true]],
  min:39,max:40,limit:.16
});
