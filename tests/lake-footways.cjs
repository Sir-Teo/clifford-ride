// Exercise the moving rig on both sides of the lake bends and at the
// 海晴居 exit. Retry a section when the follower chooses a side street.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/238/826/0',[async(p,q)=>{
  const trips=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {life,blocked,clearFoot,render,R}=ride;
    const o=life.people[3],runs=[];
    life.people.splice(0,life.people.length,o);
    for(const [i,a,b] of [[5,360,614],[620,6,57],[620,274,375],[621,390,470],[461,6,40],[461,220,282]])
    for(const side of [-1,1])for(const dir of [-1,1])for(const speed of [.96,1.45]){
      const r=roads[i],start=dir===1?a:b,end=dir===1?b:a;
      for(let attempt=0;attempt<12;attempt++){
        Object.assign(o,{r,d:start,dir,side,sp:speed,v:speed,x:null,wall:0,out:0,plan:null,cross:null});
        let steps=0;
        while(++steps<6000){
          const [x,z,u,v]=at(r,o.d),X=o.x,Z=o.z;
          life.update(.05,x+v*side*5,z-u*side*5,true,99,null);
          if(!o.r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
            X!=null&&Math.hypot(o.x-X,o.z-Z)>.101)throw Error('Walk '+[i,side,dir,speed,o.d,o.x,o.z]);
          if(o.r!==r)break;
          if((o.d-end)*dir>=0)break;
        }
        if(o.r!==r)continue;
        if(steps===6000)throw Error('Incomplete '+[i,steps]);
        runs.push(steps);
        break;
      }
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return runs;
  });
  assert.equal(trips.length,48);
  console.log(q,trips.length,trips.reduce((a,b)=>a+b,0));
}],false);
