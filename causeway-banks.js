// Match the underlying terrain's diagonal on a 2 m grid. Where an edge
// straddles the shoulder, sample its midpoint too. Both incident faces
// use the same split, even when the edge falls between two tiles.
function reservoirBank({tiles,cell,height},buf,grid){
  const step=2,n=cell/step+1,ys=new Float64Array(n*n),top=new Uint8Array(n*n);
  const indices=new Map();
  for(const key of tiles.keys()){
    const col=Math.floor(key/1024),x0=col*cell,z0=(key-col*1024)*cell;
    const xAt=i=>x0+step*(i%n),zAt=i=>z0+step*Math.floor(i/n);
    let raised=false;
    for(let i=0;i<n*n;i++){
      const x=xAt(i),z=zAt(i),y=height(x,z)-.07,g=grid(x,z);
      ys[i]=Math.max(g-.3,y);
      top[i]=y>g;
      if(top[i])raised=true;
    }
    if(!raised)continue;
    const mesh=buf('kerb',x0,z0);
    if(!indices.has(mesh))indices.set(mesh,new Map());
    const ids=indices.get(mesh);
    function vertex(x,z,y){
      const id=x*4096+z;
      if(ids.has(id))return ids.get(id);
      const u=height(x-.5,z)-height(x+.5,z),v=height(x,z-.5)-height(x,z+.5);
      const m=1/Math.hypot(u,1,v),shade=.91+.07*Math.sin(43*x+13*z);
      const turf=Math.max(0,m-.64)*.32;
      const index=mesh.v(x,y,z,u*m,m,v*m,.44*x,.44*z+.36*y,
        (.29-turf)*shade,.272*shade,(.22-turf)*shade);
      ids.set(id,index);
      return index;
    }
    function midpoint(a,b){
      if(!top[a]&&!top[b])return -1;
      const x=(xAt(a)+xAt(b))/2,z=(zAt(a)+zAt(b))/2;
      const y=height(x,z)-.07;
      return y>grid(x,z)&&Math.abs(y-(ys[a]+ys[b])/2)>.18?vertex(x,z,y):-1;
    }
    function face(a,b,c,ab,bc,ca){
      if(ab<0&&bc<0&&ca<0)mesh.tri(a,b,c);
      else if(ab>=0&&bc>=0&&ca>=0)mesh.tri(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);
      // Rotate a partly split face until AB has a midpoint and CA doesn't.
      else if(ab<0||ca>=0)face(b,c,a,bc,ca,ab);
      else if(bc<0)mesh.tri(a,ab,c,ab,b,c);
      else mesh.tri(a,ab,c,ab,b,bc,ab,bc,c);
    }
    const corner=i=>vertex(xAt(i),zAt(i),ys[i]);
    for(let j=0;j<n-1;j++)for(let i=j*n;i<j*n+n-1;i++){
      const u=i+n,v=i+1,w=u+1;
      if(!top[i]&&!top[u]&&!top[v]&&!top[w])continue;
      const b=corner(u),c=corner(v),mid=midpoint(u,v);
      if(top[i]||top[u]||top[v])face(corner(i),b,c,midpoint(i,u),mid,midpoint(v,i));
      if(top[w]||top[u]||top[v])face(c,b,corner(w),mid,midpoint(u,w),midpoint(w,v));
    }
  }
}

export function causewayBanks(cause,buf,grid){
  for(const c of cause){
    if(c.bank){reservoirBank(c.bank,buf,grid);continue}
    const {p,w}=c;
    const normal=j=>{
      const u=p[Math.max(0,j-1)],v=p[Math.min(p.length-1,j+1)];
      const L=Math.hypot(v[0]-u[0],v[1]-u[1])||1;
      return [-(v[1]-u[1])/L,(v[0]-u[0])/L];
    };
    const q=(p,e,o,y)=>[p[0]+e[0]*o,p[2]+y,p[1]+e[1]*o];
    const uv=[[0,0],[1.5,0],[1.5,1],[0,1]];
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],m=normal(i-1),n=normal(i);
      const B=buf('kerb',a[0],a[1]),k=.9+.12*Math.sin(i*2.7);
      B.quad(q(a,m,-w,-.02),q(a,m,w,-.02),q(b,n,w,-.02),q(b,n,-w,-.02),
        [0,1,0],uv,[.34*k,.32*k,.27*k]);
      for(const s of [-1,1]){
        const P=[q(a,m,s*w,-.02),q(a,m,s*(w+2.6),-3.6),
          q(b,n,s*(w+2.6),-3.6),q(b,n,s*w,-.02)];
        B.quad(...(s>0?P:P.reverse()),[m[0]*s*.8,.6,m[1]*s*.8],uv,[.3*k,.29*k,.25*k]);
      }
    }
  }
}
