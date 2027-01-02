// Start on the private drive, inspect the signs, enter the ramp and return.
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
    const {garagePoint}=await import('./yihu-garage-plan.js');
    const {drive}=await import('./yihu-link-plan.js');
    const sign=drive.point(29.7,4.42);
    go(641,737);go(...drive.point(9,0));go(...drive.point(9,3.6));
    inspect(...drive.point(9.071,6.372));
    go(...drive.point(9,0));go(641,737);inspect(...sign);
    go(...drive.point(30,0));go(...drive.point(37,0));inspect(...sign);
    go(...drive.point(30,0));go(641,737);
    go(...garagePoint(0,.25));go(...garagePoint(0,26.5));inspect(...garagePoint(0,28));
    go(...garagePoint(0,.25));go(641,737);inspect(...sign);
    return {distance,step,frames};
  },!!process.env.SHOTS);
  for(const [i,r] of result.frames.entries()){
    if(r.photo)require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+i+'.jpg',Buffer.from(r.photo.split(',')[1],'base64'));
    delete r.photo;
  }
  console.log(quality,result);
  assert.ok(result.distance>127&&result.step<.19);
}
require('./drive-fixture.cjs')('bike/641/737/1.57',[check]);
