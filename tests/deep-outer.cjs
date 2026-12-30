// Each move is [signed ticks, steering] at 20 Hz, negative for reverse.
// Brake to a stop and straighten the wheels between moves.
const spaces=[
  [20,-1078.25,115.785,[[30,-0.5],[30,-1],[62,0],[62,0],[62,0],[47,-1]]],
  [20,-1075.35,116.286,[[30,0],[19,-1],[-13,0],[30,-1],[62,0],[47,0],[30,1],[62,-1],[-62,1],[-30,1]]],
  [20,-998,-20.82,[[-62,-1],[62,1],[62,0],[30,1],[62,-1],[-13,1]]],
  [20,-998,-18.03,[[-79,1],[48,-1],[79,0],[48,0],[29,-1]]],
  [20,-998,-9.66,[[-79,0],[-79,-1],[79,1],[79,-1],[79,1],[-9,1],[79,-1]]],
  [20,-623.504,896.4,[[47,1],[-62,0],[-62,-1],[-62,1],[-13,1],[62,-1],[47,1],[47,-1],[30,-0.5]]],
];
const check=require('./aisle-fixture.cjs')('outer courts',spaces.map(([id,x,z,moves])=>
  [id,x,z,moves.flatMap(([n,s])=>[[Math.abs(n),n>0 ? .2 : -.59375,s],[12,0,s],[5,0,0]])]));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-836/12/0',[check]);
