const assert=require('node:assert/strict');
// From each marked row position, follow the diagonal bend and the
// straight east wall. Turn under the gallery and leave via the grille.
const forward=(ticks,steer=0)=>[ticks,.2,steer],brake=[12,0,0];
const pull=[forward(16),forward(40,-.94046),forward(4)];
const back=[[4,-.59375,0],[40,-.59375,-1],[4,-.59375,0],brake];
const bays=[
  [1034.4,pull,169,75,310,237],
  [1037.13,back,211,85,304,238],
  [1042.59,back,182,86,304,237],
  [1045.32,pull,112,74,310,238],
  [1053.51,back,125,85,305,237],
  [1058.97,back,96,85,305,238],
  [1061.7,pull,26,74,310,237],
  [1067.16,back,53,85,305,238]
].map(([x,start,row,bend,wing,gallery])=>[705,x,335.95,[
  ...start,forward(row),forward(22,start===pull?-.869004:-.857255),forward(4+bend),
  forward(22,-.869004),forward(4+wing),forward(40,.94046),forward(4+gallery),
  forward(23,.888221),forward(16),forward(23,-.88822),forward(82),
  forward(40,-.94046),forward(72),brake
]]);
const drive=require('./aisle-fixture.cjs')('Yuxian',bays);
async function check(p,quality){
  const pass=await p.evaluate(()=>{
    const {clearFoot,blocked}=ride;
    const walk=(x,z)=>clearFoot(x,z,.3)&&!blocked(x,z);
    return [
      walk(1088,275.51),walk(1116,261.5),walk(1147.95,266.65),
      walk(1085.69,275.51),walk(1146.1,263.28),walk(1147.95,272.52),
      walk(1151,275.62)
    ];
  });
  assert.deepEqual(pass,[true,true,true,false,false,false,false]);
  await drive(p,quality);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/1057/341/1.57',[check],true,bays.length);
