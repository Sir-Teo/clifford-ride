// From the western footway between the garden piers and under each arch.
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
    for(const [a,z,Z] of [[442.7,442.2,441.45],[697.86,697.4,695.85]]){
      if(a>500)ride.hop(123,a,Math.PI/2);
      go(120.4,a);inspect(124,a-.26);go(123,a);inspect(125.8,a-2);
      go(137,z);go(144,z);go(155,Z);go(164.4,Z);inspect(125,Z);
      go(155,Z);go(144,z);go(137,z);go(123,a);
    }
    return {distance,step,frames};
  },!!process.env.SHOTS);
  for(const [i,r] of result.frames.entries()){
    if(r.photo)require('node:fs').writeFileSync(process.env.SHOTS+'/'+quality+i+'.jpg',Buffer.from(r.photo.split(',')[1],'base64'));
    delete r.photo;
  }
  console.log(quality,result);
  assert.ok(result.distance>178&&result.distance<179&&result.step<.19);
}
require('./drive-fixture.cjs')('bike/123/442.7/1.57',[check]);
