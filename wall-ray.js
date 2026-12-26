// Limit a ray in the horizontal plane to the first intersection with a wall.
export function wallLimit(x,z,dx,dz,[ax,az,bx,bz],end){
  const u=bx-ax,v=bz-az,det=dx*v-dz*u;
  if(Math.abs(det)<1e-7)return end;
  const t=((ax-x)*v-(az-z)*u)/det,w=((ax-x)*dz-(az-z)*dx)/det;
  return t>=0 && w>=0 && w<=1?Math.min(t,end):end;
}
