// See docs/tower-elevations.md. Limit district details to the identified
// residential towers. In particular the extra unnumbered shell near 天湖居
// has a different footprint from either of the repeated dwelling plans.
export function lakesideProfile([style,levels,estate,name],zone){
  if(style!==2||!estate||!/^([1-35-9]|1[0-35-6])座$/.test(name))return null;
  if(zone==='祈福新邨天湖居'&&levels===17)return 'tianhu';
  if(zone==='祈福新邨倚湖湾'&&levels===30)return 'yihu';
  return null;
}

// The pierced edge is carried by short piers above the existing parapet.
// Trace the lake elevation between the two end walls. Using the long rear
// elevation as the axis works even where the row turns east.
export function lakeCanopy({p,top},box){
  const edges=p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z);
    return {x,z,l,dx:(u-x)/l,dz:(v-z)/l};
  });
  const back=edges.reduce((a,b)=>a.l>b.l?a:b);
  const facesLake=e=>e.dx*back.dx+e.dz*back.dz<-.52;
  // Join the outer fascia on the bisector at each change of direction.
  const extend=(a,b)=>facesLake(b)?1.9*(a.dx*b.dz-a.dz*b.dx)/(1+a.dx*b.dx+a.dz*b.dz):0;
  const cream='#f3eee1';
  for(const [i,e] of edges.entries()){
    if(!facesLake(e))continue;
    const {x,z,l,dx,dz}=e;
    const left=extend(e,edges[(i+edges.length-1)%edges.length]);
    const right=-extend(e,edges[(i+1)%edges.length]);
    const a=Math.atan2(-dz,dx);
    const beam=(s,d,h,w,b,t)=>box('plain',x+s*dx-d*dz,top+h,z+s*dz+d*dx,w,b,t,cream,a);
    beam(l/2,-.16,-.04,.48,2.74,.52);
    beam(l/2,0,2.44,l+.36,.45,.68);
    beam((l+right-left)/2,1.9,2.46,l+left+right+.2,.4,.35);
    const n=Math.ceil(l/.94);
    for(let j=0;j<n;j++)beam((j+.5)*l/n,.95,2.52,.22,.3,1.9);
  }
}

// Brushed rails and tinted panes. The top two floors at 天湖居 have a
// continuous two-storey screen with a deeper spandrel at the mid-floor.
export function glassPanel(g,crown){
  const gradient=g.createLinearGradient(0,0,37,256);
  for(const [stop,c] of [[0,'#9abcc0'],[.52,'#507779'],[.6,'#405c5c'],[1,'#789b90']])
    gradient.addColorStop(stop,c);
  g.fillStyle=gradient;g.fillRect(0,0,256,256);
  g.fillStyle='rgba(239,251,251,.17)';
  g.beginPath();g.moveTo(61,0);g.lineTo(135,0);g.lineTo(51,256);g.lineTo(-23,256);g.fill();
  g.fillStyle='#263433';
  for(let x=0;x<=256;x+=crown?128:256)g.fillRect(x-4,0,8,256);
  g.fillRect(0,0,256,11);g.fillRect(0,249,256,7);
  if(crown)g.fillRect(0,120,256,15);
  g.fillStyle='#cdd7c9';g.fillRect(0,0,256,3);g.fillRect(3,0,2,256);
}
