// Two-way approaches beside the lake. Tick counts at 20 Hz give the
// straight lead, signed full-lock turn and straight run before braking.
const spaces=[
  [338.2,925.9,19,16,-37,14],
  [141.6,912.6,19,18,27,14],
  [636.9,679.5,19,14,32,14],
  [557.7,554,624,14,-32,14],
  [614.6,655.2,624,14,-22,14],
  [573.37,836.02,5,14,-32,25]
];
const check=require('./aisle-fixture.cjs')('lake',spaces.map(([x,z,id,lead,turn,roll])=>
  [id,x,z,[[lead,.2,0],[Math.abs(turn),.2,Math.sign(turn)],[roll,.2,0],[12,0,0]]]));
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/338.5/919.2/181/-12/68/1.77',[check]);
