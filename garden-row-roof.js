// One tiled hip roof over both arms of the third storey. The shorter
// span either meets the main ridge or keeps the same pitch and drops.
export function gardenRowRoof({a,b,k,high,ceramic,lin,P,N,tile,ridge,red,rowPlan,matchPitch=false}){
  const h=high+.097,rise=rowPlan.rise,H=h+rise;
  const left=-a-.476,right=a+.476,rear=-b-.476,front=b+.476;
  const jamb=k-.37,court=.4+.37;
  const rearRun=(court-rear)/2,wingRun=(right-jamb)/2;
  const A=[left,h,rear],B=[right,h,rear],C=[right,h,front];
  const D=[jamb,h,front],E=[jamb,h,court],F=[left,h,court];
  // At a uniform pitch the valley ends where the two narrower faces
  // meet. A short diagonal hip then carries the ridge up to the main one.
  const arm=matchPitch?rearRun:wingRun,level=h+rise*wingRun/arm;
  const elbow=[right-arm,H,rear+rearRun];
  const west=[left+rearRun,H,elbow[2]],tip=[right-wingRun,level,front-wingRun];
  const joint=matchPitch?[tip[0],level,court-wingRun]:elbow;

  // Eaves wind counterclockwise in (u,v). In 3D with y up this order
  // would give downward normals unless the villa is mirrored.
  const X=N(1,0,0),Z=N(0,0,1),mirror=X[0]*Z[2]<X[2]*Z[0];
  const rim=[A,B,C,D,E,F];
  // Only the underside and six outer edges show below the tile.
  // Follow the notch without closing off the terrace.
  if(ceramic){
    const white=lin('#f7f6ef'),clay=lin('#994634'),base=ceramic.nv;
    const tri=(a,b,c)=>mirror?ceramic.tri(a,c,b):ceramic.tri(a,b,c);
    for(const [x,,z] of rim)ceramic.v(...P(x,h-.135,z),0,-1,0,0,0,...white);
    tri(base,base+1,base+4);tri(base,base+4,base+5);
    tri(base+1,base+2,base+3);tri(base+1,base+3,base+4);
    for(const [i,[x,,z]] of rim.entries()){
      const [X,,Z]=rim[(i+1)%6],l=Math.hypot(X-x,Z-z);
      const n=N((Z-z)/l,0,(x-X)/l);
      for(const [lo,hi,c] of [[h-.135,h-.049,white],[h-.049,h,clay]]){
        const t=ceramic.nv;
        for(const p of [[x,lo,z],[x,hi,z],[X,hi,Z],[X,lo,Z]])
          ceramic.v(...P(...p),...n,0,0,...c);
        tri(t,t+1,t+2);tri(t,t+2,t+3);
      }
    }
  }
  function slope(run,A,B,...peaks){
    const length=Math.hypot(B[0]-A[0],B[2]-A[2]);
    const dx=(B[0]-A[0])/length,dz=(B[2]-A[2])/length;
    const slant=Math.hypot(run,rise),n=N(dz*rise/slant,run/slant,-dx*rise/slant);
    const t=tile.nv;
    for(const p of [A,B,...peaks]){
      // Measure texture distances along the eave and up the incline.
      const u=(p[0]-A[0])*dx+(p[2]-A[2])*dz;
      tile.v(...P(...p),...n,u/2.27,((p[1]-h)/rise)*slant/2.27,...red);
    }
    for(let i=1;i<=peaks.length;i++){
      if(mirror)tile.tri(t,t+i,t+i+1);
      else tile.tri(t,t+i+1,t+i);
    }
  }
  slope(rearRun,A,B,elbow,west);
  const fold=matchPitch?[joint]:[];
  slope(arm,B,C,tip,...fold,elbow);
  slope(arm,C,D,tip);
  slope(arm,D,E,joint,tip);
  slope(rearRun,E,F,west,elbow,...fold);
  slope(rearRun,F,A,west);
  // Cap convex joints only. E to joint is the draining valley.
  if(ridge){
    ridge(A,west);ridge(B,elbow);ridge(C,tip);ridge(D,tip);ridge(F,west);
    ridge(west,elbow);ridge(joint,tip);
    if(matchPitch)ridge(elbow,joint);
  }
  return rim;
}
