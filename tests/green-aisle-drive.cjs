// Four departures on roads 4, 620 and 675. Each stage is [50 ms ticks, throttle, steer].
// Collision stays on. Parked cars are solid while moving traffic is paused.
const check=require('./aisle-fixture.cjs')('green',[
  [4,275.92,98.898,[[20,-.59375,0],[37,-.59375,-1],[16,-.59375,0],[12,0,0]]],
  [4,720.205,75.816,[[13,-.59375,1],[12,0,1],[20,.2,1],[22,.2,0],[25,.2,1],[15,.2,0],[12,0,0]]],
  [675,314.45,264.728,[[24,-.59375,0],[9,-.59375,1],[25,-.59375,0],[13,0,0]]],
  [620,266.04,362.054,[[12,.2,0],[21,.2,1],[23,.2,-1],[10,.2,0],[12,0,0]]]
]);
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/277/89/0',[check],true,4);
