const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-8/861.32/1.57',[async(p,q)=>{
  const count=await p.evaluate(async()=>{
    const {positionOnPath}=await import('./campus-life.js');
    const {southBayDrive,southBayLift}=await import('./lakeview-south.js');
    const {life,blocked,clearFoot,render,R}=ride;
    const visitors=life.estate.filter(o=>o.path.area==='southBayWalk');
    if(visitors.length!==3)throw Error('Missing walkers');
    let samples=0;
    for(const {path} of visitors)for(let t=0;t<2*path.half/path.speed;t+=.05){
      const {x,z,h}=positionOnPath(path,t,{});
      for(const d of [-path.dodge,0,path.dodge]){
        const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
        if(blocked(X,Z)||!clearFoot(X,Z,.32)||southBayDrive(X,Z)||southBayLift(X,Z)!==path.lift)
          throw Error('Parking walk '+[X,Z]);
        samples++;
      }
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return samples;
  });
  assert.ok(count>13800);
  console.log(q,count);
}],false);
