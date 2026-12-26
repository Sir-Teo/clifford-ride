// One tiled hip roof over both arms of the third storey. The shorter span
// of the projecting room needs a steeper pitch to meet the same ridge.
export function gardenRowRoof({a,b,k,high,block,P,N,tile,ridge,red,rowPlan}){
  const h=high+.097,rise=rowPlan.rise,H=h+rise;
  const left=-a-.476,right=a+.476,rear=-b-.476,front=b+.476;
  const jamb=k-.37,court=.4+.37;
  const rearRun=(court-rear)/2,wingRun=(right-jamb)/2;
  const A=[left,h,rear],B=[right,h,rear],C=[right,h,front];
  const D=[jamb,h,front],E=[jamb,h,court],F=[left,h,court];
  const elbow=[right-wingRun,H,rear+rearRun];
  const west=[left+rearRun,H,elbow[2]],tip=[elbow[0],H,front-wingRun];

  // L-shaped soffit and flush clay fascia, split across the inside corner.
  for(const [x,z,Z] of [[left,rear,court],[jamb,court,front]]){
    const u=(x+right)/2,v=(z+Z)/2;
    block(u,h-.135,v,right-x,.086,Z-z,'#f7f6ef','white');
    block(u,h-.049,v,right-x,.049,Z-z,'#994634','white');
  }

  // Eaves wind counterclockwise in (u,v). In 3D with y up this order
  // would give downward normals unless the villa is mirrored.
  const X=N(1,0,0),Z=N(0,0,1),mirror=X[0]*Z[2]<X[2]*Z[0];
  function slope(run,A,B,...peaks){
    const length=Math.hypot(B[0]-A[0],B[2]-A[2]);
    const dx=(B[0]-A[0])/length,dz=(B[2]-A[2])/length;
    const slant=Math.hypot(run,rise),n=N(dz*rise/slant,run/slant,-dx*rise/slant);
    const t=tile.nv;
    for(const p of [A,B,...peaks]){
      // Measure texture distances along the eave and up the incline.
      const u=(p[0]-A[0])*dx+(p[2]-A[2])*dz;
      tile.v(...P(...p),...n,u/2.27,(p[1]===h?0:slant)/2.27,...red);
    }
    for(let i=1;i<=peaks.length;i++){
      if(mirror)tile.tri(t,t+i,t+i+1);
      else tile.tri(t,t+i+1,t+i);
    }
  }
  slope(rearRun,A,B,elbow,west);
  slope(wingRun,B,C,tip,elbow);
  slope(wingRun,C,D,tip);
  slope(wingRun,D,E,elbow,tip);
  slope(rearRun,E,F,west,elbow);
  slope(rearRun,F,A,west);
  // Cap convex joints only. E to elbow is the draining valley.
  ridge(A,west);ridge(B,elbow);ridge(C,tip);ridge(D,tip);ridge(F,west);
  ridge(west,elbow);ridge(elbow,tip);
}
