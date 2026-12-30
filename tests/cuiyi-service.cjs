// From the covered car on 580, visit the lawn along path 577, then
// return to the footway and continue past the second condenser wall.
const assert=require('node:assert/strict');
async function check(page,quality){
  const result=await page.evaluate(()=>{
    const {player:b,tick,key,render,R,S,clearFoot}=ride;
    const walk=S.getObjectByName('Walker');
    let distance=0,step=0;
    for(const [x,z] of [[93.3,-395],[93.3,-403.1],[89,-403.4],[82,-402.5],
      [89,-403.4],[93.3,-403.1],[93.3,-415],[93.3,-392]]){
      key.w=key.shift=1;
      const length=Math.hypot(x-b.x,z-b.z);
      for(let i=0;i<Math.ceil(length/.27)+20;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.02)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        const y=b.y;
        tick(Math.min(.05,d/5.4));
        step=Math.max(step,Math.abs(b.y-y));
      }
      if(Math.hypot(x-b.x,z-b.z)>.02||!clearFoot(b.x,b.z,.25))throw Error('Blocked '+[b.x,b.z,x,z]);
      distance+=length;
      key.w=key.shift=0;
      render();
      if(R.getContext().getError()||!walk||walk!==S.getObjectByName('Walker'))throw Error('Render failure');
    }
    return {distance,step};
  });
  console.log(quality,result);
  assert.ok(result.distance>65&&result.step<.2);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/93.3/-392/0',[check]);
