// Inspect the live wall, building and prop indices across all three districts.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/870.17/-208.344/3.14159',[async(p,quality)=>{
  const result=await p.evaluate(async()=>{
    const {D}=await import('./world.js');
    const {bquGate}=await import('./bqu-gardens.js');
    const {cquGate}=await import('./cqu-gardens.js');
    const {blocked,clearFoot}=ride;
    const issues=[];
    let samples=0;
    for(const district of ['aqu','bqu','cqu']){
      const gate=district==='cqu'?cquGate:bquGate;
      for(const s of D[district].sites){
        const {u=0,v}=gate(s),x=s.x+u;
        for(let i=0;i<15;i++){
          const z=s.z+s.slope*u+s.side*(v+.3-.08*i);
          samples++;
          if(blocked(x,z)||!clearFoot(x,z,.38)){
            issues.push({district,index:s.index,x,z});
            break;
          }
        }
      }
    }
    return {issues,samples};
  });
  assert.deepEqual(result.issues,[]);
  assert.equal(result.samples,15*(1035+738+590));
  console.log(quality,result.samples,'clear gate samples');
}]);
