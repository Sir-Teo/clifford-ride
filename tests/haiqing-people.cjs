// Check the full loop and both passing sides against the live garden.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/-613/183/90/-9/65/2.5',[async(p,q)=>{
  const report=await p.evaluate(async()=>{
    const {positionOnPath}=await import('./campus-life.js');
    const {gardenPaving}=await import('./haiqing-circle.js');
    const {life,clearFoot,render,R}=ride;
    const group=life.estate.filter(o=>o.path.area.startsWith('haiqing'));
    const faults=[];
    for(const {path} of group){
      for(let i=0;i<640;i++){
        const {x,z,h}=positionOnPath(path,i*2*path.half/640/path.speed,{});
        for(const step of [-path.dodge,0,path.dodge]){
          const u=x+step*Math.cos(h),v=z-step*Math.sin(h);
          if(!clearFoot(u,v,.32)||path.area==='haiqingRing'&&!gardenPaving(u,v))
            faults.push([u,v]);
        }
      }
    }
    for(let i=0;i<12;i++)ride.tick(.05);
    render();
    return {count:group.length,shown:group.filter(o=>o.visible).length,
      blocked:faults.length,first:faults[0],last:faults.at(-1),calls:R.info.render.calls,triangles:R.info.render.triangles};
  });
  console.log(q,report);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/garden-'+q+'.png'});
  assert.equal(report.count,3);
  assert.equal(report.blocked,0);
  assert.ok(report.shown>=2);
}],false);
