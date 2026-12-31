export const survey=[
  [693,600.7,-575.4,755.6,-575.8],
  [672,619.3,-533.8,803.3,-534.4],
  [692,670.5,-493.4,897.5,-494.2],
  [691,721.6,-453,961.1,-453.8],
  [690,772.7,-412.7,977.1,-413.4],
  [174,823.8,-372.3,983.8,-372.8],
  [251,856.5,-330.6,1107.1,-331.5],
  [703,856.9,-289.8,1129.6,-290.7],
  [259,857,-249.1,1132.5,-250],
  [261,857.2,-208.3,1120.2,-209.2],
  [702,857.3,-167.5,1107.6,-168.4],
  [701,857.4,-126.8,1108.4,-127.6],
  [700,857.5,-86,1130,-86.9],
  [699,857.7,-45.2,1158.7,-46.1],
];
export const aquRoads=survey.map(([i])=>i);
// Some map features cross several districts. Only change the name and
// kerb profile on the portion between this district's two intersections.
const stretches=new Map(survey.map(([id,x,,X])=>[id,[x,id===174?999.8:X]]));
export function aquStreet(id,x){
  const range=stretches.get(id);
  return !!range&&x>=range[0]&&x<=range[1];
}

// The same through street also has local names in C and B.
export function fuxiangName(r,x){
  return r?.n&&aquStreet(r.i,x)?r.n.replace(/^福华/,'福祥'):r?.n;
}

// Imagery shows 福临十一街 on this stretch of the continuous 11th Street
// axis. The shared map name 福华十一街 is correct in C区, further west.
export function fulinName(r,x){
  if(!r?.n||!r.p?.[2]||x<r.p[1][0]||x>r.p[2][0])return r?.n;
  return [174,251,703,259,261,702,701,700,699,258,709].includes(r.i)
    ?r.n.replace(/^福华/,'福临'):r.n;
}

export function villaName(r,x){
  const name=fuxiangName(r,x);
  return name!==r.n?name:fulinName(r,x);
}

// Split only the painted and searchable lines. Ride starts and turns
// still use the continuous road and its original distance coordinates.
export function labelSections(r){
  if(!r.n?.startsWith('福华')||!r.n.endsWith('街'))return r;
  const parts=[];
  const nameAt=i=>villaName(r,(r.p[i][0]+r.p[i+1][0])/2);
  for(let a=0,b;a<r.p.length-1;a=b){
    const n=nameAt(a);
    b=a+1;
    while(b<r.p.length-1&&nameAt(b)===n)b++;
    if(!a&&b===r.p.length-1&&n===r.n)return r;
    parts.push({...r,n,source:r,p:r.p.slice(a,b+1),
      L:r.L.slice(a,b+1).map(d=>d-r.L[a]),len:r.L[b]-r.L[a]});
  }
  return parts;
}
