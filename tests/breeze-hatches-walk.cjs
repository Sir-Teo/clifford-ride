// Follow the two lids down the slope and return via the west hatch.
const checkWalk=require('./check-walk.cjs');
const start=[-1111.76,423.1,0];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[[-1109.8,427.5],[-1109.5,429.4],[-1108.6,434,true],[-1111,434],[-1112,427.1,true],[-1111.76,423.1]],
  min:24,max:27,limit:.135}).catch(e=>{console.error(e);process.exitCode=1});
