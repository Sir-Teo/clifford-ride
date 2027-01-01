// The lawn photo shows high flutes between the forks and individual
// roots running out into turf. Leave the fork and crown to the existing
// instanced tree. Tuck the top ring into its trunk in both detail levels.
export function lawnRoots({buf,ground,lin,rng},{x,z,crown,s}){
  const B=buf('plain',x,z),rnd=rng(Math.round(x*100)),bark=lin('#725843');
  const uv=[[0,0],[0,1],[1,1],[1,0]],y=ground(x,z);
  // The largest tree occupies the hedge bed. Restrict the other two
  // flares to the narrower stems and the paving immediately at their feet.
  const scale=crown?s*.42:1,n=crown?12:16;
  const ribs=Array.from({length:n},(_,i)=>({
    a:(i+rnd()*.33)*Math.PI*2/n,
    reach:i%2?.49+rnd()*.51:0,
    twist:.08+rnd()*.25
  }));
  // Valley radius, extra reach at each ridge, height, twist and shade.
  const rows=[
    [.64,1.15,-.05,0,.32],[.56,.65,.22,.25,.64],
    [.43,.33,.5,.74,.85],[.33,.26,1.04,1,1],
    [.24,.28,1.61,.66,.84],[.022,.018,2.24,.33,.69]
  ];
  let last;
  for(const [r,d,h,t,light] of rows){
    const ring=ribs.map(({a,reach,twist})=>{
      const radius=scale*(r+d*reach),angle=a+t*twist;
      const u=x+radius*Math.cos(angle),v=z+radius*Math.sin(angle);
      return {p:[u,(h<.5?ground(u,v):y)+h,v],shade:light*(reach?.95:.49)};
    });
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n,a=last[i],b=ring[i],c=ring[j],d=last[j];
      const [u,v,w]=b.p.map((p,k)=>p-a.p[k]),[U,V,W]=d.p.map((p,k)=>p-a.p[k]);
      const normal=[v*W-w*V,w*U-u*W,u*V-v*U],length=Math.hypot(...normal);
      B.quad(a.p,b.p,c.p,d.p,normal.map(v=>v/length),uv,bark,undefined,
        [a.shade,b.shade,c.shade,d.shade]);
    }
    last=ring;
  }
}
