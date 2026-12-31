// Start on 福华十一街. Cross each gate in both directions, stopping
// inside the garden and short of the recessed stair door.
const checkWalk=require('./check-walk.cjs');
const start=[459.75,-206.94,Math.PI];
const path=[
  // Opposing stairs 290 and 271 on the two broad terraces.
  [459.75,-202,true],[459.75,-200.08,true],[459.75,-202],
  [459.733,-210,true],[459.733,-213.85,true],[459.733,-211],
  [459.75,-206.94,true,['Fuhua 11th Street','Zone C']],
  // Through the gap between groups to the narrower stair 241 on 十街.
  [469.5,-206.97],[469.5,-247.78,true],[461.36,-247.75],
  [461.36,-252.5,true],[461.36,-254.68,true],
  [461.36,-247.75,true,['Fuhua 10th Street','Zone C']]
];
checkWalk({start,bookmark:'bike/'+start.join('/'),path,min:100,max:100.2,limit:.17})
  .catch(e=>{console.error(e);process.exitCode=1});
