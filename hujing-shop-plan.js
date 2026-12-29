// The dark rectangular roof between the two west-facing terrace ends.
export const west=-67.9,east=-49.7,north=119.4,south=136.9;
export const shopRing=[[west,north],[east,north],[east,south],[west,south]];
export const shopLevel=ground=>ground(-68,128)+.22;
export function shopRoof(ground){
  const y=shopLevel(ground);
  return {p:shopRing,lo:y-.62,top:y+4.52,floors:1,st:4,name:''};
}

export const treads=[[-70.04,-69.70,.20],[-69.70,-69.36,.10],[-69.36,west,0]];
export function shopLift(x,z,ground){
  if(x< -70.04||x>west||z<north||z>south)return 0;
  const [, ,drop]=treads.find(([a,b])=>x>=a&&x<=b);
  return shopLevel(ground)-drop-ground(x,z);
}
