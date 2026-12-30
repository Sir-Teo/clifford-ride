// Test the west bend, the palm ring and the roundabout by the gate.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/-1117/335/0',[async(p,q)=>{
  const trips=await p.evaluate(async()=>{
    const {courtTurns,sharedRows,streetRuns,fixedSide}=await import('./court-walk.js');
    const {rowTurns,avenueTurns,ovalTurns,qingyiTurns}=await import('./lane498-walk.js');
    const {roads,at}=await import('./world.js');
    const {life,blocked,clearFoot,render,R}=ride;
    const o=life.people[3],runs=[];
    life.people.splice(0,life.people.length,o);
    // Each usable side of the western rows is walked separately. The
    // other roads exercise both sides, including the two island seams.
    for(const [i,a,b,sides=[-1,1]] of [
      ...rowTurns.map(([,i,,,side])=>[i,4,roads[i].len-(i===494?5.2:5),[side]]),
      [327,14.2,243.8],[726,5.2,97.3],[12,5.2,164.8,[-1]],[12,5.2,166,[1]],[13,4.2,359.8,[1]],[13,2.1,362.5,[-1]],
      [455,1,175,[1]],[191,33.2,329.8,[1]],[191,48.2,155.8,[-1]],[191,163.2,329.8,[-1]],
      [474,6.2,484,[1]],[474,484,848.8,[1]],[567,18.2,618.8],
      [649,94.2,900,[1]],[649,900,1705.8,[1]],[224,6.2,820,[1]],[224,820,1639.8,[1]],
      [688,1,321,[1]],[688,1,302.9,[-1]],[68,5,230],[90,5,131],[77,2,223],[78,3,115],[92,3,45],
      ...Object.entries(streetRuns).flatMap(([i,runs])=>runs.map(([a,b])=>[+i,a+.2,b-.2,fixedSide[i]?[fixedSide[i]]:undefined])),
      ...sharedRows.flatMap(({start,end,side},i)=>[[i,start+.2,end-.2,[side]]]),
      [447,5,106],[574,5,119],[573,3,208],[479,5,49],[617,3,35],[618,4,36],
      [21,4,107,[-1]],[619,2,106,[1]],
      [253,3,229],[85,5,236,[1]],[85,236.1,475],[85,475,718],
      [481,5,280],[585,11,203.7],[652,13,207],[653,11,229],[14,5,215],[14,215,410],[14,410,506],[119,5,310],[120,5,215]])
    for(const side of sides)for(const dir of [-1,1])for(const speed of [.96,1.45]){
      const r=roads[i],start=dir===1?a:b%r.len;
      for(let attempt=0;attempt<60;attempt++){
        Object.assign(o,{r,d:start,dir,side,sp:speed,v:speed,x:null,wall:0,out:0,plan:null,cross:null});
        let steps=0;
        while(++steps<18000){
          const [x,z,u,v]=at(r,o.d),X=o.x,Z=o.z;
          life.update(.05,x+v*(i===120?1:side)*5,z-u*(i===120?1:side)*5,true,99,null);
          if(!o.r||i===120&&o.r===r&&o.side!==1||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
            X!=null&&Math.hypot(o.x-X,o.z-Z)>.101)throw Error('Walk '+[i,side,dir,speed,o.d,o.x,o.z]);
          if(o.r!==r)break;
          if(o.dir!==dir)throw Error('Unexpected reversal '+[i,side,dir,o.d]);
          if(steps*speed*.05>=b-a)break;
        }
        if(o.r!==r)continue;
        if(steps===18000)throw Error('Incomplete '+[i,steps]);
        const end=dir>0?b%r.len:a;
        if(Math.abs(o.d-end)>.074)throw Error('Stopped short '+[i,o.d,end]);
        runs.push(steps);
        break;
      }
    }
    // Approach the same 433 corners on foot from both directions.
    // On the way out, retry when the walker continues round the island.
    for(const [ring,d,arm,t,out,side=1,walk=1] of [
      [6,397,85,718.75,-1,-1],[6,402.12,85,718.77,-1,1],
      [494,144.81,85,2.16,1,1,-1],
      ...courtTurns,
      ...ovalTurns.map(link=>[253,...link,-1]),
      ...qingyiTurns.map(link=>[85,...link,-1]),
      ...avenueTurns.map(link=>[18,...link,1]),
      ...rowTurns.map(link=>[498,...link,-1]),
      [498,50.41,481,2.15,1,-1,-1],[498,55.81,481,2.15,1,1,-1],
      [580,44.85,585,203.87,-1,-1,-1],[580,40.55,585,204.75,-1,1,-1],
      [622,758.58,652,207.12,-1,-1,-1],[622,753.50,652,208.80,-1,1,-1],
      [622,726.05,653,230.05,-1,-1,-1],[622,721.08,653,229.90,-1,1,-1],
      [119,111.5,481,280.71,-1,-1],[119,117.22,481,282.64,-1],
      [119,182.95,653,10.68,1,-1],[119,179.8,653,10.45,1],
      [119,205.39,652,12.53,1,-1],[119,199.72,652,10.03,1],
      [119,252.61,585,10.5,1,-1],[119,248.31,585,9.98,1],
      [120,47.45,67,6.18,1],[120,56.26,67,5.18,1,-1],
      [120,130.08,569,4.03,1],[120,140.48,569,6.38,1,-1],
      [119,72.28,6,516.85,-1,-1],[119,81.03,6,517.22,-1],
      [119,215.97,4,9.88,1],[119,225.87,4,9.58,1,-1],
      [119,19.64,7,610.13,-1],[119,138.04,18,9.2,1],
      [119,162.58,17,707.38,-1],[119,281.83,8,7.9,1],[120,71.03,7,.05,1],[120,109.84,8,616.33,-1]]){
      for(const exit of [false,true]){
        const from=roads[exit?ring:arm],to=roads[exit?arm:ring],dir=exit?out*side*walk:-out;
        const before=runs.length;
        for(let attempt=0;attempt<120;attempt++){
          Object.assign(o,{r:from,d:((exit?d:t)-dir*9+from.len)%from.len,dir,side:exit?walk:side,sp:1.3,v:1.3,x:null,wall:0,out:0,plan:null,cross:null});
          let joined=false;
          for(let j=0;j<275;j++){
            const [x,z,u,v]=at(o.r,o.d),X=o.x,Z=o.z;
            life.update(.05,x+v*o.side*5,z-u*o.side*5,true,99,null);
            if(o.r&&o.r!==from&&o.r!==to){joined=false;break}
            if(!o.r||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||o.side!==(o.r.i===arm?side:walk)||
              X!=null&&Math.hypot(o.x-X,o.z-Z)>.101)
              throw Error('Corner '+[ring,arm,exit,j,o.r?.i,o.d,o.x,o.z]);
            if(o.r===to)joined=true;
            if(j===145&&!joined)break;
          }
          if(!joined)continue;
          if(o.r!==to||o.dir!==dir*side*walk||Math.abs(o.d-((exit?t:d)+o.dir*8.84+to.len)%to.len)>.1)throw Error('Lost turn '+[ring,arm,exit,o.d]);
          runs.push(275);break;
        }
        if(runs.length===before)throw Error("No turn "+[ring,d,arm,t,exit]);
      }
    }
    // At the south parking line a moving walker turns back on the
    // same side. No sideways jump into traffic, even across the limit.
    Object.assign(o,{r:roads[85],d:236.15,dir:-1,side:-1,sp:1.3,v:1.3,x:null,wall:0,out:0,plan:null,cross:null});
    for(let j=0;j<50;j++){
      const [x,z,u,v]=at(o.r,o.d),X=o.x,Z=o.z;
      life.update(.05,x-v*5,z+u*5,true,99,null);
      if(o.r!==roads[85]||o.dir!==(j<2?-1:1)||o.side!==-1||blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)||
        X!=null&&Math.hypot(o.x-X,o.z-Z)>.101)throw Error('Parking turn '+[j,o.d,o.x,o.z]);
    }
    if(o.d<239)throw Error('Stopped at the parking row');
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return runs;
  });
  assert.equal(trips.length,2164);
  console.log(q,trips.length,trips.reduce((a,b)=>a+b,0));
}],false);
