// Cross from 绿怡南路 and climb the three treads of 1210.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/886.35/82.51/3.14',[async(p,quality)=>{
  const r=await p.evaluate(async()=>{
    const {ground}=await import('./world.js');
    const {player:b,tick,key,render,R,surf}=ride;
    const samples=[];
    for(const z of [91.9,96.2,98.1,98.36,98.68,82.51]){
      key.w=1;
      for(let i=0;i<220&&Math.abs(b.z-z)>.03;i++){
        b.h=Math.atan2(886.35-b.x,b.z-z);
        tick(Math.min(.05,Math.hypot(886.35-b.x,b.z-z)/3));
      }
      key.w=0;
      for(let i=0;i<12;i++)tick(.05);
      render();
      if(R.getContext().getError())throw Error('GL');
      samples.push([b.x,b.z,b.y,b.y-ground(b.x,b.z),surf(b.x,b.z)-ground(b.x,b.z)]);
    }
    return samples;
  });
  console.log(quality,r);
  for(const [i,z] of [91.9,96.2,98.1,98.36,98.68,82.51].entries()){
    const [x,Z,level,y,h]=r[i];
    assert.ok(Math.hypot(x-886.35,Z-z)<.06);
    if(i>=2&&i<=4){
      assert.ok(Math.abs(y-h)<.005);
      assert.ok(Math.abs(level-(31.48466+(i-1)*.16))<.005);
    }
    if(i<2)assert.ok(Math.abs(h-.055)<.001&&Math.abs(y-h)<.005);
  }
}],false);
