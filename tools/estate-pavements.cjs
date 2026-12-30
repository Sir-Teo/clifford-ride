// Coarse screen for future walking passes. Requires a local source server.
// Each sample places the pedestrian from rest, so this cannot certify turns
// or replace continuous walks. Run WEBKIT=1 for the compact profile.
const {writeFileSync}=require('node:fs');
const output=process.argv[2];
if(!output)throw Error('Supply an output JSON path');
require('../tests/drive-fixture.cjs')('bike/859/36/0',[async(p,quality)=>{
  const pairs=process.argv.includes('--pairs');
  const rows=await p.evaluate(async pairs=>{
    const {at,roads,inside,pts,D}=await import('./world.js');
    const {streetRuns,sharedRows}=await import('./court-walk.js');
    const {onAvenueArm}=await import('./hujing-walk.js');
    const {onFireWalk}=await import('./fire-corners.js');
    const {onFuyiArm}=await import('./fuyi-corners.js');
    const {onShanLoop}=await import('./shan-loop-walk.js');
    const {outerRoad,onOuterWalk}=await import('./outer-walk.js');
    const {onFuyiWalk}=await import('./fuyi-walk.js');
    const estate=pts(D.estate[0]),{life,blocked,clearFoot}=ride;
    const group=pairs?life.people.slice(0,2):[life.people[3]],rows=[];
    life.people.splice(0,life.people.length,...group);
    for(const r of roads){
      if(pairs&&!r.s)continue;
      if(r.ramp||r.bankBarrier||r.c<2||r.c>9||r.len<=10)continue;
      const runs=streetRuns[r.i],range=sharedRows[r.i];
      const row={id:r.i,name:r.n,samples:0,obstructed:0,outside:0,unplaced:0};
      for(let d=pairs?6:5;pairs?d<r.len-3:d<=r.len-5;d+=pairs?14:1){
        if(!onFireWalk(r.i,d))continue;
        if((r.i===649||r.i===224)&&!onFuyiWalk(r.i,d))continue;
        if(runs&&!runs.some(([a,b])=>d>=a&&d<=b))continue;
        if(pairs&&(r.i===78&&d>115||r.i===188&&d<415))continue;
        if(range&&(d<range.start||d>range.end))continue;
        const [x,z,u,v]=at(r,d);
        if(!inside(estate,x,z)||pairs&&blocked(x,z))continue;
        for(const side of [-1,1])for(const dir of [-1,1]){
          if(!onAvenueArm(r.i,d,side))continue;
          if(!onFuyiArm(r.i,d,side))continue;
          if((r.i===12||r.i===13)&&!onShanLoop(r.i,d,side))continue;
          if(outerRoad(r.i)&&!onOuterWalk(r.i,d,side))continue;
          for(const o of group)Object.assign(o,{r,d,dir,side,x:null,wall:0,out:0,plan:null,cross:null,sp:0,v:0});
          life.update(.05,x+v*side*8,z-u*side*8,true,99,null);
          for(const o of group){
            row.samples++;
            if(o.r!==r||o.x==null||!Number.isFinite(o.x+o.z))row.unplaced++;
            else if(!inside(estate,o.x,o.z))row.outside++;
            else if(blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32)){
              row.obstructed++;
              row.first??={d,side,dir};
            }
          }
        }
      }
      if(row.samples)rows.push(row);
    }
    return rows.sort((a,b)=>b.obstructed-a.obstructed);
  },pairs);
  writeFileSync(output,JSON.stringify({quality,rows},null,2)+'\n');
  console.log(quality,pairs?'paired spawn candidates':'ordinary',rows.length,'roads',rows.reduce((n,r)=>n+r.samples,0),'placements');
  const flagged=rows.filter(r=>r.obstructed||r.outside||r.unplaced);
  if(process.argv.includes('--check')&&(!rows.length||flagged.length))
    throw Error('Pavement checks failed '+JSON.stringify(flagged));
}],false);
