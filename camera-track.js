// Limit tangents at changes of direction. A straight interpolation of
// bearings would introduce visible jumps in turn rate at the keyframes.
function tangent(keys,i,k){
  const a=keys[i-1],b=keys[i],c=keys[i+1];
  if(!a||!c)return 0;
  const u=(b[k]-a[k])/(b[0]-a[0]),v=(c[k]-b[k])/(c[0]-b[0]);
  return u*v>0?2*u*v/(u+v):0;
}
export function sampleTrack(keys,position){
  const t=Math.max(0,Math.min(keys.at(-1)[0],position));
  const i=keys.findIndex((key,index)=>index>0&&key[0]>=t);
  const a=keys[i-1],b=keys[i],span=b[0]-a[0],u=(t-a[0])/span;
  return k=>a[k]+(b[k]-a[k])*u*u*(3-2*u)+span*u*(1-u)*
    ((1-u)*tangent(keys,i-1,k)-u*tangent(keys,i,k));
}
