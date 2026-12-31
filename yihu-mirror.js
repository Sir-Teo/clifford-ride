// Roadside mirrors on the private drive behind 倚湖湾 16座.
// The existing metal batch picks up the sky without another scene render.
const sides=20;
const circle=Array.from({length:sides},(_,i)=>{
  const t=i*2*Math.PI/sides;
  return [Math.cos(t),Math.sin(t)];
});
export function driveMirror(b,x,y,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const rim=[.47,.04,.022],back=[.33,.065,.042];
  function vertex(u,v,d,h,j,k,colour){
    return b.v(x+c*u+s*d,y+v,z-s*u+c*d,c*h+s*k,j,-s*h+c*k,0,0,...colour);
  }
  function join(a,l){
    for(let i=0;i<sides;i++){
      const j=(i+1)%sides;
      b.tri(a+i,l+i,l+j,a+i,l+j,a+j);
    }
  }
  // The back clears the 49 mm pole. A rolled red lip surrounds the glass.
  const rear=b.nv;
  for(const [u,v] of circle)vertex(.428*u,.428*v,.05,0,0,-1,back);
  for(let i=1;i<sides-1;i++)b.tri(rear,rear+i+1,rear+i);
  const lip=b.nv;
  for(const [r,d] of [[.381,.102],[.428,.05]])
    for(const [u,v] of circle)vertex(r*u,r*v,d,.742*u,.742*v,.67,rim);
  join(lip,lip+sides);
  // Curve the normals with the spherical surface. Keep a single pole
  // vertex and reuse the middle ring on both sides of the join.
  const centre=vertex(0,0,.2,0,0,1,[.42,.44,.41]);
  for(const r of [.19,.381]){
    const h=Math.sqrt(.79**2-r*r);
    for(const [u,v] of circle){
      const t=.42+.21*v*r/.381;
      vertex(r*u,r*v,.2+h-.79,u*r/.79,v*r/.79,h/.79,[t,t+.02,t-.01]);
    }
  }
  for(let i=0;i<sides;i++)b.tri(centre,centre+1+i,centre+1+(i+1)%sides);
  join(centre+1,centre+1+sides);
  // The visor gets deeper towards the crown and ends above the spindle.
  for(let i=1;i<=9;i++){
    const [u,v]=circle[i],a=b.nv;
    for(const d of [.05,.103+.148*Math.sin((i-1)*Math.PI/8)])
      vertex(.428*u,.428*v,d,u,v,0,rim);
    if(i>1)b.tri(a-2,a,a+1,a-2,a+1,a-1);
  }
}
