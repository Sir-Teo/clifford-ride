// Check the verge, the existing pavement and the booth in the built world.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('survey/-194.25/-587.65/153/-5/72/2.05',[async(p,q)=>{
  const result=await p.evaluate(()=>{
    const {life,blocked,clearFoot,surf,R}=ride;
    const group=life.estate.filter(o=>o.path.area==='hongfuKiosk');
    const faults=[];
    let count=0,jump=0;
    function line(x,z,u,v){
      let y=surf(x,z);
      for(let i=0;i<=120;i++){
        const X=x+u*i/120,Z=z+v*i/120,h=surf(X,Z);
        if(blocked(X,Z)||!clearFoot(X,Z,.32))faults.push([X,Z]);
        jump=Math.max(jump,Math.abs(h-y));y=h;count++;
      }
    }
    line(-193.89,-587.25,0,12.15);
    line(-198.85,-587.02,9,-.995);
    // Continue east past the four columns, parallel to segment 67.
    line(-189.85,-588.015,11.5,-1.83);
    for(const {path:{x,z}} of group){
      count++;
      if(blocked(x,z)||!clearFoot(x,z,.36))faults.push([x,z]);
    }
    for(let i=0;i<8;i++)ride.tick(.05);
    ride.render();
    return {count,jump,shown:group.filter(o=>o.visible).length,
      faults:faults.length,first:faults[0],last:faults.at(-1),calls:R.info.render.calls,
      triangles:R.info.render.triangles,gl:R.getContext().getError()};
  });
  console.log(q,result);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/hongfu-'+q+'.png'});
  assert.equal(result.count,364);
  assert.equal(result.faults,0);
  assert.equal(result.shown,1);
  assert.ok(result.jump<.09);
  assert.equal(result.gl,0);
}]);
