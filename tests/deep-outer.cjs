// The two east-facing vehicles pull forward into the paved aisle.
// Follow west-yard-drive.cjs through the striped posts, then turn west.
// The rear space needs another 73 ticks to reach the same turning point.
function forward(z,aisle){
  const moves=[[21,0],[47,-1],[aisle,0],[27,-1],[11,0],[27,1],[73,0],[47,-1],[21,0]];
  return [20,-998,z,[...moves.map(([ticks,steer])=>[ticks,.16,steer]),[14,0,0]]];
}
// The west-facing car backs out. Straighten between the posts before
// turning across the ridge into the westbound lane.
const reverse=[[-79,1],[48,-1],[79,0],[37,.245],[37,-1]];
const check=require('./aisle-fixture.cjs')('outer courts',[
  forward(-20.82,55),
  [20,-998,-18.03,reverse.flatMap(([n,s])=>[[Math.abs(n),n>0?.2:-.59375,s],[12,0,s],[5,0,0]])],
  forward(-9.66,128)
]);
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-836/12/0',[check]);
