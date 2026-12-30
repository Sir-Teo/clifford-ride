// Sweep both people in a conversation and the single walker along each
// fitted line. Keep the original parked rows and their colliders active.
require('./drive-fixture.cjs')('bike/-1116/381/0',[async(p,q)=>{
  console.log(q,await p.evaluate(async()=>{
    const {at,roads,inside,pts,D}=await import('./world.js');
    const {kerbShift}=await import('./funing-walk.js');
    const {westRuns,westLane}=await import('./west-lanes.js');
    const estate=pts(D.estate[0]),{blocked,clearFoot,surf}=ride;
    const {life}=ride,pair=life.people.slice(0,2);
    life.people.splice(0,life.people.length,...pair);
    let samples=0,step=0;
    for(const [id,[[a,b]]] of Object.entries(westRuns)){
      const i=+id,r=roads[i];
      for(const side of i===610?[1]:[-1,1]){
        let last;
        for(let k=a*20;k<=b*20;k++){
          const d=k/20,[x,z,u,v]=at(r,d);
          const line=westLane(i,d,side),w=side*line.offset,t=kerbShift(r,d,w);
          const X=x+t*u-v*w,Z=z+t*v+u*w,h=surf(X,Z);
          if(last){
            step=Math.max(step,Math.abs(h-last.h));
            if(Math.hypot(X-last.X,Z-last.Z)>.08)throw Error('jump '+[i,side,d]);
          }
          last={X,Z,h};
          for(const o of pair)Object.assign(o,{r,d,side:i===610?-1:side,dir:1,x:null,sp:0,v:0,plan:null,cross:null});
          life.update(.05,x+v*side*8,z-u*side*8,true,99,null);
          for(const e of [-1,0,1]){
            const A=X+e*(.42*u-line.turn*v),B=Z+e*(.42*v+line.turn*u);
            if(blocked(A,B)||!clearFoot(A,B,.37)||!inside(estate,A,B))throw Error('clearance '+[i,side,d,A,B]);
            if(e){
              const o=pair[e<0?0:1];
              if(o.r!==r||o.side!==side||!o.chat||!(Math.hypot(o.x-A,o.z-B)<.001))
                throw Error('pair '+[i,d,side,A,B,o.x,o.z]);
            }
            samples++;
          }
        }
      }
    }
    if(!(step<=.16))throw Error('vertical step '+step);
    return {samples,step};
  }));
}]);
