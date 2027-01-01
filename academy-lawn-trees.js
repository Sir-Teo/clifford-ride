import {clippedHedge} from './street-hedge.js';

// The lawn photo shows high flutes between the forks and individual
// roots running out into turf. Leave the fork and crown to the existing
// instanced tree. Tuck the top ring into its trunk in both detail levels.
function lawnRoots({buf,ground,lin,rng},{x,z,s}){
  const B=buf('plain',x,z),rnd=rng(Math.round(x*100+z)),bark=lin('#725843');
  const uv=[[0,0],[0,1],[1,1],[1,0]],y=ground(x,z);
  const scale=s/2.38,n=16;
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

// The straight walk and its south return occupy the inside corner of
// Lower Elementary. Preserve the grove beyond the open patch of lawn.
export function rearLawnBlocked({x,z,k}){
  if(k>2||x<337.7||x>386||z< -125.5||z> -78.7)return false;
  return x<353||z> -84.8||x<365&&z> -117;
}

export function rearLawnTrees(W){
  const trees=[
    {x:346,z:-115,k:0,s:2.68,crown:0,crownPose:{stretch:.83,azimuth:1.23}},
    {x:346,z:-87,k:0,s:2.45,crown:0,crownPose:{stretch:.88,azimuth:3.94}}
  ];
  for(const tree of trees)lawnRoots(W,tree);
  // The clipped edge is taller behind the hydrant. The shorter outer
  // hedge follows the same chords as its collision boxes.
  clippedHedge(W,()=>344.12,-117.3,-113,.73,.69,[.78,1,.59]);
  W.solid(344.12,-115.15,.73,4.3);
  const rim=x=>-112.46-.17*(x-346)**2;
  clippedHedge(W,rim,344.12,348.26,.55,.405,[1.04,1.24,.52],-.08,true);
  for(let i=0;i<3;i++){
    const x=344.12+1.38*i,z=rim(x),dz=rim(x+1.38)-z;
    W.solid(x+.69,z+dz/2,Math.hypot(1.38,dz),.55,Math.atan2(-dz,1.38));
  }
  clippedHedge(W,()=>-85.25,343.95,348.65,.79,.34,[.65,.95,.55],-.08,true);
  W.solid(346.3,-85.25,4.7,.79);
  return trees;
}
