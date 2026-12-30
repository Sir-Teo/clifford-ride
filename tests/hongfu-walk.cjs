// Exercise smoothing past the school kiosk and back from the median nose.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/236/-590/0',[async(p,q)=>{
  const trips=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {life,blocked,clearFoot,render,R}=ride;
    const o=life.people[3],runs=[];
    life.people.splice(0,life.people.length,o);
    for(const [i,start,end,side] of [[11,39,125,1],[11,125,39,1],[282,6,270,1],
      [282,270,6,1],[332,85,335,1],[332,335,85,1],[332,61,55,-1]]){
      const r=roads[i],dir=side<0?1:Math.sign(end-start);
      // At a junction the live follower can turn off the route. Check
      // the first step onto the branch, then run the through trip again.
      for(let attempt=0;attempt<12;attempt++){
        Object.assign(o,{r,d:start,dir,side,sp:1.25,v:1.25,x:null,wall:0,out:0,plan:null,cross:null});
        let steps=0,peak=start;
        while(++steps<4800){
          const [x,z,u,v]=at(r,o.d),X=o.x,Z=o.z;
          life.update(.05,x+v*side*5,z-u*side*5,true,99,null);
          if(!o.r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
            X!=null&&Math.hypot(o.x-X,o.z-Z)>.101)throw Error('Walk '+[i,dir,o.d,o.x,o.z]);
          if(o.r!==r)break;
          peak=Math.max(peak,o.d);
          if(o.side!==side)throw Error('Changed pavement');
          if((o.d-end)*(end-start)>=0)break;
        }
        if(o.r!==r)continue;
        if(steps===4800||side<0&&!(peak>=72&&peak<72.1))throw Error('Incomplete '+[i,steps,peak]);
        runs.push(steps);
        break;
      }
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return runs;
  });
  assert.equal(trips.length,7);
  console.log(q,trips);
}],false);
