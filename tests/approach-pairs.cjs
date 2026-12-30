// Exercise the actual roadside walkers, including their first reactive
// sidestep when the observer is on the same edge of the divided avenue.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-130/-855/0',[async(p,quality)=>{
  const result=await p.evaluate(async()=>{
    const {at,roads}=await import('./world.js'),{blocked,clearFoot,life}=ride;
    const people=life.people.splice(0);
    let samples=0;
    for(const [id,a,b] of [[8,135,147],[9,955,961],[48,5,25],[576,147,152]]){
      const r=roads[id];
      for(const side of [-1,1])for(const dir of [-1,1])for(const chat of [false,true]){
        const group=chat?people.slice(0,2):[people[3]];
        life.people.splice(0,life.people.length,...group);
        for(let k=a*20;k<=b*20;k++){
          const d=k/20,[x,z,u,v]=at(r,d);
          for(const o of group)Object.assign(o,{r,d,dir,side,x:null,wall:0,out:0,plan:null,cross:null,sp:0,v:0});
          life.update(.05,x+v*side*8,z-u*side*8,true,99,null);
          for(const o of group){
            if(o.r!==r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32))
              throw Error('Edge '+[id,d,side,dir,chat,o.x,o.z]);
            samples++;
          }
        }
      }
    }
    return samples;
  });
  console.log(quality,result);
  assert.equal(result,10368);
}]);
