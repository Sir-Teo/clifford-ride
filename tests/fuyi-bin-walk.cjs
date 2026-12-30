const start=[-499.4,531,0];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path:[[-499.4,536,true],[-499.4,541,true],[-499.4,531]],min:19.9,max:20.1});
