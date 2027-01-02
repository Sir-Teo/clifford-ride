// South apron, water station, open side of the gate and courtyard.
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
    inspect(155,-616);
    go(148.7,-609.6);inspect(147.6,-615);
    go(148.7,-612.86);inspect(149.27,-615);
    go(159.2,-610);inspect(156,-616);
    go(165.45,-611.4);inspect(166.8,-619);go(167.85,-611.2);
    go(167.85,-618.47);go(165.22,-618.47);
    go(167.85,-618.47);go(167.85,-611.2);go(159.2,-610);
    go(159.2,-623);go(155,-637);go(155,-682);go(163,-682);
    go(155,-682);go(155,-637);go(159.2,-623);go(159.2,-610);
    go(153,-606);inspect(151,-616);
    return {distance,step,frames};
  },!!process.env.SHOTS);
  for(const [i,r] of result.frames.entries()){
    if(r.photo)require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+i+'.jpg',Buffer.from(r.photo.split(',')[1],'base64'));
    delete r.photo;
  }
  console.log(quality,result);
  assert.ok(result.distance>220&&result.step<.16);
}
require('./drive-fixture.cjs')('bike/153/-606/0',[check]);
