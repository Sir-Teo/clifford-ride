// Road cross sections usually clear the ground with room to spare. At a
// sharp crest the chord between them can pass *through* the DEM. Find the
// upper envelope of those two surfaces without resampling entire streets.
// The painted stripe uses the same envelope, shifted up by its paint depth.

function crosses(ax,ay,az,bx,by,bz,a,b,step,grid,h){
  // a and b are distances from the grid origin along X, Z or X+Z.
  if(a>b)return crosses(bx,by,bz,ax,ay,az,b,a,step,grid,h);
  for(let s=(Math.floor(a/step)+1)*step;s<b;s+=step){
    const t=(s-a)/(b-a);
    if(ay+t*(by-ay)<grid(ax+t*(bx-ax),az+t*(bz-az))+h)return true;
  }
  return false;
}

function hidden(P,a,b,c,{x0,z0,step,grid},h,paint){
  const ax=P[a],az=P[a+2],bx=P[b],bz=P[b+2],cx=P[c],cz=P[c+2];
  const ay=P[a+1],by=P[b+1],cy=P[c+1];
  // Ribbon vertices are already on the surface. A marking can start
  // halfway across a buried triangle, below the surface at all corners.
  if(paint&&(ay<grid(ax,az)+h||by<grid(bx,bz)+h||cy<grid(cx,cz)+h))return true;
  const left=Math.min(ax,bx,cx),right=Math.max(ax,bx,cx);
  const top=Math.min(az,bz,cz),bottom=Math.max(az,bz,cz);
  const X=x0+(Math.floor((left-x0)/step)+1)*step;
  const Z=z0+(Math.floor((top-z0)/step)+1)*step;
  if(X<right||Z<bottom){
    if(X<right&&Z<bottom)return true; // potential DEM vertex inside
    const x=X<right;
    const a0=x?ax-x0:az-z0,b0=x?bx-x0:bz-z0,c0=x?cx-x0:cz-z0;
    if(crosses(ax,ay,az,bx,by,bz,a0,b0,step,grid,h)||
       crosses(bx,by,bz,cx,cy,cz,b0,c0,step,grid,h)||
       crosses(cx,cy,cz,ax,ay,az,c0,a0,step,grid,h))return true;
  }
  const A=ax+az-x0-z0,B=bx+bz-x0-z0,C=cx+cz-x0-z0;
  if((Math.floor(Math.min(A,B,C)/step)+1)*step>=Math.max(A,B,C))return false;
  return crosses(ax,ay,az,bx,by,bz,A,B,step,grid,h)||
    crosses(bx,by,bz,cx,cy,cz,B,C,step,grid,h)||
    crosses(cx,cy,cz,ax,ay,az,C,A,step,grid,h);
}

// Split a convex polygon on a line, keeping any points on the line
// on both faces. Carry the metre UVs and kerb fade through each cut.
function cut(faces,distance){
  for(let i=faces.length-1;i>=0;i--){
    const poly=faces[i],lo=[],hi=[];
    let a=poly.at(-1),d=distance(a),negative=false,positive=false;
    for(const b of poly){
      const e=distance(b);
      if(e<0)negative=true;
      if(e>0)positive=true;
      if(d*e<0){
        const t=d/(d-e),lerp=(p,q)=>p+(q-p)*t;
        const p={edge:a.edge&b.edge,x:lerp(a.x,b.x),y:lerp(a.y,b.y),z:lerp(a.z,b.z),
          u:lerp(a.u,b.u),v:lerp(a.v,b.v),fade:lerp(a.fade,b.fade)};
        lo.push(p);hi.push(p);
      }
      if(e<=0)lo.push(b);
      if(e>=0)hi.push(b);
      a=b;d=e;
    }
    if(negative&&positive){
      faces[i]=lo;faces.push(hi);
    }
  }
}

