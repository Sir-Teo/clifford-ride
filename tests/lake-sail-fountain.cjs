// Walk beside the basin on both paths, continuing under the sails
// before returning to the street. Use the edges closest to the rim.
const west=[372,840.72,true],east=[395,840.72,true],cross=[384.65,840.72];
require('./check-walk.cjs')({start:[384,864.28,0],bookmark:'sailwalk',
  path:[[384,855],[384.65,846],cross,west,east,cross,[384.65,833,true],
    [384,821],[384,801,true],[384,821],[384.65,833],cross,[384.65,846,true],
    [384,855],[384,864.28]],
  min:172.5,max:173,limit:.11}).catch(e=>{console.error(e);process.exitCode=1});
