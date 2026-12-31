// The 2025 campus plan fixes the building positions. Room choices,
// dimensions and the short returns behind the openings are estimates.
const length=Math.hypot(69,.4);
export const westDorm={x:305.2-.4*(57.4-42.5)/69,z:42.5,nx:69/length,nz:-.4/length,reach:4.18};
export const eastDorm={x:345.8,z:46,nx:-1,nz:0,reach:3.84};
export const adminEntry={x:342,z:-153.28};
// Centre x, front z, half-width, near and far z offsets, ceiling.
export const theatreBounds=[348.205,-155.39,6.205,0,14.516,3.996];
export const entries={boarding:westDorm,cafeteria:eastDorm,theatre:adminEntry};
export const doorsByBlock={765:eastDorm,766:westDorm,5777:adminEntry};
// A game connection from the pink path through the unbroken bay west
// of the small roof court. The two internal survey seams also cross it.
export const linkX=272.7,linkHalf=1.2,linkFront=-11.3-(linkX-259.9)*.3/44.9,linkBack=18.4;
export const linkLift=z=>.057+.02*Math.max(0,Math.min(1,(z-linkFront)/(linkBack-linkFront)));
export const linkLights=Array.from({length:6},(_,i)=>linkFront+(linkBack-linkFront)*(i+.5)/6);
export function linkPass(x,z,eye,ground){
  const d=Math.abs(x-linkX);
  if(z<linkFront-.45||z>linkBack+.45||d>linkHalf+.32)return;
  if(eye==null)return d<linkHalf-.37;
  const h=eye-ground(x,z)-linkLift(z);
  return d<linkHalf-.21&&h>.14&&h<2.81;
}
export const southStart={boarding:'dorms',cafeteria:'eastdorm',theatre:'admin'};
export function threshold(d,ground){
  if(d===adminEntry)return ground(330.14,d.z)+.13+1.8;
  const full=d.reach+3*.31;
  return ground(d.x+d.nx*full,d.z+d.nz*full)+.343;
}

// Keep the full footprint for vehicles. The openings cut through
// both the stone plinth and the wall, even on a reversed compact ring.
export function southWall(d,batch,a,b,n,bottom,top,ground,color,uv=[[0,0],[1,0],[1,1],[0,1]],shade){
  const link=d===westDorm&&a[1]>=-11.6&&b[1]>=-11.6&&a[1]<=linkBack&&b[1]<=linkBack;
  if(!d||!link&&(Math.abs(a[0]-d.x)>.41||Math.abs(b[0]-d.x)>.41))return false;
  const axis=link?0:1,u=link?linkX:d.z,radius=link?linkHalf:.8,A=a[axis],B=b[axis];
  if(Math.min(A,B)>u-radius||Math.max(A,B)<u+radius)return false;
  const at=v=>a.map((p,i)=>p+(v-A)*(b[i]-p)/(B-A));
  const half=radius*Math.sign(B-A),l=at(u-half),r=at(u+half);
  const z=link?at(u)[1]:d.z;
  const y=link?ground(u,z)+linkLift(z):threshold(d,ground);
  const wall=([x,z],[u,v],lo,hi)=>{
    if(hi>lo)batch.quad([x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z],n,uv,color,undefined,shade);
  };
  wall(a,l,bottom,top);
  wall(r,b,bottom,top);
  wall(l,r,bottom,Math.min(top,y));
  wall(l,r,Math.max(bottom,y+(link?3:2.35)),top);
  return true;
}
