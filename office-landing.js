// North edge of road 333. Join the 8 cm office paving to the 26 cm
// sidewalk through the break between the planters, clear of traffic.
const lean=1.8/98.9,edge=x=>-906.4+(x-716.6)*lean-5.9*Math.hypot(1,lean);
const west=654.1,east=659.6,run=2;

export function officeApronLift(x,z){
  if(x<619||x>722||z< -993||z> -913)return 0;
  if(x<=west||x>=east||z< -916)return .08;
  const lift=.08+.18*Math.max(0,Math.min(1,1+(z-edge(x))/run,x-west,east-x));
  return Math.min(lift,.26-clubZebraDrop(x,z));
}

export function officeLanding({buf,ground,lin}){
  const paving=buf('pave',656.85,-914),color=lin('#bfd6ed');
  function point(x,d){
    const z=edge(x)-d;
    const y=ground(x,z)+officeApronLift(x,z)+(d<0?-.003:.006);
    return paving.v(x,y,z,0,1,0,x*.45,z*.45,...color);
  }
  // Feather both sides into the lower paving. Tuck the last 6 cm beneath the walk.
  let a=point(west,run),b=point(west+1,-.06);
  paving.tri(a,point(west,-.06),b);
  for(let i=1;i<=4;i++){
    const x=west+(east-west)*i/4,c=point(x,run),d=point(x+1-i/2,-.06);
    paving.tri(a,b,c);paving.tri(b,d,c);
    a=c;b=d;
  }
  paving.tri(a,b,point(east,-.06));
}

// Both one-way roads run with the outside pavement on the positive
// side. Keep the centre line and the opposite pavement at full height.
export function clubZebraRoad(r){
  if((r.i!==333&&r.i!==724)||r.c!==5||r.one!==1||r.w!==7.6||!r.s)return false;
  return r.i===333?
    r.p?.[1]?.[0]===716.6&&r.p[1][1]===-906.4&&r.p[2]?.[0]===617.7&&r.p[2][1]===-908.2:
    r.p?.[6]?.[0]===618.6&&r.p[6][1]===-898.1&&r.p[7]?.[0]===708.8&&r.p[7][1]===-897.4;
}

const axis=656.85,flat=1.68,flare=.84;
export function clubZebraDrop(x,z){
  const side=Math.abs(x-axis);
  if(side>=flat+flare)return 0;
  const width=Math.min(1,(flat+flare-side)/flare);
  // From the back of the office walk to the inner face of the kerb.
  // Leave a small lip as seen in the view from the west.
  if(z>=-913.5&&z< -911.1)
    return .09*width*Math.max(0,Math.min(1,(z-edge(x))/1.93));
  if(z< -894.1||z> -891.8)return 0;
  const back=-898.1+(x-618.6)*(.7/90.2)+5.9*Math.hypot(1,.7/90.2);
  return .105*width*Math.max(0,Math.min(1,(back-z)/1.93));
}

// Project the flare breaks onto the road at the kerb, accounting for
// the opposite travel directions and the skew of each carriageway.
export function clubZebraStations(r,base){
  const i=r.i===333?1:6,[x,z]=r.p[i],[X,Z]=r.p[i+1];
  const length=r.L[i+1]-r.L[i],kerb=x-3.8*(Z-z)/length;
  const add=[-flat-flare,-flat,flat,flat+flare].map(u=>r.L[i]+(axis+u-kerb)*length/(X-x));
  // The four breaks replace the ordinary samples across this straight
  // span. Keep the full 3.36 m centre clear of redundant joins.
  const lo=Math.min(add[0],add[3]),hi=Math.max(add[0],add[3]);
  return base.filter(d=>d<lo||d>hi).concat(add).sort((a,b)=>a-b);
}
