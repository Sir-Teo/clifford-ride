const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/396.8/-616.8/5/-6/62/1.66',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {ground:base}=await import("./world.js");
    const {life,blocked,clearFoot,surf,R}=ride;
    const group=life.estate.filter(o=>o.path.area==='menuReaders');
    for(let i=0;i<8;i++)ride.tick(.05);
    ride.render();
    const feet=group.map(({x,z,h,ground,visible})=>({x,z,h,visible,blocked:blocked(x,z),clear:clearFoot(x,z,.39),drift:ground-surf(x,z),lift:ground-base(x,z)}));
    const faults=[];
    for(let i=0;i<=280;i++){
      const x=384+i*.1,z=-617.55-(x-397)*.01;
      if(blocked(x,z)||!clearFoot(x,z,.36))faults.push(x);
    }
    return {feet,faults:faults.length,first:faults[0],last:faults.at(-1),
      calls:R.info.render.calls,triangles:R.info.render.triangles,gl:R.getContext().getError()};
  });
  console.log(q,result);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/readers-'+q+'.png'});
  assert.equal(result.feet.length,2);
  assert.equal(result.faults,0);
  for(const o of result.feet){
    assert.ok(o.visible&&!o.blocked&&o.clear&&Math.abs(o.drift)<.01&&Math.abs(o.lift-.098)<.01);
    assert.ok(Math.abs(o.x+Math.sin(o.h)*1.3-397.28)<.2);
    assert.ok(Math.abs(o.z+Math.cos(o.h)*1.3+622.39)<.16);
  }
  assert.equal(result.gl,0);
}],false);
