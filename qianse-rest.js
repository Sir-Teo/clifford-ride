// A single pole supports this smaller canopy south of the lattice gate.
// The path runs north beside its east edge. See docs/qianse-rest.md.
const x=109.72,z=-76.98,r=1.54,join=110.66;
export function onRestPad(X,Z){
  return X<=join&&X>=x-r&&Z>=z-r&&Z<=z+r&&(X-x)**2+(Z-z)**2<=r*r;
}

function apron({buf,ground}){
  const b=buf('pave',x,z),top=[0,1,0];
  // Trim the outer arc to a chord on the through path. Do not paint
  // across the path, which would flicker at this same surface height.
  const a=Math.acos((join-x)/r);
  const pt=(u,v)=>[u,ground(u,v)+.097,v];
  const c=pt(x,z),ring=(i,d)=>{
    const t=a+i*(Math.PI-a)/9;
    return pt(x+d*Math.cos(t),z+d*Math.sin(t));
  };
  const uv=p=>[p[0]*.443,p[2]*.443];
  const inner=[1.18,1.07,.924],rim=[.741,.634,.535];
  const vertex=(p,tone)=>b.v(...p,...top,...uv(p),...tone);
  const centre=vertex(c,inner),start=b.nv;
  for(let i=0;i<=18;i++){
    const p=ring(i,r-.112),j=vertex(p,inner);
    vertex(p,rim);
    vertex(ring(i,r),rim);
    if(i)b.tri(centre,j,j-3,j-2,j+1,j+2,j+2,j-1,j-2);
  }
  const end=b.nv-3;
  b.tri(centre,start,end,start,start+2,end+2,end+2,end,start);
}

export function gardenRest(W){
  const {ground,box,solid,walls,beam,V}=W;
  apron(W);
  const y=ground(x,z)+.097;
  // Trace the visible profile from the post to the seat and back.
  // The dark lower edge flares into the red rim. Keep the centre
  // open where the pale post continues up to the roof.
  const metal=W.buf('metal',x,z),pole='#e3e0cf',red='#914534';
  let radius=.188,level=-.077;
  for(const [R,H,tint] of [[.188,.312,pole],[.379,.397,'#817768'],
    [.596,.397,'#693529'],[.624,.444,'#693529'],[.624,.512,red],
    [.218,.512,red],[.188,.552,'#bbb9a8'],[.188,2.48,pole],[.312,2.57,'#cbc9b8']]){
    const L=Math.hypot(H-level,R-radius),k=(H-level)/L,ny=(radius-R)/L;
    const c=W.lin(tint),start=metal.nv;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,u=Math.cos(a),v=Math.sin(a),j=start+i*2,b=start+(i+1)%12*2;
      metal.v(x+u*radius,y+level,z+v*radius,u*k,ny,v*k,0,0,...c);
      metal.v(x+u*R,y+H,z+v*R,u*k,ny,v*k,0,0,...c);
      metal.tri(j,j+1,b+1,j,b+1,b);
    }
    radius=R;level=H;
  }
  const at=(i,d)=>[x+d*Math.cos(i*Math.PI/4),z+d*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++)walls.push([...at(i,.628),...at(i+1,.628)]);
  // A shallow faceted cap with pale trim visible between the palms.
  // The pale fascia projects over a darker underside. Join the courses
  // edge to edge instead of stacking three capped solids.
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  const point=(i,r,h)=>[x+r*Math.cos(i*Math.PI/4),y+h,z+r*Math.sin(i*Math.PI/4)];
  const start=metal.nv;
  for(let i=0;i<8;i++)metal.v(...point(i,1.36,2.57),0,-1,0,0,0,...W.lin('#b8b4a3'));
  for(let i=1;i<7;i++)metal.tri(start,start+i,start+i+1);
  let r=1.36,h=2.57;
  for(const [R,H,tint] of [[1.45,2.596,'#8f8a7c'],[1.45,2.665,'#dedbcb'],
    [1.431,2.69,'#9e998b'],[0,2.93,'#787568']]){
    const slope=(r-R)*Math.cos(Math.PI/8)/(H-h),l=Math.hypot(1,slope),c=W.lin(tint);
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,n=[Math.cos(a)/l,slope/l,Math.sin(a)/l];
      if(R)metal.quad(point(i,r,h),point(i,R,H),point(i+1,R,H),point(i+1,r,h),n,uv,c);
      else{
        const j=metal.nv;
        for(const p of [point(i,r,h),[x,y+H,z],point(i+1,r,h)])metal.v(...p,...n,0,0,...c);
        metal.tri(j,j+1,j+2);
      }
    }
    r=R;h=H;
  }
  for(let i=0;i<8;i++){
    const [X,Z]=at(i,1.431);
    beam('metal',V(x,y+2.941,z),V(X,y+2.703,Z),.035,.033,'#a39e90');
  }
  // Two yellow panels in a dark frame. No lettering is recoverable.
  const X=110.26,Z=-82.79,Y=ground(X,Z)+.097;
  for(const s of [-1,1]){
    box('metal',X,Y-.099,Z+s*.385,.052,2.229,.049,'#555653');
    box('white',X,Y+1.41+s*.236,Z,.039,.427,.713,'#d5b45e');
  }
  for(const h of [1.128,1.601,2.073])
    box('metal',X,Y+h,Z,.065,.046,.755,'#706955');
  solid(X,Z,.076,.816);
}
