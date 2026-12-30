// Through traffic at sharp internal vertices, including one-way streets.
// Inspect a flagged pose in the game before changing a bend. This screen
// uses a flat body envelope, with no height or driver reactions.
// --meet also screens bends from 12 degrees, comparing all sampled
// arrival offsets. Confirm flags in tests/estate-oncoming.cjs.
const {writeFileSync}=require('node:fs');
const file=process.argv[2],meet=process.argv.includes('--meet');
if(!file)throw Error('Supply a JSON output path');
require('../tests/drive-fixture.cjs')('bike/-492/795/3.14',[async(p,quality)=>{
  const rows=await p.evaluate(async meet=>{
    const {roads,at,inside,pts,D}=await import('./world.js');
    const {roadFollower}=await import('./follower.js');
    const {motorRoad,turnSpeed,travel}=await import('./traffic-turns.js');
    const {fittedParking}=await import('./curve458.js');
    const {canReverse}=await import('./road-direction.js');
    const {laneTarget}=await import('./junction-path.js');
    const {laneOffset,dodge,eastParkingShift,thingH}=ride;
    const advance=roadFollower(roads),boundary=pts(D.estate[0]),straight=()=>.99,out=[];
    for(const r of roads.filter(motorRoad)){
      for(let j=1;j<r.p.length-1;j++){
        const [x,z]=r.p[j],d=r.L[j];
        if(!inside(boundary,x,z))continue;
        const [,,u,v]=at(r,d-.1),[,,a,b]=at(r,d+.1);
        const angle=Math.acos(Math.max(-1,Math.min(1,a*u+b*v)))*180/Math.PI;
        if(angle<(meet?12:35))continue;
        // Store forward poses only for this vertex. A reverse driver
        // can arrive at any time, including midway through a coach turn.
        const forward=[];
        const bays=new Set();
        for(let X=x-22;X<=x+22;X+=5)for(let Z=z-22;Z<=z+22;Z+=5)
          for(const t of thingH.get(X,Z,[]))if(t.k===4&&t.deckY==null)bays.add(t);
        for(const dir of [1,-1]){
          const start=dir===1?Math.max(.01,d-14):Math.min(r.len-.01,d+14);
          if(dir<0&&!canReverse(r,start))continue;
          for(const bus of [false,true]){
            if(bus&&r.w<6.4)continue;
            const sp=bus?7:9,w=bus?1.25:1.01,l=bus?5.3:2.5;
            const f={r,dir,d:start,bus,v:sp},k=1-Math.exp(-.25);
            const row={road:r.i,d,x,z,angle,dir,bus,min:Infinity,side:0,yaw:0,samples:0};
            for(let n=0;n<300;n++){
              const limit=Math.min(sp,turnSpeed(f,advance,straight));
              f.v+=Math.max(-.35,Math.min(.12,limit-f.v));
              if(!travel(f,f.v*.05,advance,straight)||f.r!==r||f.dir!==dir||(f.d-d)*dir>10)break;
              const [lx,lz,tx,tz,cx,cz]=laneTarget(f,laneOffset);
              const shift=D.luyiEastCars&&r.i===580?eastParkingShift(cz,dir,bus):0;
              const fitted=fittedParking(f);
              const [X,Z]=dodge(lx+tz*shift,lz-tx*shift,tx,tz,cx,cz,bus?2.4:2.05,6.5,fitted);
              const h=Math.atan2(tx,tz),prev=f.h;
              if(prev==null){f.x=X;f.z=Z;f.h=h;continue}
              const dx=(X-f.x)*k,dz=(Z-f.z)*k;
              f.h+=k*Math.atan2(Math.sin(h-prev),Math.cos(h-prev));
              f.x+=dx;f.z+=dz;
              if(Math.abs(f.d-d)>9||!inside(boundary,f.x,f.z))continue;
              row.samples++;
              row.side=Math.max(row.side,Math.abs(dx*Math.cos(f.h)-dz*Math.sin(f.h)));
              row.yaw=Math.max(row.yaw,Math.abs(f.h-prev));
              function clearance(x,z,heading,width,length){
                const A=f.x-x,B=f.z-z;
                if(Math.abs(A)>12||Math.abs(B)>12)return Infinity;
                const c=Math.abs(Math.cos(heading-f.h)),s=Math.abs(Math.sin(heading-f.h));
                const gap=(h,W,L,M,N)=>Math.max(Math.abs(A*Math.sin(h)+B*Math.cos(h))-L-N*c-M*s,
                  Math.abs(A*Math.cos(h)-B*Math.sin(h))-W-M*c-N*s);
                return Math.max(gap(heading,width,length,w,l),gap(f.h,w,l,width,length));
              }
              for(const t of bays){
                const g=clearance(t.x,t.z,t.s,1.04,2.52);
                if(g<row.min)Object.assign(row,{min:g,car:[t.x,t.z],station:f.d});
              }
              if(!meet||!canReverse(r,f.d))continue;
              if(dir>0)forward.push({x:f.x,z:f.z,h:f.h,d:f.d,w,l,bus});
              else for(const t of forward){
                const g=clearance(t.x,t.z,t.h,t.w,t.l);
                if(g<(row.meeting??Infinity))
                  Object.assign(row,{meeting:g,opposingBus:t.bus,stations:[t.d,f.d]});
              }
            }
            if(row.samples)out.push(row);
          }
        }
      }
    }
    return out.sort((a,b)=>a.min-b.min);
  },meet);
  if(!rows.length)throw Error('No turns sampled');
  if(meet){
    const pairs=rows.filter(r=>r.meeting!=null);
    if(!pairs.length)throw Error('No opposing traffic sampled');
    console.log(quality,pairs.length,'return trips compared,',pairs.filter(r=>r.meeting<0).length,'opposing overlaps');
  }
  writeFileSync(file,JSON.stringify({quality,rows},null,2)+'\n');
  console.log(quality,new Set(rows.map(r=>r.road+'/'+r.d)).size,'vertices',rows.length,'runs',
    rows.filter(r=>r.min<0).length,'overlaps',rows.filter(r=>r.side>.1).length,'lateral steps over 10 cm');
}],false);
