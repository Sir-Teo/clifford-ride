// The May 2017 photos on both approaches agree on the position of
// the drain. The portal depth and grade are estimates, see yihu-garage.md.
const X=641.12,Z=742.96;
export const rampYaw=.104,rampLength=27.60,rampHalf=3.08;
const C=Math.cos(rampYaw),S=Math.sin(rampYaw),cut=rampHalf+.174;
// The collision planes run inside the parapets. Include them in the
// floor test so both axles still sample the incline on side contact.
export const rail=rampHalf+.147;
export const garagePoint=(u,s)=>[X+C*u+S*s,Z-S*u+C*s];
export const garageRing=[garagePoint(-cut,0),garagePoint(cut,0),
  garagePoint(cut,rampLength+.18),garagePoint(-cut,rampLength+.18)];

export function onGarage(x,z,margin=0){
  if(x<635||x>651||z<740||z>774)return false;
  const s=S*(x-X)+C*(z-Z);
  return s>=-margin&&s<=rampLength+margin&&Math.abs(C*(x-X)-S*(z-Z))<=rail+margin;
}

// Ease both transitions over 3 m. The street has a significant
// crossfall, which fades out before reaching the lintel.
export function rampHeight(u,s,ground){
  const h=ground(X,Z);
  const d=s<3?s*s/6:s>rampLength-3?rampLength-3-(rampLength-s)**2/6:s-1.5;
  return h+.128+(ground(...garagePoint(u,0))-h)*Math.max(0,1-s/18)-.18*d;
}
export function garageFloor(x,z,ground){
  if(onGarage(x,z))return rampHeight(C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z),ground);
}
