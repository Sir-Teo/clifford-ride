// At the west checkpoint the two turns cross each other and the exit
// joins the through lane on 20. Station 37 is the shared survey vertex.
function remaining(f){
  return (f.r.i===20?f.r.L[37]:f.plan.exit)-f.d;
}

export function westApproach(f){
  if(f.dir!==1)return false;
  if(f.r.i===1049)return f.plan.next?.r.i===20&&f.plan.next.dir===1&&remaining(f)<38;
  if(f.r.i!==20||f.plan.exit<f.r.L[37])return false;
  const left=remaining(f);
  return left<38&&left> -14;
}

export function westYield(f,o){
  const out=f.r.i===1049;
  const stop=out?18:14;
  const left=remaining(f);
  if(!out&&left<0)return Infinity;
  if(o.r===f.r){
    // On the curved approach a turning coach leaves the follower’s
    // sight line before its rear clears the lane. Follow by station.
    if(!out&&o.dir===1&&o.d>f.d&&o.plan?.next?.r.i===1049){
      const space=(f.bus?5.3:2.5)+(o.bus?5.3:2.5)+3;
      return Math.max(0,(o.d-f.d-space)*.8);
    }
    // During the second half of the curve the other vehicle has
    // switched road already. Its tail still crosses our lane.
    if(o.bend?.r.i!==(out?20:1049))return Infinity;
  }else{
    if(o.r?.i!==(out?20:1049)||!o.plan||!westApproach(o))return Infinity;
    const side=out?f:o,main=out?o:f;
    // Allow a vehicle already inside its braking distance to leave
    // first unless the main-road vehicle has passed its waiting line.
    const committed=remaining(side)<17+side.v*side.v/14&&remaining(main)>=14;
    if(out===committed)return Infinity;
  }
  return Math.max(0,(left-stop)*.88);
}
