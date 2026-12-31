// Pass under both ends of the bridge and use the convention centre zebra.
require('./check-walk.cjs')({
  start:[691,-912.1,0],bookmark:'bike/691/-912.1/0',
  path:[[679.75,-912.3,true],[656.85,-912.7,true],[656.85,-902.66,true],
    [656.85,-893.1,true],[679.75,-892.92,true],[691,-892.83]],
  min:87.8,max:88,limit:.115
}).catch(e=>{console.error(e);process.exitCode=1});
