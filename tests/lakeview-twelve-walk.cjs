// Walk past the trees, the hydrant recess and both bins. Return near
// the kerb and turn into the side street from the western pavement.
const start=[111.08,482.8,0];
const path=[[111.08,499.75,true],[111.08,508.4],[111.08,512.31],
  [105,512.31,true],[111.98,512.31],[111.98,501],[111.98,482.8,true]];
require('./check-walk.cjs')({start,bookmark:'bike/111.08/482.8/0',path,min:71,max:73,limit:.155});
