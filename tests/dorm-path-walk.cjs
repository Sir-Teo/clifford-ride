// From the photographic viewpoint, go under the dormitory, back out,
// along the pink paving and into the kindergarten courtyard.
const start=[281.6,-14.56,267*Math.PI/180];
const path=[[272.7,-14.56,true],[272.7,6.4],[272.7,21.53,true],
  [272.7,6.4],[272.7,-14.56],[281.6,-14.56,true],[320.96,-14.56],
  [320.96,-1.6],[352,-1.6,true],[352,-9.4],[362.45,-9.4],[362.45,-34.75,true]];
require('./check-walk.cjs')({campus:'dormpath',start,path,min:216,max:218,limit:.16});
