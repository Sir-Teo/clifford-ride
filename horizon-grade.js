import {axis} from './horizon-shoulder.js';
import {kerbFrame} from './kerb-frame.js';

// Short section of 祈福天湖一街 behind the entrance booth. Positive
// offsets go uphill. Chainage runs from the roundabout towards 10座.
// See docs/horizon-grade.md for the fit and uncertainty.
// Along-road distance, inferred height and longitudinal slope.
const north=[
  [24,30.46,0],[45,30.30,-.02],[66,29.45,-.036],
  [88,28.55,-.052],[104,27.99,-.017],[116,27.81,-.03],
  [132,26.94,-.064],[148,25.68,-.093],[165,23.71,-.124],[192,19.86,-.15]
];
function grade(control,d){
  let i=1;
  while(i<control.length-1&&d>control[i][0])i++;
  const [a,h,r]=control[i-1],[b,H,R]=control[i],t=(d-a)/(b-a),s=1-t;
  return h+(H-h)*t*t*(3-2*t)+(b-a)*t*s*(r*s-R*t);
}
const ramp=t=>Math.min(1,Math.max(0,t));

// Intersect perpendicular bisectors at each bend. Sharing the section
// between adjacent tangents keeps chainage continuous across the lane.
function sections(p){
  const q=p.slice(-10).reverse(),s=[];
  let d=0;
  for(let i=1;i<q.length;i++){
    const [a,b]=q[i-1],[x,z]=q[i],L=Math.hypot(x-a,z-b),u=(x-a)/L,v=(z-b)/L;
    s.push({a,b,x,z,u,v,d,L});
    d+=L;
  }
  for(const [i,e] of s.entries()){
    e.U=e.u+(s[i-1]||e).u;e.V=e.v+(s[i-1]||e).v;
    e.X=e.u+(s[i+1]||e).u;e.Z=e.v+(s[i+1]||e).v;
  }
  return s;
}

// The private side of the southern bend, past 5座 through 7座.
// Keep the taper clear of the cart and the mouth of the 242 gate road.
// See docs/horizon-south-grade.md and docs/horizon-shoulder.md.
const south=[
  [253,19.01,.016],[265,19.105,.011],[274,19.212,.013],
  [284,19.284,.005],[299,19.373,.006],[310,19.435,.004],
  [318,19.49,.021],[327,19.70,.022],[339,19.946,.016],
  [350,20.137,.022],[358,20.303,.014],[363,20.345,-.005]
];
const top={x0:1322,z0:200,nx:169,nz:121},bottom={x0:1274,z0:392,nx:121,nz:73};
function gridPatch({x0,z0,nx,nz},delta){
  const contains=(x,z)=>x>x0&&x<x0+nx-1&&z>z0&&z<z0+nz-1;
  function offset(x,z){
    const X=x-x0,Z=z-z0,i=Math.floor(X),j=Math.floor(Z);
    if(i<0||i>=nx-1||j<0||j>=nz-1)return 0;
    const u=X-i,v=Z-j,k=j*nx+i;
    const a=delta[k],b=delta[k+nx],c=delta[k+1+nx],d=delta[k+1];
    return u+v<=1?a+u*(d-a)+v*(b-a):c+(1-u)*(b-c)+(1-v)*(d-c);
  }
  return {contains,delta,offset,x0,z0,nx,nz};
}

function southGrade(grid,road){
  const {nx,nz,x0,z0}=bottom,delta=new Float32Array(nx*nz);
  if(road.slice(16,24).flat().join()!==axis.flat().join()||road[24]?.join()!=='1390.6,450.5')
    return gridPatch(bottom,delta);
  const frame=kerbFrame(road.slice(16,25),-223.45645374178648);
  // Keep the rubber strip on one plane across its full three-metre
  // road cell. The local tangent continues just past the mitred edge.
  const [X,Z]=frame.point(358.5,0),{u,v}=frame.span(358.5);
  for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){
    const x=x0+i,z=z0+j,p=frame.station(x,z,-4.59,6.86);
    if(!p)continue;
    const [s,n]=p;
    // The last metre cell must remain within the residential boundary.
    // On the tower side the grade eases back into the planted approach.
    const bank=4.59-.763*ramp((s-354)/8);
    const limit=Math.min(6.86,3.78+Math.max(0,s-314)*.32);
    const verge=ramp(Math.min((n+bank)/(bank-3.715),(limit-n)/(limit-3.722)));
    if(!verge||s<=253.31||s>=361.92)continue;
    const mix=ramp(Math.min((s-253.31)/10.37,(361.92-s)/12.5));
    const a=(x-X)*u+(z-Z)*v,b=(x-X)*v-(z-Z)*u;
    const atTable=ramp(Math.min((a+6.45)/3.52,(361.92-s)/1.11));
    const h=grid(x,z),table=20.522+.0775*a-.12*b;
    delta[j*nx+i]=verge*((1-atTable)*(grade(south,s)-.028*n-h)*mix+atTable*(table-h));
  }
  return gridPatch(bottom,delta);
}

