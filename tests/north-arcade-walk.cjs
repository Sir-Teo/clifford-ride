// Walk under the portal to 遇见湘, round the turn, return past 汉堡王.
const assert=require('node:assert/strict');
async function check(page,quality){
  const result=await page.evaluate(async shots=>{
    const {player:b,tick,key,render,R,S}=ride;
    const walk=S.getObjectByName('Walker');
    let distance=0,step=0;
    const frames=[];
    function inspect(x,z){
      key.w=key.shift=0;
      b.h=Math.atan2(x-b.x,b.z-z);
      for(let i=0;i<18;i++)tick(.05);
      render();render();
      const {calls,triangles}=R.info.render;
      frames.push({calls,triangles,photo:shots?R.domElement.toDataURL('image/jpeg',.9):null});
      if(R.getContext().getError()||!walk||walk!==S.getObjectByName('Walker'))throw Error('Render failure');
    }
    function go(x,z){
      key.w=key.shift=1;
      const length=Math.hypot(x-b.x,z-b.z);
      for(let i=0;i<Math.ceil(length/.27)+12;i++){
        const d=Math.hypot(x-b.x,z-b.z);if(d<.01){distance+=length;return}
        b.h=Math.atan2(x-b.x,b.z-z);const y=b.y;
        tick(Math.min(.05,d/7.1));step=Math.max(step,Math.abs(b.y-y));
      }
      throw Error('Blocked at '+[b.x,b.z]+' heading to '+[x,z]);
    }
    go(478.22,-626);go(475,-626);go(475,-649.5);inspect(470.6,-649.5);
    go(474.98,-650.65);go(472.42,-650);inspect(471,-650.8);
    go(472.42,-652.51);go(471.34,-652.58);go(469.25,-652.86);go(469.25,-656);
    go(467,-656);go(478,-656);go(481,-652.65);inspect(471,-650);
    go(484,-649.2);go(484,-642);go(478.22,-639);
    go(478.22,-616.94);
    return {distance,step,frames};
  },!!process.env.SHOTS);
  for(const [i,r] of result.frames.entries()){
    if(r.photo)require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+i+'.jpg',Buffer.from(r.photo.split(',')[1],'base64'));
    delete r.photo;
  }
  console.log(quality,result);
  assert.ok(result.distance>95&&result.step<.09);
}
require('./drive-fixture.cjs')('bike/478.22/-616.94/0',[check]);
