// Start at the Food Street Gate 3 Walk button and cross 学院路 in both directions.
const path=[
  [259.2,-748.6],[232.1,-748.6],[232.1,-759.45],[225,-759.45],
  [218,-759.45],[213.1,-759.45],[213.1,-747.25],[213.1,-732.2],
  [213.1,-728.35],[208.38,-728.35],[208.41,-732],[208.87,-739.6],
  [209.14,-749.01],[204.3,-749.01]
];
require('./check-walk.cjs')({min:236,max:238,
  path:[...path.slice(1),...path.slice(0,-1).reverse()].map(([x,z])=>
    [x,z,x===218||x===208.87||x===232.1&&z===-748.6])
}).catch(e=>{console.error(e);process.exitCode=1});
