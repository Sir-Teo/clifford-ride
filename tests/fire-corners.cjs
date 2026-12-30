// Walk each approach and return, preserving the same pedestrian through
// every change of road. Stay outside the circulating lane.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-480/849/0',[async(p,q)=>{
  const results=await p.evaluate(async()=>{
    const {roads,inside,pts,D}=await import('./world.js');
    const {life,blocked,clearFoot,render,R}=ride,estate=pts(D.estate[0]);
    const o=life.people[3],fail=[],runs=[];
    life.people.splice(0,life.people.length,o);
    for(const [a,b] of [
      [[20,12,-1,-1],[646,13,-1,1]],[[645,25,1,1],[647,575,1,-1]],
      [[647,575,1,1],[224,12,-1,1]],[[649,1700,1,1],[20,12,-1,1]]
    ])for(const [from,to] of [[a,b],[b,a]])for(const speed of [.96,1.45]){
      const [i,d,dir,side]=from,[id,t,inward,edge]=to;
      Object.assign(o,{r:roads[i],d,dir,side,sp:speed,v:speed,x:null,wall:0,out:0,plan:null,cross:null});
      let min=100,max=0,ring=false;
      for(let j=0;j<800;j++){
        const X=o.x,Z=o.z;
        life.update(.05,-483,850,true,99,null);
        const r=Math.hypot(o.x+482.9,o.z-849.8);
        min=Math.min(min,r);
        if(X!=null)max=Math.max(max,Math.hypot(o.x-X,o.z-Z));
        if(o.r?.i===648)ring=true;
        if(!o.r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||!inside(estate,o.x,o.z)||r<16.8||max>.08){
          fail.push([i,id,o.r?.i,o.d,o.x,o.z,r,max]);break;
        }
        if(o.r.i===id&&(o.d-t)*inward<=0){
          if(!ring||o.side!==edge||o.dir!==-inward)throw Error('Wrong exit '+[id,o.side,o.dir]);
          runs.push({i,id,min,max});break;
        }
      }
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return {fail,runs};
  });
  console.log(q,JSON.stringify(results));
  assert.equal(results.runs.length,16);
}],false);