const edgeKey=(a,b)=>Math.min(a,b)*16777216+Math.max(a,b);
function repair(B,k,{x0,z0,step,grid},height,joins){
  const base=B.I[k];
  const source=(i,edge)=>({i,edge,x:B.P[3*i],y:B.P[3*i+1],z:B.P[3*i+2],
    u:B.U?.[2*i]??0,v:B.U?.[2*i+1]??0,fade:B.C[4*i+3]});
  const tri=[source(base,5),source(B.I[k+1],3),source(B.I[k+2],6)],faces=[tri];
  const split=f=>{
    const [a,b,c]=tri.map(f),end=Math.max(a,b,c);
    for(let s=(Math.floor(Math.min(a,b,c)/step)+1)*step;s<end;s+=step)
      cut(faces,p=>f(p)-s);
  };
  split(p=>p.x-x0);split(p=>p.z-z0);split(p=>p.x+p.z-x0-z0);
  const clearance=p=>p.y-grid(p.x,p.z)-height;
  if(!faces.some(poly=>poly.some(p=>clearance(p)<-1e-6)))return;
  // Both surfaces are planar inside each piece. Splitting on their
  // intersection keeps the grade continuous across adjacent triangles.
  cut(faces,clearance);
  function index(p){
    if(p.out!==undefined)return p.out;
    const y=Math.max(p.y,grid(p.x,p.z)+height);
    if(p.i!==undefined&&y===p.y)return p.i;
    const j=base*4;
    const i=B.v(p.x,y,p.z,0,1,0,p.u,p.v,B.C[j]/32768,B.C[j+1]/32768,B.C[j+2]/32768);
    B.C[i*4+3]=Math.round(p.fade);
    if(p.edge&&p.i===undefined){
      const a=p.edge===1?0:p.edge===2?1:2,key=edgeKey(tri[a].i,tri[(a+1)%3].i);
      if(!joins.has(key))joins.set(key,[]);
      joins.get(key).push(i);
    }
    return p.out=i;
  }
  let first=true;
  for(const poly of faces)for(let i=2;i<poly.length;i++){
    const a=poly[0],b=poly[i-1],c=poly[i];
    if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))<1e-9)continue;
    const x=index(a),y=index(b),z=index(c);
    if(first&&B.I.BYTES_PER_ELEMENT===2&&Math.max(x,y,z)>=65535)B.indexRoom(0,true);
    if(first){B.I[k]=x;B.I[k+1]=y;B.I[k+2]=z;first=false}
    else B.tri(x,y,z);
  }
}

// A grid crossing on a shared edge may be needed by just one of its
// triangles. Split its untouched neighbour at precisely the same vertices.
// This prevents small cracks when coordinates are rounded to Float32.
function stitch(B,first,end,oldCount,joins){
  for(let k=first;k<end;k+=3){
    if(B.I[k]>=oldCount||B.I[k+1]>=oldCount||B.I[k+2]>=oldCount)continue;
    let ring;
    for(let n=0;n<3;n++){
      const a=B.I[k+n],b=B.I[k+(n+1)%3],points=joins.get(edgeKey(a,b));
      if(!points){ring?.push(a);continue}
      if(!ring)ring=Array.from(B.I.subarray(k,k+n));
      const distance=i=>(B.P[3*i]-B.P[3*a])**2+(B.P[3*i+2]-B.P[3*a+2])**2;
      ring.push(a,...points.sort((i,j)=>distance(i)-distance(j)));
    }
    if(!ring)continue;
    const a=B.I[k],b=B.I[k+1],c=B.I[k+2];
    const avg=(A,n,i)=>(A[a*n+i]+A[b*n+i]+A[c*n+i])/3;
    const m=B.v(avg(B.P,3,0),avg(B.P,3,1),avg(B.P,3,2),0,1,0,
      B.U?avg(B.U,2,0):0,B.U?avg(B.U,2,1):0,
      B.C[4*a]/32768,B.C[4*a+1]/32768,B.C[4*a+2]/32768);
    B.C[4*m+3]=Math.round(avg(B.C,4,3));
    for(let i=1;i<ring.length;i++)B.tri(m,ring[i-1],ring[i]);
    B.I[k]=m;B.I[k+1]=ring.at(-1);B.I[k+2]=ring[0];
  }
}

export function clearCrests(B,first,field,paint=0){
  const height=.035+paint,end=B.ni,oldCount=B.nv,joins=new Map();
  for(let i=first;i<end;i+=3){
    const a=3*B.I[i],x=B.P[a],z=B.P[a+2];
    const f=field.fine?.contains(x,z)?field.fine:field;
    if(hidden(B.P,a,3*B.I[i+1],3*B.I[i+2],f,height,paint))
      repair(B,i,f,height,joins);
  }
  if(joins.size)stitch(B,first,end,oldCount,joins);
}
