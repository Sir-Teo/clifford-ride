// Re-park a real fleet car on Twentieth's open edge and walk past both
// bumpers in both directions. The original parked row stays in place.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/1003/131/0',[async(p,q)=>{
  const result=await p.evaluate(async()=>{
    const {life,access,by,surf,clearFoot,blocked,render,R}=ride;
    const {at,roads}=await import('./world.js');
    const r=roads[707],o=life.people[3];
    life.people.splice(0,life.people.length,o);
    const source=by[4].a.find(t=>!t.vehicle&&t.x>880&&t.x<910&&Math.abs(t.z-135)<3);
    const [X,Z,u,v]=at(r,145),x=X+v*2.38,z=Z-u*2.38;
    const spec=access.take({parked:source,k:source.parkModel});
    access.leave({x,z,y:surf(x,z),h:Math.atan2(u,-v),pitch:0,bank:0},spec,2.4);
    if(clearFoot(x,z,.32))throw Error('Missing parked car');
    let gap=Infinity,steps=0;
    for(const dir of [-1,1]){
      Object.assign(o,{r,d:145-dir*14,dir,side:-1,sp:1.45,v:1.45,x:null,wall:0,out:0,plan:null,cross:null});
      for(let j=0;j<390;j++){
        const [a,b]=at(r,o.d),px=o.x,pz=o.z;
        life.update(.05,a-v*6,b+u*6,true,99,null);
        if(o.r!==r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
          px!=null&&Math.hypot(o.x-px,o.z-pz)>.101)throw Error('Car contact '+[dir,o.d,o.x,o.z]);
        if(Math.abs(o.d-145)<2)gap=Math.min(gap,(o.z-z)*u-(o.x-x)*v);
        steps++;
      }
      if(Math.abs((o.z-z)*u-(o.x-x)*v)>.1)throw Error('Did not return to kerb');
    }
    render();
    return {steps,gap,gl:R.getContext().getError()};
  });
  assert.equal(result.gl,0);
  assert.ok(result.gap>1.4&&result.gap<=1.51);
  console.log(q,result);
}]);
