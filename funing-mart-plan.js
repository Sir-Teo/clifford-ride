// The freestanding shop on the west side of 福宁路. The arcade and
// delivery court are outside the roof ring, with a rideable through lane.
export const west=1138.34,east=1155.31,north=43.46,south=63.86;
export const funingRing=[[west,north],[west,south],[east,south],[east,north]];
const hash=p=>p?.reduce((a,b)=>a*31+b|0,0);
export const frontLevel=ground=>ground(east,south)+.687;
export function funingRoof(ground){
  const y=frontLevel(ground);
  return {p:funingRing,lo:y-1.17,top:y+6.23,floors:1,st:4,name:''};
}
export const funingMartCut=(x,z,i)=>i===48&&x<1167&&z>=38.11&&z<=76.92||
  i===709&&x>=1133.96&&x<1166&&z>37.3||i===4&&x>=1136.94&&x<1158.76&&z<78;
export const funingMartClear=({x,z,k})=>k<=2&&x>=1134.33&&x<=1165.6&&z>=38.36&&z<=76.52&&
  (x>=1137.1||z<43.31);

export function funingMartPlan(data){
  if(data.funingMart||hash(data.estate?.[0])!==1780597349||hash(data.zones?.[13]?.[3])!==1893667190||
     hash(data.roads?.[48]?.[5])!==-451726656||hash(data.roads?.[4]?.[5])!==1808048707||
     hash(data.roads?.[709]?.[5])!==124599208||!data.items||!data.bays||!data.buildings)return data;
  // Let a later survey of this plot take precedence.
  for(const [,,,,ring] of data.buildings){
    let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity;
    for(let i=0;i<ring.length;i+=2){
      x=Math.min(x,ring[i]);X=Math.max(X,ring[i]);
      z=Math.min(z,ring[i+1]);Z=Math.max(Z,ring[i+1]);
    }
    if(x<11652&&X>11373&&z<753&&Z>411)return data;
  }
  // The north face has loading doors behind the last angled spaces.
  // Draw a continuous apron there, turning four noses out of 18th St.
  const prior=[11354,11408,11462,11572],cars=[];
  const old=(x,z,s)=>prior.includes(x)&&z===(x<11450?387:386)&&s===52;
  const items=data.items.map(row=>{
    const [x,z,k,s]=row;
    if(k!==4||!old(x,z,s))return row;
    // The west end borders a covered hatchback on the lower shoulder.
    // Face that one stall out so the front wheels can turn past it.
    const q=[[11372,11428,11484,11540][prior.indexOf(x)],407,4,x===11354?435:121];
    cars.push(q);
    return q;
  }).filter(([x,z,k])=>!funingMartClear({x:x/10,z:z/10,k}));
  const bays=data.bays.filter(([x,z,s])=>!old(x,z,s));
  if(cars.length!==4||data.bays.length-bays.length!==4)return data;
  return {...data,items,bays,funingMart:{cars}};
}

export const pave=[1134.17,38.22,1165.59,76.71];
export const stepEdge=east+1.261;
export const stair=(x,z)=>Math.max(x-stepEdge,z-south);
export function funingPave(x,z){
  const [a,b,c,d]=pave;
  return x>=a&&x<=c&&z>=b&&z<=d&&(x>=1137.29||z<=north);
}
export function apronHeight(x,z,ground){
  // The front steps die into the north return. The rear service strip
  // and the southern arcade remain flush with their approach from the road.
  const low=ground(x,z)+.122;
  if(x<east||x>east+4.63||z<42.15||z>53.41)return low;
  const t=Math.min(1,(x-east)/1.21,(east+4.63-x)/2.01,(z-42.15)/2.39,(53.41-z)/8.87);
  return low+Math.max(0,t)*.59;
}
export function funingMartLift(x,z,ground){
  if(!funingPave(x,z))return 0;
  let h=apronHeight(x,z,ground);
  if(x>=1151.71&&x<=stepEdge+1.273&&z>=north&&z<=south+1.273){
    const i=Math.max(0,Math.ceil(stair(x,z)/.319));
    h=Math.max(h,frontLevel(ground)-.143*i);
  }
  return h-ground(x,z);
}
