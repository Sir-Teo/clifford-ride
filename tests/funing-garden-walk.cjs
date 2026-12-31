// From 福华十七街 enter the sand north of the play unit, take
// the tiled ramp up to 福宁路 and turn west onto 福华十八街.
const checkWalk=require('./check-walk.cjs');
const start=[1150.1,-5.34,Math.PI];
const out=[
  [1150.1,1.72,true],[1150.1,4.35],[1153.85,4.35,true],
  [1161.11,4.35],[1164,4.35,true],[1164.04,20],[1164.09,35.5],
  [1158,35.51,true],[1150.1,35.55,true]
];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...out,...out.slice(0,-1).reverse(),start.slice(0,2)],
  min:136,max:139,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
