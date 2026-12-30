// Start on each approach, block the far lane, then let the walker finish
// crossing both carriageways using the game's regular pedestrian update.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-151/154/0',[async(p,q)=>{
  const trips=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {life,veh,blocked,clearFoot,render,R}=ride;
    for(const car of veh)car.x=null;
    const o=life.people[2],results=[];
    life.people.splice(0,life.people.length,o);
    for(const pair of [[[7,604.83],[8,14.5]],[[17,702.58],[18,14.5]],[[11,595.16],[568,28.45]],
      [[649,467.037],[224,1245.605]],[[649,599.038],[224,1113.604]],
      [[649,949.74],[224,762.9]],[[649,976.94],[224,735.702]]]){
      for(const [[i,d],[j,e]] of [pair,pair.slice().reverse()])for(const approach of pair[0][0]===649?[1,-1]:[1]){
        const r=roads[i],far=roads[j],dir=approach*(d>r.len/2?1:-1);
        const [x,z,u,v]=at(far,e);
        const car=veh[0];
        Object.assign(car,{x,z,r:far,h:Math.atan2(u,v),v:0});
        Object.assign(o,{r,d:d-dir*1.35,dir,side:1,sp:1.25,v:1.25,x:null,wall:0,out:0,plan:null,cross:null});
        const tick=()=>life.update(.05,x+35,z+35,true,26,null);
        for(let k=0;k<57;k++)tick();
        if(o.cross?.started!==false||o.cross.far?.r!==far)throw Error('Did not wait '+[i,j,o.x,o.z]);
        car.x=null;
        let count=0;
        while(o.cross&&count++<950){
          const {x:X,z:Z}=o;
          tick();
          if(Math.hypot(o.x-X,o.z-Z)>.101||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32))
            throw Error('Blocked '+[i,j,o.x,o.z]);
        }
        if(o.r!==far||o.side!==1||o.dir!==-dir||life.zebras.active.length||
           (o.z-z)*u-(o.x-x)*v<far.w/2)throw Error('Landing '+[i,j,o.x,o.z]);
        results.push([i,j,count]);
      }
    }
    // The planted median at the south end leaves too little clearance.
    for(const i of [649,224])for(const dir of [-1,1]){
      const r=roads[i],d=i===649?r.len-9.7:9.7,[x,z]=at(r,d);
      Object.assign(o,{r,d:d-dir*1.35,dir,side:1,sp:1.25,v:1.25,x:null,wall:0,out:0,plan:null,cross:null});
      for(let k=0;k<50;k++){
        life.update(.05,x+35,z+35,true,26,null);
        if(o.r!==r||o.cross||o.side!==1||life.zebras.active.length)throw Error('South median '+[i,dir]);
      }
      if((o.d-d)*dir<=0)throw Error('Stopped short of southern stripes');
    }
    render();
    if(R.getContext().getError())throw Error('GL');
    return results;
  });
  console.log(q,trips);
  assert.equal(trips.length,22);
}],false);
