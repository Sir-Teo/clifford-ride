const runs=[[519.04,-572.29,-536.35],[518.73,-530.53,-495.83],[518.94,-490.03,-455.23],[519.72,-449.42,-414.75]]
const path=runs.flatMap(([x,z,Z])=>[[x,z],[x,Z,true]]);
require('./check-walk.cjs')({start:[519.04,-575.1,0],bookmark:'bike/519.04/-575.1/0',path:[...path,[519.72,-411.84,true],...path.reverse(),[519.04,-575.1,true]],min:326,max:327,limit:.14});