function northGrade(grid,road){
  const {x0,z0,nx,nz}=top;
  const chain=sections(road),start=3.74,end=4.42;
  const delta=new Float32Array(nx*nz);
  for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){
    const x=x0+i,z=z0+j;
    for(const {a,b,x:X,z:Z,u,v,d,L,U,V,X:ex,Z:ez} of chain){
      const l=(x-a)*U+(z-b)*V,r=(X-x)*ex+(Z-z)*ez;
      if(l<0||r<0)continue;
      const s=d+l*L/(l+r),n=(x-a)*v-(z-b)*u;
      if(s<24||s>192||n>end||n< -6.08)continue;
      // A tighter cut beneath 13座 leaves its stair and foundation
      // supported. On the uphill side even the last interpolated faces
      // must return to the unmodified hill inside 天湖居.
      const edge=Math.min(6.08,5.12+Math.max(0,Math.abs(s-68)-14)*.24);
      const mix=ramp(Math.min((end-n)/(end-start),(s-24)/11,(192-s)/21,(edge+n)/(edge-3.78)));
      delta[j*nx+i]=(grade(north,s)+.009*n-grid(x,z))*mix;
      break;
    }
  }
  return gridPatch(top,delta);
}

export function horizonGrade(grid,road){
  const a=northGrade(grid,road),b=southGrade(grid,road);
  // Both grids follow the integer lattice. Keep the original 12 m
  // cells in the empty area between the two surveyed road sections.
  return {
    north:a,south:b,
    field:{x0:a.x0,z0:a.z0,step:1,contains:(x,z)=>a.contains(x,z)||b.contains(x,z)},
    offset:(x,z)=>(z<bottom.z0?a:b).offset(x,z)
  };
}

// Divide a 12 m DEM triangle first into 3 m faces and only then into
// metre faces where the road needs it. The outer faces stay on their
// original plane. Keep the first index triplet at its old address since
// other terrain cuts refer to that slot directly.
function refinedMesh({delta,x0,z0,nx,nz},grid,bounds,cols){
  const cells=[],tri=[],vertices=[],ids=new Map();
  function active(i,j,k,s){
    for(let v=0;v<=k;v++)for(let u=0;u<=k-v;u++)
      if(delta[i+s*u+(j+s*v)*nx])return true;
    return false;
  }
  function point(i,j){
    const k=j*nx+i;
    if(!ids.has(k)){
      const x=x0+i,z=z0+j;
      ids.set(k,vertices.length/3);
      vertices.push(x,grid(x,z),z);
    }
    return ids.get(k);
  }
  function face(i,j,k,s){
    if(k===1||!active(i,j,k,s)){
      tri.push(point(i,j),point(i,j+s*k),point(i+s*k,j));
      return;
    }
    const n=k===12?4:3,len=k/n;
    for(let v=0;v<n;v++)for(let u=0;u<n-v;u++){
      const a=i+u*len*s,b=j+v*len*s;
      face(a,b,len,s);
      if(u+v<n-1)face(a+len*s,b+len*s,len,-s);
    }
  }
  for(let j=0;j<nz-1;j+=12)for(let i=0;i<nx-1;i+=12)for(const q of [0,1]){
    const a=i+q*12,b=j+q*12,s=1-2*q;
    if(!active(a,b,12,s))continue;
    const index=6*((z0+j-bounds[2])/12*(cols-1)+(x0+i-bounds[0])/12)+q*3;
    cells.push([index,tri.length]);
    face(a,b,12,s);
  }
  function mesh(p,uv,idx,first,k){
    for(let j=0;j<vertices.length;j+=3){
      const v=first+j/3;
      p[v*3]=vertices[j];p[v*3+1]=vertices[j+1];p[v*3+2]=vertices[j+2];
      uv[v*2]=(vertices[j]-bounds[0])/(bounds[1]-bounds[0]);
      uv[v*2+1]=1-(vertices[j+2]-bounds[2])/(bounds[3]-bounds[2]);
    }
    for(let j=0;j<cells.length;j++){
      const [slot,start]=cells[j],end=cells[j+1]?.[1]??tri.length;
      for(let a=start;a<end;a++)idx[a<start+3?slot+a-start:k++]=first+tri[a];
    }
  }
  return {mesh,vertices:vertices.length/3,indices:tri.length-3*cells.length};
}

export function bendMesh(bend,grid,bounds,cols){
  const a=refinedMesh(bend.north,grid,bounds,cols),b=refinedMesh(bend.south,grid,bounds,cols);
  return {vertices:a.vertices+b.vertices,indices:a.indices+b.indices,north:a,south:b,
    mesh(p,uv,idx,first,k){
      a.mesh(p,uv,idx,first,k);
      b.mesh(p,uv,idx,first+a.vertices,k+a.indices);
    }};
}
