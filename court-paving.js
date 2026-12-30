// Clip the two triangles of each terrain cell to the court. This keeps
// the concrete parallel to the precise wheel plane even at the west bank.
function clip(poly,signed){
  const out=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],d=signed(...a),e=signed(...b);
    if(d>=0)out.push(a);
    if(d*e<0)out.push(a.map((x,j)=>x+(b[j]-x)*d/(d-e)));
  }
  return out;
}

export function paveCourt({terr,ground,buf},q,lift,colour,scale,batch){
  const step=terr.step;
  const sides=q.map(([x,z],i)=>{
    const [X,Z]=q[(i+1)%4];
    return (u,v)=>(u-x)*(Z-z)-(v-z)*(X-x);
  });
  // Same diagonal and grid origin as road-surface.js.
  const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);
  const first=(values,origin)=>origin+Math.floor((Math.min(...values)-origin)/step)*step;
  for(let X=first(xs,-2350);X<Math.max(...xs);X+=step)
    for(let Z=first(zs,-1900);Z<Math.max(...zs);Z+=step){
      const a=[X,Z],b=[X,Z+step],c=[X+step,Z+step],d=[X+step,Z];
      for(let p of [[a,b,d],[b,c,d]]){
        for(const side of sides)p=clip(p,side);
        if(p.length<3)continue;
        const lane=batch||buf('lane',X,Z),k=lane.nv;
        for(const [x,z] of p)lane.v(x,ground(x,z)+lift,z,0,1,0,x*scale,z*scale,...colour);
        for(let j=2;j<p.length;j++)lane.tri(k,k+j-1,k+j);
      }
    }
}
