// Walk through both ends of the rear lawn passage and back.
const start=[362.45,-34.75,305*Math.PI/180];
const path=[[362.45,-52.24],[346.5,-52.24,true],[346.5,-67,true],
  [346.5,-81,true],[346.5,-52.24,true],[362.45,-52.24],start];
require('./check-walk.cjs')({campus:'kindergarten',start,path,min:124.3,max:124.5,limit:.12});
