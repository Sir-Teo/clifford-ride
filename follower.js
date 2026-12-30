import {canReverse} from './road-direction.js';
// The same forward simulation drives free Cruise, traffic and junction tests.
import {at} from './world.js';

const key=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10);

export function roadFollower(roads) {
  const nodes=new Map();
  const roadNodes=new WeakMap(),roadLoops=new WeakMap();
  for(const r of roads){
    const buckets=new Array(r.p.length);
    for(let i=0;i<r.p.length;i++){
      const k=key(r.p[i]);
      let list=nodes.get(k);
      if(!list)nodes.set(k,list=[]);
      list.push([r,i]);
      buckets[i]=list;
    }
    roadNodes.set(r,buckets);
    roadLoops.set(r,r.len<400 && buckets[0]===buckets[buckets.length-1]);
  }

  // Compare the incoming tangent to each legal outgoing travel direction.
  function choices(entries,allowed,tx,tz,visit) {
    for(const [road,i] of entries)for(const dir of [1,-1]){
      if(!allowed(road) || (dir>0?i===road.p.length-1:i===0) || (dir<0 && !canReverse(road,road.L[i])))continue;
      const [x,z]=road.p[i], [X,Z]=road.p[i+dir];
      const alignment=((X-x)*tx+(Z-z)*tz)/(Math.hypot(X-x,Z-z)||1);
      visit(road,i,dir,alignment);
    }
  }

  function next(f,allowed,random,home){
    const r=f.r, end=f.dir>0?r.p.length-1:0;
    const [,,tx,tz]=at(r,f.dir>0?r.len:0);
    let best=null;
    const entries=roadNodes.get(r)?.[end]??nodes.get(key(r.p[end]));
    choices(entries,allowed,tx*f.dir,tz*f.dir,(road,i,dir,alignment)=>{
      if(road===r && i===end || alignment<-.75)return;
      const weight=alignment+random()*1.3+(home && road.n ? .35 : 0);
      if(!best || weight>best.weight)best={weight,road,i,dir};
    });
    if(best){
      f.r=best.road;
      f.d=best.road.L[best.i];
      f.dir=best.dir;
    }else if(r.one)return false;
    else f.dir*=-1;
    return true;
  }

  return function advance(f,by,allowed,random,home,decision){
    const r=f.r, d0=f.d, d1=d0+by*f.dir;
    const limit=f.dir<0&&f.rider!==false?r.inboundEnd:undefined;
    if(limit!=null&&d0<limit)return false;
    const buckets=roadNodes.get(r);
    const loop=buckets?roadLoops.get(r):(r.len<400 && key(r.p[0])===key(r.p.at(-1)));
    for(let i=1;i<r.p.length-1;i++){
      const l=r.L[i];
      if(f.dir>0?(l<=d0 || l>d1):(l>d0 || l===d0&&l!==limit || l<d1))continue;
      const entries=buckets?buckets[i]:nodes.get(key(r.p[i]));
      // Someone riding against increasing distance must take the branch
      // here. The random through movement would go past the no-entry discs.
      const turn=l===limit;
      if(!turn&&(entries.length<2 || random()>(loop ? .5 : home ? .3 : .14)))continue;
      const [,,tx,tz]=at(r,l-f.dir*.1), turns=[];
      choices(entries,allowed,tx*f.dir,tz*f.dir,(road,j,dir,alignment)=>{
        if(road!==r && alignment>-.5)turns.push([road,road.L[j],dir]);
      });
      if(turns.length){
        if(decision)decision.exit=l;
        [f.r,f.d,f.dir]=turns[Math.floor(random()*turns.length)];
        return true;
      }
      if(turn){
        if(decision)decision.exit=l;
        return false;
      }
    }
    if(decision)decision.exit=f.dir>0?r.len:0;
    f.d=d1;
    return (f.dir>0?f.d<r.len:f.d>0) || next(f,allowed,random,home);
  };
}
