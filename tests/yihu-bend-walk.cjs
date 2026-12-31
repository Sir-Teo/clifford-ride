// Follow the service path into the hedge gap and turn north along the doors.
const path=[[124.45,920],[121.64,920.45,true],[121.31,920.45],[121.31,916],
  [121.31,909.97,true],[121.31,906.82,true]];
require('./check-walk.cjs')({
  start:[127.19,918.89,0],bookmark:'bike/127.19/918.89/0',
  path:path.concat(path.slice(0,-1).reverse(),[[127.19,918.89,true]]),
  min:39.5,max:39.55,limit:.03
}).catch(e=>{console.error(e);process.exitCode=1});
