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
  const lip=b.nv,R=.79,radius=.399,H=Math.sqrt(R*R-radius*radius);
  const tilt=Math.atan2(.428-radius,.102-.05),f=Math.cos(tilt);
  for(const [r,d] of [[radius,.102],[.428,.05]])
    for(const [u,v] of circle)vertex(r*u,r*v,d,f*u,f*v,Math.sin(tilt),rim);
  join(lip,lip+sides);
  // Set the spherical surface against the inner lip exactly. The garage
  // faces planting, the fork more pale pavement. Both use the same metal.
  const centre=vertex(0,0,.102+R-H,0,0,1,[.44,.45,.39]);
  for(const r of [radius/2,radius]){
    const h=Math.sqrt(R*R-r*r);
    for(const [u,v] of circle){
      const t=.44+r/radius*(.19*v-.14*u*u),green=yaw>0?.024:0;
      vertex(r*u,r*v,.102+(h-H),u*r/R,v*r/R,h/R,[t,t+.01+green,t-.016]);
    }
  }
  for(let i=0;i<sides;i++)b.tri(centre,centre+1+i,centre+1+(i+1)%sides);
  join(centre+1,centre+1+sides);
  // The rolled hood grows out of the upper lip. Share the root vertices
  // and draw the free edge slightly outwards over the glass.
  for(let i=1;i<=9;i++){
    const [u,v]=circle[i],d=.023+.126*Math.sin((i-1)*Math.PI/8);
    const r=.428+d*.046,a=vertex(r*u,r*v,.102+d,u,v,0,rim);
    const base=lip+sides+i;
    if(i>1)b.tri(base-1,base,a,base-1,a,a-1);
  }
}
