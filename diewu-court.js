// Camera and aerial calibration for the short path beside 青怡路.
// Coordinates in docs/diewu-court.md. Keep the street ends and the
// original course across the junction to the north.
const onLine=z=>[-318.8-.3*(z-89.6)/54.8,z];
export const courtPath=[
  onLine(115.4),[-319.07,116.8],[-319.38,118.31],[-319.78,119.87],
  [-320.42,121.49],[-321.178,122.99],[-321.912,124.22],[-322.478,125.31],
  [-322.842,126.52],[-322.97,127.73],[-322.98,132.32],[-322.9,133.47],
  [-322.57,134.68],[-321.98,135.76],[-321.06,136.91],[-320.13,137.98],
  [-319.48,139.07],[-319.19,140.12],onLine(141.33)
];

// Match the three side bays and the last diagonal after diewuParking.
// The path dogleg moves that diagonal one opening west along 十街.
const pulls=[
  [-3161,1124,-208,-209,-3187,1274,-157,-157],
  [-3161,1208,-208,105,-3187,1301,-157,157],
  [-3160,1344,-208,-209,-3187,1328,-157,-157],
  [-3217,1367,262,263,-3267,1367,262,263]
];

export function tenthCourt(D,graded){
  if(!D.diewuBays||D.tenthCourt||D.roads[480]?.join()!=='10,1.5,0,0,,-3188,896,-3191,1444'||
    D.roads[85]?.[5]?.slice(-4).join()!=='-3118,4046,-3133,895'||
    D.buildings[1105]?.[4]?.slice(0,4).join()!=='-3231,1221,-3231,1175')return D;
  const cars=new Map(),move=new Map(),row=new Set();
  const parkingMouth=new Map(D.parkingMouth),diewuBays=new Set(D.diewuBays);
  let diagonal;
  for(const [x,z,a,b,X,Z,A,B] of pulls){
    const old=D.bays.find(t=>t[0]===x&&t[1]===z&&t[2]===a);
    const car=D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===4&&t[3]===b);
    if(!old||!car)return D;
    const bay=[X,Z,A];
    move.set(old,bay);
    cars.set(car,[X,Z,4,B,...car.slice(4)]);
    if(a===262){
      if(!diewuBays.delete(old)||parkingMouth.get(old)?.join()!=='-3232,1394,262')return D;
      diewuBays.add(bay);
      parkingMouth.set(bay,parkingMouth.get(old));
      parkingMouth.delete(old);
      diagonal=bay;
    }else row.add(bay);
  }
  // Retain the tree and shrub on each side of the moved diagonal.
  for(const [x,z,k,X,Z] of [[-3274,1387,0,-3249,1387],[-3289,1381,2,-3299,1381]]){
    const t=D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===k);
    if(!t)return D;
    cars.set(t,[X,Z,...t.slice(2)]);
  }
  for(const [old,bay] of move){
    graded.delete(old);
    graded.add(bay);
  }
  return {...D,diewuBays,parkingMouth,tenthCourt:{row,diagonal},bays:D.bays.map(b=>move.get(b)??b),
    items:D.items.map(t=>cars.get(t)??t)};
}
