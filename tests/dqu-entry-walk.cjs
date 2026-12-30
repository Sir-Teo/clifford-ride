// Cross from road 258 onto the walk and climb both steps of 1428.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/1102.2/-5.18/3.14',[async(p,quality)=>{
  const r=await p.evaluate(async()=>{
    const {ground}=await import('./world.js');
    const {player:b,tick,key,render,R,surf}=ride;
    const samples=[];
    for(const z of [-1.7,.81,1.55,1.86,2.34,-5.18]){
      key.w=1;
      for(let i=0;i<100&&Math.abs(b.z-z)>.03;i++){
        b.h=Math.atan2(1102.2-b.x,b.z-z);
        tick(Math.min(.05,Math.hypot(1102.2-b.x,b.z-z)/3));
      }
      key.w=0;
      for(let i=0;i<12;i++)tick(.05);
      render();
      if(R.getContext().getError())throw Error('GL');
      samples.push([b.x,b.z,b.y-ground(b.x,b.z),surf(b.x,b.z)-ground(b.x,b.z)]);
    }
    return samples;
  });
  console.log(quality,r);
  for(const [i,z] of [-1.7,.81,1.55,1.86,2.34,-5.18].entries()){
    const [x,Z,y,h]=r[i];
    assert.ok(Math.hypot(x-1102.2,Z-z)<.06);
    if(i===3||i===4){
      assert.ok(Math.abs(y-h)<.005);
      assert.ok(Math.abs(h-(i===3?.22:.38))<.045);
    }
    if(i<3)assert.ok(Math.abs(h-.055)<.001&&Math.abs(y-h)<.005);
  }
}],false);
