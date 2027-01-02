// From 353, follow 1019 and 1015, climb 1017 and return along the same lanes.
const assert=require('node:assert/strict');
async function check(page,quality){
  const result=await page.evaluate(()=>{
    const {player:b,tick,key,render,R,S,clearFoot}=ride;
    const walk=S.getObjectByName('Walker');
    let distance=0,step=0;
    for(const [x,z] of [[-753.7,-512.6],[-743.5,-470.4],[-710.9,-469.2],[-675.9,-468.5],
      [-689.45,-520.05],[-703,-571.6],[-689.45,-520.05],[-675.9,-468.5],
      [-710.9,-469.2],[-743.5,-470.4],[-753.7,-512.6],[-763.9,-554.8]]){
      key.w=key.shift=1;
      const length=Math.hypot(x-b.x,z-b.z);
      for(let i=0;i<Math.ceil(length/.27)+20;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.02)break;
        b.h=Math.atan2(x-b.x,b.z-z);
        const y=b.y;
        tick(Math.min(.05,d/7.1));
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
  assert.ok(result.distance>522&&result.step<.04);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-763.9/-554.8/0',[check]);
