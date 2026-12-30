// Exercise the registered shop visitors against real contacts and surface heights.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('haojing',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {positionOnPath}=await import('./campus-life.js');
    const {shopPaving}=await import('./hujing-forecourt.js');
    const {ground}=await import('./world.js');
    const {life,clearFoot,surf}=ride;
    const paths=life.estate.filter(o=>o.path.area.startsWith('hujing')).map(o=>o.path);
    const pick=area=>paths.find(o=>o.area===area);
    const route=pick('hujingShop');
    let error=0;
    for(const path of paths){
      if(!path.day||!clearFoot(path.x,path.z,.32))throw Error('Obstructed '+path.area);
    }
    for(let i=0;i<540;i++){
      const {x,z,h}=positionOnPath(route,i*2*route.half/540/route.speed,{});
      for(const step of [-route.dodge,0,route.dodge]){
        const u=x+step*Math.cos(h),v=z-step*Math.sin(h),pad=shopPaving(u,v);
        if(!pad||!clearFoot(u,v,.32))throw Error('Blocked at '+[u,v]);
        error=Math.max(error,Math.abs(surf(u,v)-ground(u,v)-pad));
      }
    }
    const notice=pick('hujingNotice'),terminal=pick('hujingTerminal');
    return {error,readers:[notice,terminal].map(({x,z,h})=>[x+Math.sin(h)*.75,z+Math.cos(h)*.75])};
  });
  console.log(q,result);
  assert.ok(result.error<.015);
  for(const [[x,z],u,v] of [[result.readers[0],-79.78,125],[result.readers[1],-68.04,121.28]])
    assert.ok(Math.hypot(x-u,z-v)<.1);
}],false);
