// Enter the brick court from 681, follow the footpath behind the
// west apartments and return past the south side of the island.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/397.5/158/0',[async(page,quality)=>{
  const result=await page.evaluate(()=>{
    const {player:b,key,tick,render,R,clearFoot,blocked}=ride;
    if(!blocked(382.7,143.35))throw Error('Open roof interior');
    for(const t of [...ride.by[4].a,...ride.finds.list.filter(p=>p.home)])
      if(t.x>=377.6&&t.x<=387.8&&t.z>=138.45&&t.z<=148.26)throw Error('Hidden object');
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
    for(const [x,z] of [[392,158],[392,150.4],[380,150.4],[372.4,150.4],
      [372.4,137.6],[372.4,159.83],[380,159.83],[380,171],[392,171],[397.5,171],[397.5,158]])go(x,z);
    key.w=key.shift=0;render();
    return {distance,step,gl:R.getContext().getError(),wall:!clearFoot(382.7,148.4,.3)};
  });
  console.log(quality,result);
  assert.ok(result.distance>110&&result.step<.19&&result.wall&&!result.gl);
}]);
