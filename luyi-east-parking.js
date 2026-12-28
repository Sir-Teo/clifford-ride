// Parallel spaces on the concrete itself, without a lowered pavement.
// Stations on 绿怡东路 run north. Leave both turning mouths open, and
// stagger the occupied edges so two estate buses can pass between rows.
const pitch=6.2;
const south={x:94.3,z:-27,side:-1},middle={x:94.4,z:-57.8,side:-1},north={x:101.4,z:-99,side:1};
const groups=[south,middle,north];
export const eastRows=r=>r.i===580&&r.n==='绿怡东路'&&r.w===9&&!r.one&&
  r.p[3]?.join()==='97.7,-12.7'&&r.p[6]?.join()==='98.1,-113.2';

export function luyiEastParking(D){
  const r=D.roads?.[580];
  if(D.luyiEastCars||!D.items||r?.[4]!=='绿怡东路'||r[1]!==9||r[3]||
    r[5]?.join()!=='1154,892,1061,485,976,202,999,-5975')return D;
  const cars=[];
  for(const {x,z,side} of groups){
    for(const centre of [z,z-pitch])
      cars.push([x*10,Math.round(centre*10),4,side>0?314:0]);
  }
  return {...D,items:D.items.concat(cars),luyiEastCars:cars};
}

export function eastDividers(draw){
  // On this straight z = 91.5 - station to within 2 mm.
  for(const {z} of groups)for(const side of [-1,1]){
    // Only short white cross-strokes are visible, not outlined boxes.
    for(let j=0;j<=2;j++)draw(91.5-z+pitch*(j-.5),side);
  }
}

// Pull in *before* the usual short-range avoidance probe reaches the
// first bumper. Hold the lane across the Fifth Street gap. Allow 2.6 m
// of parked body, 5.3 m of bus and a margin for steering lag.
export function eastParkingShift(z,dir,bus){
  const gap=dir>0?Math.max(z-north.z,north.z-pitch-z):Math.max(z-south.z,middle.z-pitch-z);
  if(gap>=14)return 0;
  const t=Math.min(1,(14-gap)/5);
  return (bus?1.18:.84)*t*t*(3-2*t);
}
