// Set the wheels at rest before each stroke, then stop under the same lock.
function turn(gas,...strokes){
  return strokes.flatMap(([frames,lock])=>[[12,0,lock],[frames,gas,lock],[10,0,lock]]);
}
const check=require('./aisle-fixture.cjs')('avenue and courts',[
  [8,-137.5,-36.1,turn(-.59375,[18,-1],[64,-.5])],
  [119,-190.812,51.65,turn(-.59375,[68,.5])],
  [119,-85.35,118.7,turn(.2,[80,-1],[48,1])],
  [224,-466.3,74.8,turn(.2,[88,.5],[68,.5],[68,.5])],
  [589,-105.04,-113.661,turn(-.59375,[42,0],[14,1])]
]);
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-188.24/53.38/-0.977',[check],true,5);
