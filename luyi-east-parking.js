// Parallel spaces on the concrete itself, without a lowered pavement.
// Keep the west edge clear where the residential walls reach the kerb.
// The last two existing cars, south of First, are on the opposite side.
const pitch=6.2;
const groups=[[101.1,4.9],[101.2,-27],[101.3,-57.8],[101.4,-99]];
export const eastRows=r=>r.i===580&&r.n==='绿怡东路'&&r.w===9&&!r.one&&
  r.p[1]?.join()==='106.1,48.5'&&r.p[3]?.join()==='97.7,-12.7'&&r.p[6]?.join()==='98.1,-113.2';

export function luyiEastParking(D){
  const r=D.roads?.[580];
  if(D.luyiEastCars||!D.items||r?.[4]!=='绿怡东路'||r[1]!==9||r[3]||
    r[5]?.join()!=='1154,892,1061,485,976,202,999,-5975')return D;
  const cars=[];
  for(const [x,z] of groups){
    for(const centre of [z,z-pitch])
      cars.push([x*10,Math.round(centre*10),4,314]);
  }
  // Bring the two southbound cars' outer mirrors inside the kerb.
  const items=D.items.map(row=>{
    const [x,z,k,a]=row;
    if(k===4&&a===23&&(x===1057&&z===627||x===1071&&z===688))return [x+1,z,k,a];
    return row;
  });
  return {...D,items:items.concat(cars),luyiEastCars:cars};
}

export function eastDividers(draw){
  // On this straight z = 91.5 - station to within 2 mm. The two curved
  // sections use distances along the road. All marks end before the kerb.
  const pair=(d,side)=>{for(let j=0;j<=2;j++)draw(d+pitch*(j-.5),side)};
  for(const side of [-1,1]){
    pair(21.7,side);
    pair(55.8,side);
  }
  for(const [,z] of groups)pair(91.5-z,1);
}

// Pull in before the usual short-range avoidance probe reaches a bumper.
// Allow 2.6 m of parked body, 5.3 m of bus and a margin for steering lag.
export function eastParkingShift(z,dir,bus){
  const gap=dir>0?Math.max(z-groups[0][1],groups.at(-1)[1]-pitch-z):Math.max(z-68.8,62.7-z);
  if(gap>=14)return 0;
  const t=Math.min(1,(14-gap)/5);
  return (bus?1.18:.84)*t*t*(3-2*t);
}

// The shaded parking strip east of the junction with 绿怡东路.
export const southRow=roads=>eastRows(roads[580]??{})&&roads[4]?.n==='绿怡南路'&&roads[4].w===10&&
  roads[4].p[2]?.join()==='222.8,89.1'&&roads[636]?.n==='绿怡花园一街'&&roads[636].p[0]?.join()==='140.2,71.9';
export const shadeApron=(x,z)=>x>=121&&x<=217.8&&z>=80.34&&z<=84.28;
export const shadeLift=(x,z)=>shadeApron(x,z)?.143:x>=122.65&&x<=124.55&&z>=76.1&&z<80.34?.117:0;
