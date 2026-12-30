// Sweep the upper pedestrian lane between both courts, including the
// widest passing offsets. Run with SHOTS set to an existing directory.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/721.6/-663.9/345/-7/66/4.4',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {positionOnPath}=await import('./campus-life.js');
    const {plazaLevel}=await import('./mingwang-site.js');
    const {life,blocked,clearFoot,surf,R}=ride;
    const group=life.estate.filter(o=>o.path.area==='mingwangCourts');
    const pair=group.filter(o=>o.chat),faults=[];
    let gap=Infinity;
    for(const {path} of group){
      const n=path.speed?720:1;
      for(let i=0;i<n;i++){
        const {x,z,h}=path.speed?positionOnPath(path,i*2*path.half/n/path.speed,{}):path;
        for(const u of path.speed?[-path.dodge,0,path.dodge]:[0]){
          const X=x+u*Math.cos(h),Z=z-u*Math.sin(h);
          if(blocked(X,Z)||!clearFoot(X,Z,.34)||Math.abs(surf(X,Z)-plazaLevel)>.02)
            faults.push([X,Z,surf(X,Z)]);
          if(path.speed)for(const {path:a} of pair)gap=Math.min(gap,Math.hypot(X-a.x,Z-a.z));
        }
      }
    }
    for(let i=0;i<12;i++)ride.tick(.05);
    ride.render();
    return {count:group.length,talk:pair.length,gap,faults:faults.length,first:faults[0],last:faults.at(-1),
      shown:group.filter(o=>o.visible).length,calls:R.info.render.calls,triangles:R.info.render.triangles,
      gl:R.getContext().getError()};
  });
  console.log(q,result);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/mingwang-'+q+'.png'});
  assert.equal(result.count,3);
  assert.equal(result.talk,2);
  assert.ok(result.gap>1.5);
  assert.equal(result.faults,0);
  assert.equal(result.shown,3);
  assert.equal(result.gl,0);
}]);
