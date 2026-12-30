// All twelve grass-block bays in order up the hill at 毓秀小学.
// [x,z,left lock,straight ticks] compensates for the individual parking
// angles. Each car turns downhill, crosses the lower hump between the
// chains and the bays, passes the raised barriers and joins 晋景路 north.
const spaces=[
  [-1095.65,112.775,1,73],
  [-1092.75,113.276,1,90],
  [-1089.85,113.778,.99,104],
  [-1081.15,115.283,.99,151],
  [-1078.25,115.785,1,166],
  [-1075.35,116.286,.98,181],
  [-1066.65,117.792,1,228],
  [-1063.75,118.293,1,244],
  [-1060.85,118.795,.99,259],
  [-1057.95,119.297,1,275],
  [-1049.25,120.802,.9875,321],
  [-1046.35,121.303,1,338]
];
const check=require('./aisle-fixture.cjs')('Yuxiu hill drive',spaces.map(([x,z,lock,run])=>
  [20,x,z,[[14,.2,0],[38,.2,-lock],[run,.2,0],[33,.2,1],[19,.2,0],[12,0,0]]]));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-1108/104/0',[check],true,12);
