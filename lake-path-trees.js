import {segmentDistance} from './navigation.js';

// Small adjustments to the original planting after the west walk and
// lookout have placed their beds. Coordinates are in game metres. Match
// each trunk by position as the order differs between graphics modes.
const beds=[
  // West bank, including the two sides of the lookout approach.
  [278,432.3,278.36,432.3],
  [276,745.3,276.18,745.3],
  [267.4,774.07,267.22,772.63],
  // Behind the open pavilion and beside the sand court entrance.
  [328.3,816.5,328.3,813.44],
  [328.7,819.2,323.84,819.2],
  [327.8,843.4,327.44,843.4],
  // Across the south walk, in the gaps between the taller trees.
  [444.8,824.5,444.8,825.22],
  [468.6,824.1,468.6,824.82],
  [516.4,819.7,515.86,819.16],
  [538.1,815.9,538.1,815.54],
  [545.5,816.1,545.5,817.24]
];

// The raised path can be several metres above the roots. Leave them on
// the bank but give low forks room over the paving. The lowest broadleaf
// sprays start about 3.1 model metres up. Those further out are higher.
function raiseFork(t,walk,ground){
  const q=[];
  let near=1.2+5.6*t.s,x,z;
  for(let i=1;i<walk.p.length;i++){
    const d=segmentDistance(t.x,t.z,walk.p[i-1],walk.p[i],q);
    if(d<near){near=d;x=q[1];z=q[2]}
  }
  if(x==null)return;
  const branch=(3.08+.38*Math.max(0,(near-1.2)/t.s-1.1))*t.s;
  const drop=ground(x,z)-ground(t.x,t.z);
  // Allow for 2.7 m over the walk, 17 cm between paving and root
  // offsets, and 72 cm for leaves dipping below their branches.
  const lift=Math.min(1.82,(drop+3.59)/branch);
  if(t.stretch!=null)t.stretch=Math.max(t.stretch,lift);
  else if(lift>1.04){
    // Use the broadleaf model for this clearance estimate. Set its
    // pose after the usual random draw to keep other trees unchanged.
    t.crown=0;
    t.crownPose={stretch:Math.max(1.16,lift)};
  }
}

export function clearLakePaths(items,roads,ground){
  if(roads[718]?.p[1]?.join()!=='329.9,822.8'||roads[713]?.p[0]?.join()!=='329.9,822.8')return;
  for(const t of items){
    if(t.k!==0||t.x<260||t.x>597||t.z<430||t.z>845)continue;
    for(const [x,z,X,Z] of beds){
      if(Math.abs(t.x-x)>.005||Math.abs(t.z-z)>.005)continue;
      t.x=X;t.z=Z;
      break;
    }
    if(t.x>328&&t.z>602)raiseFork(t,roads[713],ground);
  }
}
