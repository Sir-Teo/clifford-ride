// North edge of road 333. Join the 8 cm office paving to the 26 cm
// sidewalk through the break between the planters, clear of traffic.
const lean=1.8/98.9,edge=x=>-906.4+(x-716.6)*lean-5.9*Math.hypot(1,lean);
const west=654.1,east=659.6,run=2;

export function officeApronLift(x,z){
  if(x<619||x>722||z< -993||z> -913)return 0;
  if(x<=west||x>=east||z< -916)return .08;
  return .08+.18*Math.max(0,Math.min(1,1+(z-edge(x))/run,x-west,east-x));
}

export function officeLanding({buf,ground,lin}){
  const paving=buf('pave',656.85,-914),color=lin('#bfd6ed');
  function point(x,d){
    const z=edge(x)-d;
    return paving.v(x,ground(x,z)+officeApronLift(x,z)+.006,z,0,1,0,x*.45,z*.45,...color);
  }
  // Feather both sides into the lower paving. Lap the sidewalk by 2 cm.
  let a=point(west,run),b=point(west+1,-.02);
  paving.tri(a,point(west,-.02),b);
  for(let i=1;i<=4;i++){
    const x=west+(east-west)*i/4,c=point(x,run),d=point(x+1-i/2,-.02);
    paving.tri(a,b,c);paving.tri(b,d,c);
    a=c;b=d;
  }
  paving.tri(a,b,point(east,-.02));
}

// Reverse angles on 迎福路 show a dropped kerb between the green cones
// and the return into the club. Leave the lane and the median untouched.
export function clubZebraRoad(road){
  return road.i===724&&road.c===5&&road.one===1&&road.w===7.6&&road.s&&
    road.p?.[6]?.[0]===618.6&&road.p[6][1]===-898.1&&
    road.p[7]?.[0]===708.8&&road.p[7][1]===-897.4;
}

const axis=656.85,flat=1.68,flare=.84;
export function clubZebraDrop(x,z){
  const side=Math.abs(x-axis);
  if(side>=flat+flare||z< -894.1||z> -891.8)return 0;
  const back=-898.1+(x-618.6)*(.7/90.2)+5.9*Math.hypot(1,.7/90.2);
  return .105*Math.min(1,(flat+flare-side)/flare)*Math.max(0,Math.min(1,(back-z)/1.93));
}

// Fit the two flares on the south side only. The same four extra sections
// control the compact sidewalk and the full profile with separate stones.
export function clubZebraStations(r,base){
  const start=r.L[6],scale=(r.L[7]-start)/90.2;
  const add=[-flat-flare,-flat,flat,flat+flare].map(u=>start+(axis+u+.03-618.6)*scale);
  return [...base,...add].sort((a,b)=>a-b);
}
