// Cross the approach from the west, climb the cascade, turn behind the screen and return.
const assert=require('node:assert/strict');
async function check(page,quality){
  const result=await page.evaluate(()=>{
    const {player:b,tick,key,render,R,S,clearFoot}=ride;
    const walk=S.getObjectByName('Walker');
    let distance=0,step=0;
    for(const [x,z] of [[111.3,-12.45],[111.3,-5.16],[127,-5.16],[127,-14.56],[127,-5.16],[111.3,-5.16],[111.3,-12.45],[105.35,-12.45]]){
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
      if(x===127&&Math.abs(b.y-30.84)>.05)throw Error("Wrong landing "+b.y);
      distance+=length;
      key.w=key.shift=0;
      render();
      if(R.getContext().getError()||!walk||walk!==S.getObjectByName('Walker'))throw Error('Render failure');
    }
    return {distance,step};
  });
  console.log(quality,result);
  assert.ok(result.distance>76&&result.step<.2);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/105.35/-12.45/1.57',[check],false);
