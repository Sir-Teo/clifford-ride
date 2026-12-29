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
