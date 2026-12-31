// Include the angled parked cars, shrubs and building footprints in the
// clearance check from the street side of each hinge to the closed stair door.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/84.46/813.627/0',[async(p,q)=>{
  const report=await p.evaluate(async()=>{
    const {D}=await import('./world.js');
    const {hujingGate}=await import('./hujing-gardens.js');
    const {blocked,clearFoot}=ride;
    const issues=[];
    for(const s of D.hujing.sites){
      const {v}=hujingGate(s);
      // Stop 40 cm in front of the wall at 8.22 m. On First Street
      // the leaf tip is only 26 cm from the door, inside a body radius.
      const radius=.38;
      if(clearFoot(s.x,s.z+s.side*8.48,radius)&&!blocked(s.x,s.z+s.side*8.48))
        issues.push([s.index,'missing front wall']);
      for(let i=0;i<16;i++){
        const z=s.z+s.side*(v+.36+(8.62-v-.36)*i/15);
        if(blocked(s.x,z)||!clearFoot(s.x,z,radius)){
          issues.push([s.index,s.x,z]);
          break;
        }
      }
    }
    return {count:D.hujing.sites.length,issues};
  });
  console.log(q,report);
  assert.equal(report.count,366);
  assert.deepEqual(report.issues,[]);
}]);
