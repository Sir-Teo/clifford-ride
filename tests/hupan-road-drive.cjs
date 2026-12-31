// Cross both ends of the patterned lane in one run. Keep the street
// empty of moving traffic so any stop comes from the road or parked cars.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('drive/165.68/864/-0.000768',[async(p,quality)=>{
  const result=await p.evaluate(async wet=>{
    const {player:b,key,tick,driving,R,veh}=ride;
    const {laneX}=await import('./hupan-site.js');
    if(wet){ride.setTime(2);ride.setRain(true)}
    for(const car of veh)car.x=null;
    const start=b.z,offset=b.x-laneX(b.z);
    let maxStep=0,drift=0;
    const frames=[];
    for(const target of [860,698,532,443,353]){
      for(let i=0;b.z>target&&i<1200;i++){
        const y=b.y;
        key.w=b.v<8;
        tick(.05);
        maxStep=Math.max(maxStep,Math.abs(b.y-y));
        drift=Math.max(drift,Math.abs(b.x-laneX(b.z)-offset));
      }
      ride.render();
      frames.push([b.x,b.z,b.on?.r.i,R.getContext().getError()]);
    }
    key.w=false;
    return {active:driving.active,start,maxStep,drift,frames};
  },quality==='compact');
  console.log(quality,result);
  assert.ok(result.active&&result.start>861.1&&result.maxStep<.04&&result.drift<.01);
  assert.ok(result.frames.at(-1)[1]<354.1);
  assert.ok(result.frames.every(([,,road,error])=>road===10&&!error));
}]);
