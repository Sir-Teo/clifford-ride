// Grass shoulders at the two places where the walk leaves the kerb.
// Centre, normal from pavement to grass, height above the terrain.
// The offsets are half the width of 268 or 567 plus 2.1 m of pavement.
const cuts=[
  [890.14474+.92907128*5.9,-539.5663+.36990074*5.9,.92907128,.36990074,.255],
  [921.35095+.38893106*6.6,-500.14948-.92126686*6.6,.38893106,-.92126686,.275]
];
const run=1.68,half=1.04,flare=.9;
export function shoulderLift(x,z){
  for(const [a,b,u,v,h] of cuts){
    const dx=x-a,dz=z-b,d=dx*u+dz*v;
    if(d<-.015||d>run)continue;
    return h*Math.max(0,1-(Math.max(0,d)+Math.max(0,Math.abs(dx*v-dz*u)-half)*run/flare)/run);
  }
  return 0;
}

export function grassShoulders({ground,buf,lin}){
  const colour=lin('#80965a');
  for(const [a,b,u,v,h] of cuts){
    const B=buf('plain',a,b);
    const point=(s,d)=>{
      const x=a+u*d+v*s,z=b+v*d-u*s;
      return [x,ground(x,z)+(d>0?-.018:h-.002),z];
    };
    const l=point(-half,-.01),r=point(half,-.01);
    const L=point(-half,run),R=point(half,run);
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    B.quad(l,L,R,r,[u*h/run,.99,v*h/run],uv,colour);
    // Fan each end down to the lawn along the back of the kerb.
    for(const s of [-1,1]){
      const edge=point(s*(half+flare),.02);
      const p=s<0?[l,edge,L]:[r,R,edge],k=B.nv;
      for(const [x,y,z] of p)B.v(x,y,z,s*v*h/run,.99,-s*u*h/run,0,0,...colour);
      B.tri(k,k+1,k+2);
    }
  }
}
