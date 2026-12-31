const start=[597.21,136,Math.PI];
const path=[153,194,235.17,252.1,235.17,194,153,136].map(z=>[597.21,z,true]);
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),path,min:232,max:233,limit:.16})
