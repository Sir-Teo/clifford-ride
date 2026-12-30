// Exercise pairs on both incoming sides, including near the occupied rows.
require('./drive-fixture.cjs')('bike/543/536/0',[async(p,q)=>{
  console.log(q,await p.evaluate(async()=>{
    const {at,roads,inside,pts,D}=await import('./world.js');
    const {lakeRuns}=await import('./lake-lanes.js');
    const {life,blocked,clearFoot}=ride,estate=pts(D.estate[0]);
    const people=life.people.splice(0);
    let samples=0;
    for(const [id,[[a,b]]] of Object.entries(lakeRuns)){
      const i=+id,r=roads[i];
      for(const side of [-1,1])for(const dir of [-1,1])for(const chat of [true,false]){
        const group=chat?people.slice(0,2):[people[3]],edge=i===624||i===538?-1:side;
        life.people.splice(0,life.people.length,...group);
        for(let k=a*20;k<=b*20;k++){
          const d=k/20,[x,z,u,v]=at(r,d);
          for(const o of group)Object.assign(o,{r,d,dir,side,x:null,sp:0,v:0,wall:0,out:0,plan:null,cross:null});
          life.update(.05,x+v*edge*5,z-u*edge*5,true,99,null);
          for(const o of group){
            if(o.r!==r||o.side!==edge||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||!inside(estate,o.x,o.z))
              throw Error('Placement '+[i,d,dir,side,o.side,o.x,o.z]);
            samples++;
          }
        }
      }
    }
    return samples;
  }));
}],false);
