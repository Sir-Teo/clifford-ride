require('./drive-fixture.cjs')('bike/-130/-855/0',[async(p,quality)=>{
  console.log(quality,await p.evaluate(async()=>{
    const {at,roads,inside,pts,D}=await import('./world.js');
    const {streetRuns}=await import('./court-walk.js');
    const {seg}=await import('./navigation.js');
    const estate=pts(D.estate[0]),{life,blocked,clearFoot}=ride;
    const o=life.people[3];
    life.people.splice(0,life.people.length,o);
    let steps=0,max=0;
    for(const i of [242,280,286,321,449,450,536,725,801,803])for(const [lo,hi] of streetRuns[i]){
      const r=roads[i];
      function sample(near){
        const [x,z,u,v]=at(r,o.d),X=o.x,Z=o.z;
        life.update(.05,x+v*o.side*near,z-u*o.side*near,true,99,null);
        if(o.r!==r||o.d<lo||o.d>hi||!inside(estate,o.x,o.z)||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32))
          throw Error('Bad placement '+[i,o.d,o.side,o.dir,o.x,o.z]);
        if(estate.some((a,i)=>seg(o.x,o.z,a,estate[(i+1)%estate.length])[0]<.32))throw Error("estate clearance "+[o.d,o.x,o.z]);
        if(X!=null)max=Math.max(max,Math.hypot(o.x-X,o.z-Z));
        steps++;
      }
      for(const side of [-1,1])for(const dir of [-1,1]){
        const reset=(d,s)=>Object.assign(o,{r,d,side,dir,x:null,wall:0,out:0,plan:null,cross:null,sp:s,v:s});
        for(let d=lo;d<=hi;d+=.1){reset(d,0);sample(8)}
        for(const speed of [.96,1.45]){
          reset(dir>0?lo:hi,speed);
          let turns=0;
          for(let j=0;j<3500&&turns<2;j++){
            const last=o.dir;sample(5);
            if(o.dir!==last){
              if(Math.abs(o.d-(last>0?hi:lo))>.074)throw Error('early turn');
              turns++;
            }
          }
          if(turns!==2)throw Error('missed turnaround');
        }
      }
    }
    if(max>.101)throw Error('step '+max);
    return {steps,max};
  }));
}]);
