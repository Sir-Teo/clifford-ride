// The west checkpoint shares vertex 37 of road 20. Distances decrease
// towards the junction on either approach and go negative beyond it.
function remaining(f){
  return f.r.i===20?(f.r.L[37]-f.d)*f.dir:f.plan.exit-f.d;
}

export function westApproach(f){
  if(f.r.i===1049)return f.dir===1&&f.plan.next?.r.i===20&&remaining(f)<38;
  if(f.r.i!==20||(f.plan.exit-f.r.L[37])*f.dir<0)return false;
  const left=remaining(f);
  return left<38&&left> -22;
}

// The long coach coming out of 1049 sweeps across the inside of the
// bend. A driver waiting 14 m back still projects into that sweep.
const holdLine=f=>f.dir<0?20:22;
const turning=f=>f.plan.next?.r.i===1049;
// Find the front opposing turn once for this driver. A through driver
// behind it cannot enter first, and waiting for it can lock both lanes.
export function westOpposingTurn(f,fleet){
  if(f.r.i!==20||!turning(f))return Infinity;
  let nearest=Infinity;
  for(const o of fleet){
    if(o.r===f.r&&o.dir!==f.dir&&o.plan&&turning(o)&&westApproach(o))
      nearest=Math.min(nearest,remaining(o));
  }
  return nearest;
}

export function westYield(f,o,opposingTurn=Infinity){
  const out=f.r.i===1049,left=remaining(f);
  if(left<0||!o.r)return Infinity;
  const stop=out?18:holdLine(f);
  if(o.bend?.r.i===(out?20:1049)&&o.r===f.r)
    return Math.max(0,(left-stop)*.88);
  if(!out&&o.bend?.r.i===20&&o.r.i===1049)
    return Math.max(0,(left-stop)*.88);
  if(!o.plan||!westApproach(o))return Infinity;
  if(o.r===f.r){
    if(out)return Infinity;
    if(f.dir===o.dir){
      // A turning coach leaves the follower’s sight line before its
      // rear clears the lane. Follow by station through the curve.
      const gap=(o.d-f.d)*f.dir;
      if(gap<=0||!turning(o))return Infinity;
      const space=(f.bus?5.3:2.5)+(o.bus?5.3:2.5)+3;
      return Math.max(0,(gap-space)*.8);
    }
    if(!turning(f)&&!turning(o))return Infinity;
    if(!turning(o)&&remaining(o)>opposingTurn)return Infinity;
    // Opposing traffic goes first when turning across its lane.
    // Keep the turning pair ordered even with simultaneous arrivals.
    const priority=turning(f)===turning(o)?f.dir>0:!turning(f);
    // Use the same boundaries as side traffic to avoid circular waits.
    // Break ties even when both drivers roll past their stop lines.
    const entered=left<holdLine(f),otherEntered=remaining(o)<holdLine(o);
    if(entered===otherEntered?priority:entered)return Infinity;
  }else{
    const side=out?f:o,main=out?o:f;
    const committed=remaining(side)<17+side.v*side.v/14&&remaining(main)>=holdLine(main);
    if(out===committed)return Infinity;
  }
  return Math.max(0,(left-stop)*.88);
}
