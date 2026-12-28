// Southern garden of 天湖居 3座, roof 1149. Each approach is measured
// from its wall out to the inside edge of the brick pavement.
const side=[[1261.3,354.2],[1272.3,356.6],[1271.3,361.4],[1282.1,363.7]];
export function threeFace(p,i){
  if(p.length!==12||!side.every(([x,z],j)=>p[(10+j)%12][0]===x&&p[(10+j)%12][1]===z))return;
  return i===10?'arcade':i===11?'screen':i===0?'slit':undefined;
}
const length=Math.hypot(.1,11.6),A=.1/length,B=11.6/length;
const edge=(x,z)=>(x-1254.2)*B-(z-350)*A;
function path(x,z,X,Z,mid,half,stop){
  const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L;
  const p=(u,d)=>[x+a*u-b*d,z+b*u+a*d];
  const to=(X,Z)=>[a*(X-x)+b*(Z-z),a*(Z-z)-b*(X-x)];
  const end=u=>(edge(...p(u,0))-3.586)/(b*B+a*A);
  const lift=(u,d)=>stop>1?.191:.191-.096*Math.max(0,(end(u)-d)/(end(u)-stop));
  return {p,to,end,lift,mid,half,stop,yaw:Math.atan2(-b,a)};
}
export const lower=path(...side[1],...side[2],3.152,.874,.102);
export const upper=path(1265.8,332.7,...side[0],19.819,.864,1.892);
export function threeLift(x,z){
  if(x<1257.62||x>1272.4||z<350||z>362)return 0;
  for(const run of [lower,upper]){
    const [u,d]=run.to(x,z);
    if(Math.abs(u-run.mid)<=run.half&&d>=run.stop&&d<=run.end(u)+1e-8)return run.lift(u,d);
  }
  return 0;
}
export function threeTrunk(x,z){
  if(x===12580&&z===3530)return [12598,3538,2,77];
  if(x===12580&&z===3551)return [12607,3549,2,82];
  if(x===12581&&z===3570)return [12604,3589,2,67];
}
