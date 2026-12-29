// The 2025 campus plan fixes the building positions. Room choices,
// dimensions and the short returns behind the openings are estimates.
const length=Math.hypot(69,.4);
export const westDorm={x:305.2-.4*(57.4-42.5)/69,z:42.5,nx:69/length,nz:-.4/length,reach:4.18};
export const eastDorm={x:345.8,z:46,nx:-1,nz:0,reach:3.84};
export const adminEntry={x:342,z:-153.28};
export const entries={boarding:westDorm,cafeteria:eastDorm,theatre:adminEntry};
export const doorsByBlock={765:eastDorm,766:westDorm,5777:adminEntry};
export const southStart={boarding:'dorms',cafeteria:'eastdorm',theatre:'admin'};
export function threshold(d,ground){
  if(d===adminEntry)return ground(330.14,d.z)+.13+1.8;
  const full=d.reach+3*.31;
  return ground(d.x+d.nx*full,d.z+d.nz*full)+.343;
}

// Keep the full footprint for vehicles. The three openings cut through
// both the stone plinth and the wall, even on a reversed compact ring.
export function southWall(d,batch,a,b,n,bottom,top,ground,color,uv=[[0,0],[1,0],[1,1],[0,1]],shade){
  if(!d||Math.abs(a[0]-d.x)>.41||Math.abs(b[0]-d.x)>.41||
    Math.min(a[1],b[1])>d.z-.8||Math.max(a[1],b[1])<d.z+.8)return false;
  const at=z=>[a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]),z];
  const half=.8*Math.sign(b[1]-a[1]),l=at(d.z-half),r=at(d.z+half);
  const y=threshold(d,ground);
  const wall=([x,z],[u,v],lo,hi)=>{
    if(hi>lo)batch.quad([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],n,uv,color,undefined,shade);
  };
  wall(a,l,bottom,top);
  wall(r,b,bottom,top);
  wall(l,r,bottom,Math.min(top,y));
  wall(l,r,Math.max(bottom,y+2.35),top);
  return true;
}
