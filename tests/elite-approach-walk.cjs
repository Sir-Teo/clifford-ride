const checkWalk=require('./check-walk.cjs');

// From D区 across 福宁路 to the blind end by the swimming court. Approach
// the closed Elite gate from the west footway, then continue to 毓贤学校.
const start=[1201.9954,170.87376,-1.574882];
const path=[
  [1171.1,172.1],[1167,167.72],[1138,167.88,true],[1164.62,167.72],
  [1164.62,188.4],[1162.56,188.4,true],[1164.62,188.4],[1164.62,211],
  [1164.62,228],[1164.5,241],[1163.3,255],[1163.3,266.65],
  [1147.95,266.65,true],[1143,266.65],[1143,261.5],[1116,261.5,true]
];
checkWalk({start,path,min:248,max:248.2}).catch(e=>{console.error(e);process.exitCode=1});
