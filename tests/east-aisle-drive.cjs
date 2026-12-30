// Leave the one-way service lane off 市广路, the 福华二十一街 bend,
// and the loading spaces behind the shop on 福华十八街. Each stage
// is [50 ms ticks, throttle, steer]. Zero throttle brakes.
const reverse=-.59375;
const bays=[
  [440,872.2,-937.3,[[10,reverse,0],[25,reverse,-1],[22,reverse,0]]],
  [440,882.4,-933.4,[[10,reverse,0],[25,reverse,-1],[22,reverse,0]]],
  [706,1285,160.3,[[10,reverse,0],[31,reverse,1],[16,reverse,0]]],
  [706,1281.7,163.3,[[10,reverse,0],[37,reverse,1],[25,reverse,0]]],
  [709,1137.2,40.7,[[21,.2,1],[29,.2,-1],[9,.2,0]]],
  [709,1148.4,40.7,[[15,reverse,-1],[27,reverse,1],[6,reverse,0]]]
];
const check=require('./aisle-fixture.cjs')('east',bays.map(([id,x,z,plan])=>
  [id,x,z,[...plan,[12,0,0]]]));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/1141.9/36.3/3.75',[check],true,6);
