// From the end of the grass bays, walk up to the sash, cross the drain
// and round the open leaf. Continue to the garden crossing at the bend.
const start=[627.7,914.3,1.45];
const path=[[630.5,912.4,true],[632.54,910.62,true],[632.54,908],
  [630.3,907.68,true],[632.54,908],[633,913.6],[645,912.2,true],
  [659,910.5],[674.4,907.4],[679.38,905.43],[675.96,896.03,true],
  [677.15,895.56],[680.73,904.9,true],[682.08,904.36],[678.35,895.08,true]];
require('./check-walk.cjs')({start,bookmark:'bike/'+start.join('/'),
  path,min:98,max:101,limit:.15}).catch(e=>{console.error(e);process.exitCode=1});
