// Screen opposing traffic on the straight portions of the route graph.
// Uses actual parking avoidance and parked bodies. Excludes turn plans,
// yaw lag, vertical separation and driver reactions. Replay flagged links.
const {writeFileSync}=require('node:fs');
const output=process.argv[2];
if(!output)throw Error('Supply a JSON output path');
require('../tests/drive-fixture.cjs')('bike/924.6/-630.5/-2.76',[async(p,quality)=>{
  const rows=await p.evaluate(async()=>{
    const {at,inside,pts,D}=await import('./world.js');
    const {canReverse}=await import('./road-direction.js');
    const {laneTarget}=await import('./junction-path.js');
    const {VR,laneOffset,dodge,eastParkingShift}=ride;
    const estate=pts(D.estate[0]),rows=[];
    for(const r of VR){
      if(r.one)continue;
      const row={id:r.i,name:r.n,samples:0,flags:0,min:Infinity};
      for(let d=10;d<r.len-10;d++){
        if(!canReverse(r,d))continue;
        const [x,z]=at(r,d);
        if(!inside(estate,x,z))continue;
        function lane(dir,bus){
          const [a,b,u,v,X,Z]=laneTarget({r,d,dir,bus,plan:{exit:r.len}},laneOffset);
          const k=D.luyiEastCars&&r.i===580?eastParkingShift(Z,dir,bus):0;
          const [A,B]=dodge(a+v*k,b-u*k,u,v,X,Z,bus?2.4:2.05);
          return (B-Z)*u-(A-X)*v;
        }
        const left=lane(1,false),right=lane(-1,false);
        const cars=left+right-2.02;
        const gap=r.w<6.4?cars:Math.min(cars,lane(1,true)+right-2.26,left+lane(-1,true)-2.26);
        if(!Number.isFinite(gap))throw Error('Invalid station '+[r.i,d]);
        row.samples++;
        if(gap<0)row.flags++;
        if(gap<row.min)Object.assign(row,{min:gap,d,x,z,cars});
      }
      if(row.samples)rows.push(row);
    }
    return rows.sort((a,b)=>a.min-b.min);
  });
  writeFileSync(output,JSON.stringify({quality,rows},null,2)+'\n');
  console.log(quality,rows.length,'roads',rows.reduce((n,r)=>n+r.samples,0),'stations',
    rows.filter(r=>r.flags).length,'flagged roads',rows.reduce((n,r)=>n+r.flags,0),'flagged stations');
  if(!rows.length)throw Error('No roads sampled');
}],false);
