// Clifford School and C区. Visual comparison against Esri World Imagery
// (level 17, near 22.9652 N 113.323 E). Blocks and broad roof groups only.
// Openings, individual finishes and planting positions are estimates.
// Original footprints © OpenStreetMap contributors, ODbL. Coordinates in dm.
const southWest='2599,-113,2602,577,3052,574,3048,-116';

// The two enclosed courts use the same narrow cut as tools/places.py so
// the ride's single-ring walls, collision and roof all describe the voids.
const courtWing=[
  2599,-113,2600,55,2720,55,2720,-5,2930,-5,2930,120,2720,120,2720,57,2600,57,
  2601,414,2720,414,2720,355,2930,355,2930,480,2720,480,2720,416,2601,416,
  2602,577,3052,574,3048,-116
];

// Move clumps as a unit, keeping species, spacing, sequence and scale.
// Clear the gym apron, covered court edge, and the theatre entrance posts.
const planting=[
  // xmin, zmin, xmax, zmax, delta x, delta z
  [2680,-4030,2720,-3990,-160,270],
  [2830,-4030,2890,-3990,-270,290],
  [3540,-3940,3570,-3900,-60,-55],
  [3290,-1660,3380,-1470,-32,-72]
];

export function campusLayout(data){
  const b=data.buildings;
  if(b[766]?.[0]!==7 || b[766][4].join(',')!==southWest ||
     b[5773]?.[4]?.[0]!==3346 || b[3522]?.[4]?.[0]!==4220)return data;
  const buildings=b.slice();
  buildings[766]=b[766].slice();
  buildings[766][4]=courtWing.slice();

  // Sixteen pairs of terrace rows. The first pair has a continuous band
  // of tile across all three groups. It carries on for four more pairs
  // along the east edge only. Retain the existing lots and door matches.
  for(let i=3522;i<=4332;i++){
    const [style,,,name,ring,roof]=b[i];
    if(style!==0 || name || (roof!==1 && roof!==2))continue;
    const [x,z]=ring;
    if(x<4220 || x>5940 || z< -5900 || z>800)continue;
    const form=z< -5300 || (x>=5210 && z< -3750) ? 1 : 2;
    if(roof!==form){
      buildings[i]=b[i].slice();
      buildings[i][5]=form;
    }
  }

  const items=data.items.map(t=>{
    const [x,z,k]=t;
    if(k>2 || x<2680 || x>3570 || z< -4030 || z> -1470)return t;
    for(const [x0,z0,x1,z1,dx,dz] of planting){
      if(x>=x0 && x<=x1 && z>=z0 && z<=z1)return [x+dx,z+dz,...t.slice(2)];
    }
    return t;
  });
  return {...data,buildings,items};
}
