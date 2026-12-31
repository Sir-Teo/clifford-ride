// On the source build, check consecutive jumps without resetting the HUD.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/329.71/835.55/1.57',[async(p,quality)=>{
  const results=await p.evaluate(async()=>{
    const {player:b,land,tick,render,R}=ride;
    const checks=[];
    for(const [x,z,label] of [
      [332.71,835.55],[351.327,392.461,'North shore shelter'],
      [353.463,842.4,'Sand volleyball'],[536.085,786.648,'Boat slips'],
      [555.568,810.238,'East shore walk'],[550.2,697.8,'East bank pavilion'],
      [555.37,693.97,'East shore walk'],[276.173,714.565,'West shore walk']
    ]){
      land(x,z,0);
      for(let j=0;j<46;j++)tick(.05);
      checks.push({label,street:document.querySelector('#street').textContent,
        zone:document.querySelector('#zone').textContent,drift:Math.hypot(b.x-x,b.z-z)});
    }
    render();
    return {checks,gl:R.getContext().getError()};
  });
  for(const {label,street,zone,drift} of results.checks){
    assert.ok(drift<.01,quality+' '+street+' drift '+drift);
    if(label)assert.deepEqual([street,zone],[label,'Clifford Lake']);
  }
  assert.equal(results.gl,0);
}]);
