// Track a moving pedestrian under the truss, including the return at the refuge.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/598/-850/0',[async(p,q)=>{
  const results=await p.evaluate(async()=>{
    const {roads}=await import('./world.js');
    const {life,blocked,clearFoot,render,R}=ride;
    const r=roads[245],o=life.people[3],runs=[];
    life.people.splice(0,life.people.length,o);
    for(const side of [-1,1])for(const dir of [-1,1]){
      Object.assign(o,{r,d:dir===1?107:191,dir,side,sp:1.25,v:1.25,x:null,wall:0,out:0,plan:null,cross:null});
      let minimum=Infinity,steps=0;
      while(++steps<1750){
        const x=o.x,z=o.z;
        life.update(.05,596,-838,true,99,null);
        if(o.r!==r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
          x!=null&&Math.hypot(o.x-x,o.z-z)>.101)throw Error('Walk '+[side,dir,o.d,o.x,o.z]);
        minimum=Math.min(minimum,o.d);
        if(dir===1?o.d>=191:side===1?o.d<107:o.dir===1&&o.d>=108)break;
      }
      if(steps===1750||dir<0&&side<0&&!(minimum<105&&minimum>104.85))throw Error('Incomplete '+[steps,minimum]);
      runs.push(steps);
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return runs;
  });
  assert.equal(results.length,4);
  console.log(q,results);
}],false);
