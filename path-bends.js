// A capped mitre pinches both arms of tight switchbacks. Keep the
// original offsets on the straight runs, round the outside about the
// waypoint and ease the inside corner on a much smaller arc.
export function pathBends(r,stations){
  if(r.w>2.6)return;
  const h=r.w/2,fillet=.08;
  let rows;
  for(let j=1;j<r.L.length-1;j++){
    const d=r.L[j],a=d-r.L[j-1],b=r.L[j+1]-d;
    const [x,z]=r.p[j],p=r.p[j-1],q=r.p[j+1];
    const u=(x-p[0])/a,v=(z-p[1])/a,U=(q[0]-x)/b,V=(q[1]-z)/b;
    const dot=u*U+v*V;
    if(1+dot>=2/(1.6*1.6))continue;
    const angle=Math.atan2(u*V-v*U,dot),side=Math.sign(angle);
    const run=(h+fillet)*Math.tan(Math.abs(angle)/2);
    if(run+.35>Math.min(a,b))continue;
    // Centre of the inside fillet. Its tangent points are 'run'
    // metres from the waypoint along the two lines of travel.
    const X=x-run*u-side*(h+fillet)*v,Z=z-run*v+side*(h+fillet)*u;
    const arc=h*Math.abs(angle),length=2*run+arc;
    const first=stations.findIndex(s=>s>=d-run-.1);
    const last=stations.findIndex(s=>s>d+run+.1);
    const marks=[];
    rows??=new Map();
    function section(distance,t){
      const f=distance/length,s=d+run*(2*f-1);
      const inner=[X+side*fillet*Math.sin(t0+f*angle),Z-side*fillet*Math.cos(t0+f*angle)];
      const k=distance<run?distance-run:Math.max(0,distance-run-arc);
      const outer=[x+k*Math.cos(t)+side*h*Math.sin(t),z+k*Math.sin(t)-side*h*Math.cos(t)];
      rows.set(s,side>0?[outer,inner]:[inner,outer]);
      marks.push(s);
    }
    const t0=Math.atan2(v,u),n=Math.ceil(Math.abs(angle)*8/Math.PI);
    section(0,t0);
    for(let i=0;i<=n;i++)section(run+i*arc/n,t0+angle*i/n);
    section(length,t0+angle);
    stations.splice(first,last-first,...marks);
  }
  return rows;
}
