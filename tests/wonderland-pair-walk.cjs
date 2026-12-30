// At street height below 24座 and 25座. Check the actual Walk action
// before moving east along the same edge of the podium.
const assert=require('node:assert/strict');

async function check(p,quality){
  const frame=await p.evaluate(()=>{
    ride.render();
    const {calls,triangles}=ride.R.info.render;
    return {calls,triangles};
  });
  if(quality==='compact')await p.tap('#bRideHere');
  else await p.click('#bRideHere');
  assert.equal(new URL(p.url()).hash,'#bike/523.000/-594.000/0.00000');
  const result=await p.evaluate(()=>{
    const {tick,key,player:b,render,clearFoot,blocked,R}=ride;
    for(let i=0;i<45;i++)tick(.05);
    if(ride.mode!=='ride'||Math.hypot(b.x-523,b.z+594)>.01||Math.abs(b.h)>.001)
      throw Error('Unexpected tower start');
    b.h=Math.PI/2;
    key.w=key.shift=1;
    let step=0;
    for(let i=0;i<70;i++){
      const y=b.y;
      tick(.05);
      if(!clearFoot(b.x,b.z,.3)||blocked(b.x,b.z))throw Error('Blocked at '+[b.x,b.z]);
      step=Math.max(step,Math.abs(y-b.y));
    }
    key.w=key.shift=0;
    render();
    return {x:b.x,z:b.z,step,gl:R.getContext().getError()};
  });
  assert.ok(result.x>541&&Math.abs(result.z+594)<.01&&result.step<.1);
  assert.equal(result.gl,0);
  console.log(quality,frame,result);
}
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('survey/523/-594/0/46/64/1.68',[check]);
