// Follow the entrance path and cross the full garden bridge on foot.
const assert=require('node:assert/strict');
const [bridge,west,east,south]=require('../data/map.json').walks.filter(r=>r.huoli).map(r=>r.p);
require('./drive-fixture.cjs')('bike/42/-597.75/0',[async(page,quality)=>{
  const result=await page.evaluate(([bridge,west,east,south])=>{
    const {player:b,key,tick,render,R,clearFoot,blocked}=ride;
    let distance=0,step=0;
    function go(x,z){
      key.w=key.shift=1;
      for(let i=0;i<140;i++){
        const d=Math.hypot(x-b.x,z-b.z);
        if(d<.01)return;
        b.h=Math.atan2(x-b.x,b.z-z);
        const {x:X,z:Z,y}=b;
        tick(Math.min(.05,d/7.1));
        if(!clearFoot(b.x,b.z,.285)||blocked(b.x,b.z))throw Error('Blocked '+[b.x,b.z]);
        step=Math.max(step,Math.abs(y-b.y));distance+=Math.hypot(X-b.x,Z-b.z);
      }
      throw Error('Stuck '+[b.x,b.z,x,z]);
    }
    let mid;
    for(const [x,z] of bridge){
      go(x,z);
      if(z===-701){
        render();
        mid=[R.info.render.calls,R.info.render.triangles];
      }
    }
    // Return to the roundabout and check all three side paths.
    for(const point of bridge.slice(4,-1).reverse())go(...point);
    for(const point of west.slice().reverse())go(...point);
    for(const point of [...west.slice(0,2),...south,...east,...east.slice().reverse(),...bridge.slice(0,2).reverse()])go(...point);
    key.w=key.shift=0;render();
    return {distance,step,mid,gl:R.getContext().getError()};
  },[bridge,west,east,south]);
  console.log(quality,result);
  assert.ok(result.distance>330&&result.step<.19&&result.mid[1]>0&&!result.gl);
}]);
