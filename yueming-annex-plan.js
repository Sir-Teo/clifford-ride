// The small straight-edged roof east of the last curved block on 1112.
// The deck is visible from above. The single level is an estimate.
export const x=-905.85,z=548.75,w=12.2,d=17.7,yaw=.066;
const c=Math.cos(yaw),s=Math.sin(yaw);
export const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
export const yuemingRing=[point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)];
export function yuemingRoof(ground){
  const y=ground(x,z);
  return {p:yuemingRing,lo:y-.75,top:y+3.98,floors:1,st:0,name:''};
}
