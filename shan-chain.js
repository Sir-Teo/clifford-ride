// Alternating links between two posts, sagging at midspan. The bed
// beneath the chain can be a slope or follow the edge of the circle.
export function links(quad,[x,z],[X,Z],height,n=19){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w;
  for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    const loop=(a,b)=>{
      const u=t+Math.cos(a)*(.636/n-b/w),v=Math.sin(a)*(.041-b);
      const across=j%2?0:v;
      return [x+u*(X-x)-dz*across,height(u)+(j%2?v:0),z+u*(Z-z)+dx*across];
    };
    const normal=j%2?[-dz,0,dx]:[0,1,0];
    for(let l=0;l<8;l++){
      const a=l*Math.PI/4,b=(l+1)*Math.PI/4;
      quad('metal',[loop(a,0),loop(b,0),loop(b,.015),loop(a,.015)],'#41433f',normal);
    }
  }
}
