// Follow the entrance path and cross the full garden bridge on foot.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/42/-603/0',[async(page,quality)=>{
  const result=await page.evaluate(async()=>{
    const {player:b,key,tick,render,R,clearFoot,blocked}=ride;
    const {huoliMap}=await import('./huoli-lake.js');
    let distance=0,step=0;
    function go(x,z){
      key.w=key.shift=1;
      for(let i=0;i<140;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.01)return;
        b.h=Math.atan2(x-b.x,b.z-z);
        const {x:X,z:Z,y}=b;
        tick(Math.min(.05,d/5.4));
        if(!clearFoot(b.x,b.z,.285)||blocked(b.x,b.z))throw Error('Blocked '+[b.x,b.z]);
        step=Math.max(step,Math.abs(y-b.y));distance+=Math.hypot(X-b.x,Z-b.z);
      }
      throw Error('Stuck '+[b.x,b.z,x,z]);
    }
    let mid;
    for(const [x,z] of [[42,-603],[42,-613],[45,-622],[45,-629],[42,-633],[37,-637],
      ...huoliMap.tracks.map(([p])=>p),[34,-737]]){
      go(x,z);
      if(z===-701){
        render();
        mid=[R.info.render.calls,R.info.render.triangles];
      }
    }
    key.w=key.shift=0;render();
    return {distance,step,mid,gl:R.getContext().getError()};
  });
  console.log(quality,result);
  assert.ok(result.distance>134&&result.step<.19&&result.mid[1]>0&&!result.gl);
}]);
