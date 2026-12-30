// Both curves, the two straight sections and the outer sidestep positions.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/292.95/-743.33/45/-3/65/1.83',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {positionOnPath}=await import('./campus-life.js');
    const {westCourtLift}=await import('./wonderland-west-plan.js');
    const {life,blocked,clearFoot,surf,R}=ride;
    const group=life.estate.filter(o=>o.path.area==='gateThree');
    if(group.length!==2)throw Error('Missing Gate 3 pair');
    const {half,speed}=group[0].path;
    const faults=[];
    let minGap=Infinity;
    for(let i=0;i<640;i++){
      const [a,b]=group.map(({path})=>{
        const {x,z,h}=positionOnPath(path,i*2*half/speed/640,{});
        return [-path.dodge,0,path.dodge].map(d=>{
          const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
          if(X<292.7||blocked(X,Z)||!clearFoot(X,Z,.35)||westCourtLift(X,Z)!==path.lift)
            faults.push([X,Z]);
          return [X,Z];
        });
      });
      for(const [x,z]of a)for(const [u,v]of b)minGap=Math.min(minGap,Math.hypot(x-u,z-v));
    }
    for(let i=0;i<8;i++)ride.tick(.05);
    ride.render();
    return {minGap,faults:faults.length,first:faults[0],last:faults.at(-1),
      shown:group.filter(o=>o.visible).length,foot:group.map(o=>o.ground-surf(o.x,o.z)),
      calls:R.info.render.calls,triangles:R.info.render.triangles,gl:R.getContext().getError()};
  });
  console.log(q,result);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/gate-three-'+q+'.png'});
  assert.equal(result.faults,0);
  assert.equal(result.shown,2);
  assert.ok(result.minGap>.8);
  assert.ok(result.foot.every(h=>Math.abs(h)<.01));
  assert.equal(result.gl,0);
}]);
