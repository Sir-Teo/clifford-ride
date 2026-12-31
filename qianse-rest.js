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
  const {ground,cyl,box,solid,walls,beam,V}=W;
  apron(W);
  const y=ground(x,z)+.097;
  const post=(h,d,H,c,n=12,t=d)=>cyl('metal',x,y+h,z,d,H,c,n,t);
  // Pale concrete post, dark red seat and a narrow metal edge.
  post(-.077,.188,2.676,'#e3e0cf');
  post(.312,.25,.094,'#817768',10,.379);
  post(.397,.596,.047,'#693529');
  post(.444,.624,.068,'#914534');
  post(.512,.218,.04,'#bbb9a8');
  const at=(i,d)=>[x+d*Math.cos(i*Math.PI/4),z+d*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++)walls.push([...at(i,.628),...at(i+1,.628)]);
  // A shallow faceted cap with pale trim visible between the palms.
  post(2.48,.212,.1,'#cbc9b8',10,.312);
  // The pale fascia projects over a darker underside. Join the courses
  // edge to edge instead of stacking three capped solids.
  const roof=W.buf('metal',x,z),uv=[[0,0],[0,1],[1,1],[1,0]];
  const point=(i,r,h)=>[x+r*Math.cos(i*Math.PI/4),y+h,z+r*Math.sin(i*Math.PI/4)];
  const start=roof.nv;
  for(let i=0;i<8;i++)roof.v(...point(i,1.36,2.57),0,-1,0,0,0,...W.lin('#b8b4a3'));
  for(let i=1;i<7;i++)roof.tri(start,start+i,start+i+1);
  let r=1.36,h=2.57;
  for(const [R,H,tint] of [[1.45,2.596,'#8f8a7c'],[1.45,2.665,'#dedbcb'],
    [1.431,2.69,'#9e998b'],[0,2.93,'#787568']]){
    const slope=(r-R)*Math.cos(Math.PI/8)/(H-h),l=Math.hypot(1,slope),c=W.lin(tint);
    for(let i=0;i<8;i++){
      const a=(i+.5)*Math.PI/4,n=[Math.cos(a)/l,slope/l,Math.sin(a)/l];
      if(R)roof.quad(point(i,r,h),point(i,R,H),point(i+1,R,H),point(i+1,r,h),n,uv,c);
      else{
        const j=roof.nv;
        for(const p of [point(i,r,h),[x,y+H,z],point(i+1,r,h)])roof.v(...p,...n,0,0,...c);
        roof.tri(j,j+1,j+2);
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
