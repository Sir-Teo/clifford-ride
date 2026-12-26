// A driveway can share a DEM cell with a footway. Cut the affected
// triangles at constant x before grading to keep the full street section.
// (0,0) a---p---------d (1,0)
//       |   |      /  |
//       |   |   /     |
//       |   m---------|   diagonal from b to d meets the cut at m
// (0,1) b---q---------c (1,1)
export function preserveWest(terrain,i,j,count,f){
  const {nx,H}=terrain;
  const rows=[];
  for(let k=0;k<count;k++){
    const o=(j+k)*nx+i,a=H[o],b=H[o+nx],c=H[o+nx+1],d=H[o+1];
    rows.push({a,b,c,d,p:a+f*(d-a),m:b+f*(d-b),q:b+f*(c-b)});
  }
  terrain.edge={i,j,f,rows};
}

export function edgeHeight({f,rows},k,u,v,D,C){
  const {a,b,c,d,p,m,q}=rows[k];
  if(u<=f)return u+v<=1?a+u*(d-a)+v*(b-a):c+(1-u)*(b-c)+(1-v)*(d-c);
  const t=(u-f)/(1-f);
  if(u+v<=1)return p+t*(D-p)+v*(m-p)/(1-f);
  if(v<=1-f+f*t)return m+t*(D-m)+(v+u-1)*(C-D);
  return q+t*(C-q)+(1-v)*(m-q)/f;
}

// Insert two vertices per row plus the end point. Share the cut across
// adjacent cells, and preserve the final grid vertex at the outer corner.
export function edgeMesh(edge,nx,nz,p,uv,idx){
  const {i,j,f,rows}=edge;
  const first=nx*nz-1,last=p.length/3-1;
  p.copyWithin(last*3,first*3,first*3+3);
  uv.copyWithin(last*2,first*2,first*2+2);
  idx[(nx-1)*(nz-1)*6-2]=last;
  let extra=(nx-1)*(nz-1)*6;
  for(const [k,r] of rows.entries()){
    const a=(j+k)*nx+i,b=a+nx,c=b+1,d=a+1;
    const P=first+k*2,M=P+1,Q=P+2;
    function add(v,t,h){
      const lerp=(values,n,s)=>values[a*n+s]+f*(values[d*n+s]-values[a*n+s])+t*(values[b*n+s]-values[a*n+s]);
      p.set([lerp(p,3,0),h,lerp(p,3,2)],3*v);
      uv.set([lerp(uv,2,0),lerp(uv,2,1)],2*v);
    }
    if(!k)add(P,0,r.p);
    add(M,1-f,r.m);add(Q,1,r.q);
    idx.set([a,b,M,a,M,P],((j+k)*(nx-1)+i)*6);
    idx.set([b,Q,M,P,M,d,M,Q,c,M,c,d],extra);
    extra+=12;
  }
}
