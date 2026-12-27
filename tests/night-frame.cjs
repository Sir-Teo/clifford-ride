// Save a second frame in the same pose. Restore daylight before checking
// the next stretch of the route. The UI's time change also updates the sky.
const assert=require('node:assert/strict');
const {writeFileSync}=require('node:fs');
const {join}=require('node:path');

module.exports=async function nightFrame(page,quality,id){
  const dir=process.env.RIDE_PROOF;
  if(!dir)return;
  const {frame,error,intensity}=await page.evaluate(()=>{
    const {R,S}=ride;
    ride.setTime(2);
    ride.tick(.001);
    ride.render();
    const frame=R.domElement.toDataURL().split(',')[1];
    const intensity=S.children.find(o=>o.isDirectionalLight).intensity;
    const error=R.getContext().getError();
    ride.setTime(0);
    ride.tick(.001);
    return {frame,error,intensity};
  });
  assert.ok(intensity<1&&frame.length>1000,id);
  assert.equal(error,0,id);
  writeFileSync(join(dir,quality+'-'+id+'-night.png'),Buffer.from(frame,'base64'));
};
