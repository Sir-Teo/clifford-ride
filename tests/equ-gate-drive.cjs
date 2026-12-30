// Parked bays on the two streets either side of the pedestrian gate.
const check=require('./aisle-fixture.cjs')('E gate',[
  [681,392.1695,207.66,[[18,.2,0],[38,.2,1],[17,.2,0],[10,0,0]]],
  [9,413,229.8,[[12,0,-1],[20,.2,-1],[22,.2,1],[24,.2,0],[10,0,0]]]
]);
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/397.6/217.9/0',[check],true,2);
