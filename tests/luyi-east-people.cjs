// Sweep the west pavement with the game's walking and conversation rigs.
// Walker 3 follows the pavement past zebras without joining a crossing.
// The rider stays across the road so the only motion is the walker’s own.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/93.36/-341/3.14',[async(p,q)=>{
  const checks=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {life,blocked,clearFoot,R,render}=ride;
    const r=roads[580],people=life.people.splice(0),results=[];
    for(const dir of [1,-1])for(const chat of [false,true]){
      const group=chat?people.slice(0,2):[people[3]];
      life.people.splice(0,life.people.length,...group);
      const start=dir===1?401:681;
      for(const o of group)Object.assign(o,{r,d:start,dir,side:-1,x:null,sp:1.4,plan:null,cross:null});
      let samples=0,misses=[];
      for(let i=0;i<=4000;i++){
        const d=start+dir*i*.07;
        if(chat)for(const o of group)Object.assign(o,{x:null,d});
        const [x,z]=at(r,d);
        life.update(.05,x+4,z,true,99,null);
        for(const o of group){
          if(o.r!==r||!Number.isFinite(o.x+o.z))throw Error('Route '+d);
          if(blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32))misses.push([o.x,o.z]);
          samples++;
        }
      }
      if(Math.abs(group[0].d-start-dir*280)>.1)throw Error('Incomplete walk '+[dir,chat,group[0].d,group[0].x,group[0].z,group[0].cross,group[0].dir]);
      results.push({dir,chat,samples,misses:misses.length,first:misses[0],last:misses.at(-1)});
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return results;
  });
  console.log(q,checks);
  for(const r of checks)assert.equal(r.misses,0);
}],false);
