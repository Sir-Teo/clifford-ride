// Project a point onto a kerb or back to the road. The first coordinate
// is distance along the centre line, the second is positive on the left.
export function kerbFrame(axis,offset=0){
  let length=-offset;
  const spans=axis.slice(1).map(([X,Z],i)=>{
    const [x,z]=axis[i],l=Math.hypot(X-x,Z-z),s=length;
    length+=l;
    return {x,z,s,l,u:(X-x)/l,v:(Z-z)/l};
  });
  // A shared mitre at each road vertex prevents cracks on the tight turn.
  const mitre=(a,b)=>(a.u*b.v-a.v*b.u)/(1+a.u*b.u+a.v*b.v);
  for(const [i,r] of spans.entries()){
    r.a=-mitre(spans[i-1]||r,r);
    r.b=mitre(r,spans[i+1]||r);
  }
  const span=s=>spans.find(r=>s<=r.s+r.l)||spans.at(-1);
  function point(s,d){
    const r=span(s),q=s-r.s,t=q+d*(r.a*(1-q/r.l)+r.b*q/r.l);
    return [r.x+t*r.u+d*r.v,r.z+t*r.v-d*r.u];
  }
  function station(x,z,near,far){
    for(const r of spans){
      const X=x-r.x,Z=z-r.z,d=X*r.v-Z*r.u;
      if(d<near||d>far)continue;
      const q=X*r.u+Z*r.v,t=(q-d*r.a)/(r.l+d*(r.b-r.a));
      if(t>=0&&t<=1)return [r.s+r.l*t,d];
    }
  }
  return {point,span,spans,station};
}
