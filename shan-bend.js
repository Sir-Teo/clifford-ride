import {grassBlock} from './shan-pavers.js';
// Thin wedge between the two outside stalls and the continuous sweep
// of grass blocks underneath the trees on the inside of the turn.
// Each pair runs from the road lip to the soil at the back of the bay.
const fans=[
  [[-1191.73,375.22,-1197.01,377.61],[-1190.72,376.80,-1195.12,380.58]],
  [[-1188.76,364.46,-1182.96,364.47],[-1188.76,365.72,-1182.96,365.72],
   [-1188.22,369.69,-1182.69,367.74],[-1186.56,373.24,-1182.15,369.46]],
  [[-1184.28,375.90,-1179.88,372.12],[-1181.07,377.96,-1178.35,373.07],
   [-1177.24,379.16,-1176.73,373.36],[-1174.78,379.16,-1174.78,373.36]]
];

// Share a diagonal between the drawn faces, the riding surface and
// the two inspection covers. These sections narrow on the inside.
const faces=[];
for(const row of fans)for(let j=1;j<row.length;j++){
  const p=row[j-1],q=row[j];
  const a=p.slice(0,2),b=p.slice(2),c=q.slice(2),d=q.slice(0,2);
  for(const [A,B,C,j,k] of [[a,b,c,1,2],[a,c,d,2,3]]){
    const u=B[0]-A[0],v=B[1]-A[1],U=C[0]-A[0],V=C[1]-A[1];
    const det=u*V-v*U;
    faces.push({A,B,C,u,v,U,V,det,j,k});
  }
}

export function bendLift(x,z,ground){
  if(z<364.45||z>380.59||x< -1197.02||x> -1174.77)return 0;
  for(const {A,B,C,u,v,U,V,det} of faces){
    const a=x-A[0],b=z-A[1],s=(a*V-b*U)/det,t=(b*u-a*v)/det;
    if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)
      return (1-s-t)*ground(...A)+s*ground(...B)+t*ground(...C)+.084-ground(x,z);
  }
  return 0;
}

const level=()=>0;
export const onBendPavers=(x,z)=>bendLift(x,z,level)>0;

export function bendCut(x,z){
  return x> -1189&&x< -1185&&z>=364&&z<374.3||
    x>=-1185&&x< -1174.75&&z>374.6&&z<380;
}

export function bendPaving({ground,buf,mats}){
  mats.shanPaver??=grassBlock();
  const paver=buf('shanPaver',-1189,374);
  for(const {A,B,C,u,v,U,V,det,j,k} of faces){
    const h=ground(...A),m=ground(...B)-h,n=ground(...C)-h;
    const nx=(n*v-m*V)/det,nz=(m*U-n*u)/det,len=Math.hypot(1,nx,nz);
    // The inner sweep east of the dark car has dotted dividers.
    // Use the half-rows of pale plugs already on the tile margins.
    const e=A[0]> -1185?0:.04;
    const uv=[[e,0],[e,1],[1-e,1],[1-e,0]];
    const put=([x,z],i)=>paver.v(x,ground(x,z)+.084,z,nx/len,1/len,nz/len,...uv[i],.86,.86,.86);
    const a=put(A,0),b=put(B,j),c=put(C,k);
    if(det<0)paver.tri(a,b,c);
    else paver.tri(a,c,b);
  }
  // Two round collars between the blue and black cars. The castings
  // follow the twist of the pavers instead of a horizontal plane.
  for(const [x,z] of [[-1193.03,377.08],[-1195.36,378.22]]){
    const p=(u,v)=>[x+u,ground(x+u,z+v)+bendLift(x+u,z+v,ground)+.012,z+v];
    buf('laneIron',x,z).quad(p(-.41,-.41),p(-.41,.41),p(.41,.41),p(.41,-.41),
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[1.24,1.11,.92]);
  }
  // A dark square cover turns across the grid in the next empty bay.
  // The four collar strips and centre share edges on the sloping pad.
  const hatch=buf('plain',-1181,375);
  const at=(u,v)=>{
    const x=-1181.22+u+.18*v,z=374.65+v-.18*u;
    return [x,ground(x,z)+bendLift(x,z,ground)+.012,z];
  };
  const plate=(a,b,l,r,c)=>hatch.quad(at(a,l),at(a,r),at(b,r),at(b,l),
    [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[c,c*.96,c*.91]);
  plate(-.29,.29,-.29,.29,.064);
  for(const f of [-.37,.29]){
    plate(f,f+.08,-.37,.37,.244);
    plate(-.29,.29,f,f+.08,.244);
  }
  for(const row of fans)for(let j=1;j<row.length;j++){
    const [,,x,z]=row[j-1],[,,X,Z]=row[j],r=Math.hypot(z-Z,x-X);
    const edge=(x,z,d)=>[x,ground(x,z)+.084-d,z];
    buf('plain',x,z).quad(edge(x,z,0),edge(X,Z,0),edge(X,Z,.22),edge(x,z,.22),
      [(Z-z)/r,0,(x-X)/r],[[0,0],[r,0],[r,.22],[0,.22]],[.31,.286,.242]);
  }
}

// The dark green two-leaf cabinet stands against the end wall behind
// the black car. No label or function could be resolved.
export function bendCabinet({box,walls,ground}){
  const x=-1199.49,z=378.91,y=ground(x,z),a=.0698;
  function part(u,v,d,w,h,l,c){
    box('metal',x+Math.cos(a)*u+Math.sin(a)*d,y+v,z+Math.cos(a)*d-Math.sin(a)*u,w,h,l,c,a);
  }
  part(0,-.19,0,.664,.41,1.71,'#aaa598');
  part(0,.22,0,.569,1.38,1.55,'#1a3834');
  part(0,1.593,0,.626,.074,1.63,'#244c42');
  for(const sign of [-1,1]){
    const v=sign*.378;
    part(.292,.259,v,.027,1.289,.732,'#234940');
    part(.321,.768,sign*.083,.042,.193,.032,'#a9a89a');
    part(.311,1.272,v,.021,.089,.144,'#89938c');
    for(let i=0;i<4;i++)part(.314,.355+i*.049,v,.033,.023,.365,'#162d29');
  }
  walls.push([x-.061,z-.834,x+.061,z+.834]);
}

export function bendPlanting(){
  // Lamp over the verge between the blue bins and the bend.
  const out=[{x:-1194.97,z:364.65,k:3,s:-.09}];
  for(const [i,[x,z,s]] of [
    [-1198.19,379.54,.83],[-1194.66,384.54,.68],
    [-1181.05,367.64,.93],[-1178.44,371.27,.96],[-1174.61,371.42,.89]
  ].entries())out.push({k:0,x,z,s,azimuth:i*2.44,stretch:1.28+i*.044,c:[.85,1.07,.71]});
  for(let j=0;j<11;j++){
    const x=-1195.85-j%5*.83,z=365.75+Math.floor(j/5)*.81+.13*Math.sin(j*1.15);
    out.push({x,z,k:2,s:.76+.05*(j%3),azimuth:1.52*j,c:[.73,1.09,.7]});
  }
  return out;
}
