// Three pairs of shared thresholds on the western rise. The two entries
// on each street return to the unmodified terrain before the kerb.
// See docs/cuiyi-porches.md for photographic evidence and estimates.
import {refine} from './yiyun-basin.js';

// Source half, x and z of paired opening, last unchanged row at kerb,
// length of the transition from road camber, fall back from the kerb
// and edge of the surface where the tiles finish.
const pairs=[
  [[49,-100.95,-503.7,-501,1,-.017,-500.9], [55,-101.3,-488.5,-496,5,.384,-492.24]],
  [[48,-73.2,-503.4,-501,1,-.017,-500.9], [871,-73.6,-487.6,-496,6,.104,-492.24]],
  [[42,-72.35,-565,-558,4,-.071,-557.6], [898,-73.35,-549.2,-553,2,.022,-553]]
];

export function porchGrid(grid,D){
  if(D&&(!D.sixteen||D.roads?.[599]?.[4]!=='绿怡十七街'||D.terrain?.step!==12||
     !pairs.every(pair=>pair.every(([i,x,z])=>{
       const b=D.buildings?.[i];
       return b?.[4].some((a,j,p)=>!(j%2)&&Math.abs(a*.1-x)<.12&&Math.abs(p[j+1]*.1-z)<.12);
     }))))return;
  if(Math.abs(grid(-94,-496)-19.93)>.001||Math.abs(grid(-82,-556)-21.03)>.001)return;
  return pairs.map((pair,i)=>refine(grid,i===0?-106:-82,i===2?-568:-508,13,25,(x,z,h)=>{
    for(const [,X,Z,kerb,d,dy] of pair){
      const side=Math.sign(Z-kerb),a=(z-kerb)*side,b=(z-Z)*side;
      // Keep the whole 1.88 m landing on a single shallow plane. Return
      // to the old grade under the central lobby and either garden.
      const k=Math.min(1,(3-b)/2,(3.9-Math.abs(x-X))/2);
      if(a<=0||k<=0)continue;
      const level=grid(X,kerb)+dy+.01*(x-X);
      // At the two short connections the road reaches full camber
      // within a metre. Limit each side of the fan to a 14.5% grade.
      const foot=grid(x,kerb);
      const target=a>d?level:foot+a*Math.max(-.145,Math.min(.145,(level-foot)/d));
      return h+(target-h)*k;
    }
    return h;
  },undefined,undefined,1));
}

export function porchSill(site,e,ground){
  if(site.roadIndex!==598&&site.roadIndex!==599)return;
  const {x,z}=e;
  const row=pairs[site.roadIndex===599?2:x< -90?0:1].find(([,X,Z])=>Math.abs(X-x)<.01&&Math.abs(Z-z)<.01);
  if(!row)return;
  // The tiled strip sits 144 mm above the soil, instead of the 55 mm
  // used for the plain entrance pad. Keep one 66 mm lip above it.
  const grade=ground(x+e.nx*1.38,z+e.nz*1.38)+.144;
  for(const u of [-1,0,1])for(const d of [0,.8,1.4]){
    const h=ground(x+e.dx*u+e.nx*d,z+e.dz*u+e.nz*d);
    if(Math.abs(grade-.144-h)>.038)return;
  }
  e.sill=row[0];
  e.grade=grade;
  e.steps=1;
  e.y=grade+.066;
}

export const seventeenSills=pairs[2];

export function porchLift(x,z,i){
  const pair=i===599?seventeenSills:pairs[x< -90?0:1];
  for(const [,X,Z,,,,lip] of pair){
    const d=(z-Z)*Math.sign(lip-Z),end=Math.abs(lip-Z)+.065;
    if(d<1.325||d>end)continue;
    if(Math.abs(x-X)<=.93+.195*Math.max(0,1-(end-d)/.51))return .144;
  }
  return 0;
}
