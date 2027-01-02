// Check the exact packed polylines with the same startup and movement
// code as a #bike link. snap() selects the deck above the school garage.
const assert=require('node:assert/strict');
const paths=require('../data/map.json').walks.filter(r=>r.campus);
require('./drive-fixture.cjs')('bike/247/-303.23/1.57',[async(page,quality)=>{
  const result=await page.evaluate(paths=>{
    const {player:b,key,tick,render,R,safeStart,snap,clearFoot,blocked}=ride;
    let distance=0,samples=0,step=0,cornerStep=0,cornerSamples=0;
    const corner=(campus,x,z)=>campus==='xueyuan'&&x>244&&z>=54&&z<=95.1;
    const landing=(x,z,h,campus)=>{
      // A link can retain its coordinates even when a bin or tree
      // would push the walker sideways on the first movement step.
      if((campus==='fuyin'||campus==='hongfu')&&(blocked(x,z)||!clearFoot(x,z,.31)))
        throw Error(campus+' path obstructed at '+[x,z]);
      if(corner(campus,x,z)){
        if(blocked(x,z)||!clearFoot(x,z,.31))throw Error('College Road obstruction '+[x,z]);
        cornerSamples++;
      }
      const p=safeStart({x,z,h},true);
      if(Math.hypot(x-p.x,z-p.z)>.01)throw Error('Campus landing moved at '+[x,z]);
      samples++;
      return p;
    };
    for(const {campus,p,w} of paths){
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i-1],[X,Z]=p[i],dx=X-x,dz=Z-z;
        const length=Math.hypot(dx,dz),n=Math.ceil(length/.1),h=Math.atan2(dx,-dz);
        for(let j=0;j<=n;j++)for(const offset of [-w/2,0,w/2])
          landing(x+j*dx/n+offset*dz/length,z+j*dz/n-offset*dx/length,h,campus);
      }
      Object.assign(b,landing(...p[0],0));snap();
      key.w=key.shift=1;
      for(const [x,z] of [...p.slice(1),...p.slice(0,-1).reverse()]){
        for(let j=0;j<600;j++){
          const {x:u,z:v,y}=b,d=Math.hypot(x-u,z-v);
          if(d<.005)break;
          b.h=Math.atan2(x-u,v-z);
          tick(Math.min(.05,d/7.1));
          const move=Math.hypot(b.x-u,b.z-v);
          if(move<.00001||move>.28||j===599)throw Error(campus+' stopped at '+[u,v]+' toward '+[x,z]);
          distance+=move;
          if(corner(campus,u,v))cornerStep=Math.max(cornerStep,Math.abs(b.y-y));
          step=Math.max(step,Math.abs(b.y-y));
        }
      }
      key.w=key.shift=0;tick(.05);
    }
    render();
    return {distance,samples,step,cornerStep,cornerSamples,gl:R.getContext().getError()};
  },paths);
  console.log(quality,result);
  assert.ok(result.distance>13400&&result.samples>202000&&result.step<.22);
  assert.ok(result.cornerSamples>1200&&result.cornerStep<.15);
  assert.equal(result.gl,0);
}]);
