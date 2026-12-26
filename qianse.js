// 千色园 opposite the west end of 绿怡花园十二街. All sector bounds
// count counterclockwise on a plan with north at zero and west at 16.
// See docs/qianse.md for registration and the canopy over the east rim.
const X=120,Z=-256.8,STEP=Math.PI/32;
const court=9.65,walk=14.65,apron=16.8;

export function inQiansePlaza(x,z){
  const u=X-x,v=Z-z;
  if(Math.abs(u)>17.2||Math.abs(v)>17.2)return false;
  const r=Math.hypot(u,v);
  if(r<=court+.4)return true;
  const a=Math.atan2(u,v)/STEP;
  return a>=-1.35&&a<=29.35&&r<=(a<=8.35?apron:walk)+.4;
}

// All courses share boundaries. Even the dark joints are inlaid stone,
// so there are no coplanar decals or overlapping discs at grazing angles.
export function qiansePlaza({buf,ground}){
  const stone=buf('pave',X,Z),leaves=buf('hedge',X,Z);
  const ivory=[1.61,1.57,1.43],rose=[1.23,1.06,.96],brick=[.73,.52,.42];
  const basalt=[.37,.34,.34],ash=[1.26,1.24,1.18],up=[0,1,0];
  function point(i,r,h=.098){
    const x=X-Math.sin(i*STEP)*r,z=Z-Math.cos(i*STEP)*r;
    return [x,ground(x,z)+h,z];
  }
  function course(inner,outer,c,from=0,to=64){
    for(let i=from;i<to;i++){
      const q=[point(i,inner),point(i,outer),point(i+1,outer),point(i+1,inner)];
      stone.quad(...q,up,q.map(([x,,z])=>[x*.24,z*.24]),typeof c==='function'?c(i):c);
    }
  }
  const center=point(0,0);
  for(let i=0;i<64;i++){
    const start=stone.nv;
    for(const p of [center,point(i,.75),point(i+1,.75)])
      stone.v(...p,...up,p[0]*.24,p[2]*.24,...(i%8<4?basalt:brick));
    stone.tri(start,start+1,start+2);
  }
  course(.75,1.05,rose);
  course(1.05,2.42,i=>i%8<4?ivory:rose);
  course(2.42,2.55,brick);
  course(2.55,2.89,basalt);
  course(2.89,3.12,rose);
  course(3.12,5.8,ivory);
  course(5.8,7.55,ivory);
  course(7.55,9.34,ivory);
  course(9.34,court,brick);

  // A fan of pale stone at the north and a short return at the south.
  course(court,12.16,ash,-1,8);
  course(12.16,12.31,rose,-1,8);
  course(12.31,14.31,ivory,-1,8);
  course(14.31,14.47,rose,-1,8);
  course(14.47,16.26,ash,-1,8);
  course(16.26,apron,brick,-1,8);
  course(court,walk,ivory,25,29);
  // The dark crescent separates the pavement and the main court.
  course(court,9.96,ash,8,25);
  course(12.28,12.63,ash,8,25);
  course(12.63,walk,ivory,8,25);
  // Drop the exposed edges below the terrain, including at the two
  // apron ends where a low rider can see under the paving.
  function rim(i,j,inner,outer){
    const a=point(i,inner),b=point(j,outer),dx=b[0]-a[0],dz=b[2]-a[2];
    const len=Math.hypot(dx,dz);
    stone.quad(a,b,point(j,outer,-.04),point(i,inner,-.04),[-dz/len,0,dx/len],
      [[0,0],[len*.24,0],[len*.24,.034],[0,.034]],brick);
  }
  for(const [from,to,r] of [[-1,8,apron],[8,29,walk],[29,63,court]])
    for(let i=from;i<to;i++)rim(i,i+1,r,r);
  rim(-1,-1,court,apron);
  rim(8,8,apron,walk);
  rim(29,29,walk,court);

  function hedge(a,b,c,d,n){
    leaves.quad(a,b,c,d,n,[[0,0],[1,0],[1,1],[0,1]],[.91,1.06,.78]);
  }
  for(let i=8;i<25;i++){
    const angle=(i+.5)*STEP;
    const a=point(i,9.96,.57),b=point(i,12.28,.57);
    const c=point(i+1,12.28,.57),d=point(i+1,9.96,.57);
    hedge(a,b,c,d,up);
    const nx=Math.sin(angle),nz=Math.cos(angle);
    hedge(a,d,point(i+1,9.96),point(i,9.96),[nx,0,nz]);
    hedge(b,c,point(i+1,12.28),point(i,12.28),[-nx,0,-nz]);
  }
  for(const [i,s] of [[8,1],[25,-1]]){
    hedge(point(i,9.96,.57),point(i,12.28,.57),point(i,12.28),point(i,9.96),
      [s*Math.cos(i*STEP),0,-s*Math.sin(i*STEP)]);
  }
}
