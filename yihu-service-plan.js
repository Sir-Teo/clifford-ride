// Two low roofs on opposite sides of 倚湖路. See docs/yihu-service.md.
const ring=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]];
export const serviceRings=[ring(317.6,904.9,343.6,913),ring(316,926.5,335,934.5)];
export function serviceRoofs(ground){
  return serviceRings.map((p,i)=>{
    const base=i?ground(325.5,926.5)+.229:ground(330.6,913)+.313;
    return {p,lo:base-.72,top:base+(i?4.38:4.11),floors:1,st:4,name:''};
  });
}

const old=[[2820,-262],[2875,-262],[3285,-262],[3341,52]];
export function servicePlan(D){
  if(!D.yihuDrive||D.yihuService||D.roads[19][4]!=='倚湖路'||D.roads[19][1]!==5.5||
    !D.roads[19][5].join().includes('5329,9200,1509,9198')||
    D.buildings[1126]?.[3]!=='5座'||D.buildings[1128]?.[3]!=='6座')return D;
  const source=old.map(([x,a])=>D.items.find(t=>t[0]===x&&t[1]===9169&&t[2]===4&&t[3]===a));
  const bays=D.bays.filter(([x,z])=>z!==9169||!old.some(t=>x===t[0]));
  if(source.includes(undefined)||bays.length!==D.bays.length-4)return D;
  // The silver estate and dark SUV face opposite directions. One van
  // sits on grass pavers behind the black and yellow posts across the lane.
  const cars=[[3408,9160,4,157],[3382,9259,4,306],[3254,9160,4,-157],[3327,9160,4,157]];
  const paint=new Map(D.yihuDrive.paint);
  const black=[.024,.021,.028];
  [0,4,2,1].forEach((parkModel,i)=>paint.set(cars[i],{parkModel,c:i===3?[.364,.399,.403]:black}));
  const moves=new Map(source.map((row,i)=>[row,cars[i]]));
  return {...D,items:D.items.map(row=>moves.get(row)??row),bays,
    yihuDrive:{...D.yihuDrive,paint},yihuService:{cars}};
}
export function serviceClear({x,z,k}){
  return k<=2&&(x>317.12&&x<344&&z>903.9&&z<918||
    x>315.4&&x<342.2&&z>922&&z<935);
}
export function serviceCut(x,z,i){
  return i===19&&(z>916&&z<918&&x>317.15&&x<344.1||
    z>922&&z<924&&x>334.96&&x<341.67);
}
export function serviceLift(x,z){
  if(x>=317.15&&x<344.1&&z>912.9&&z<=917.18||
    x>=315.88&&x<=335.05&&z>=922.64&&z<926.56||
    x>335.05&&x<341.67&&z>=922.64&&z<=929.24)return .12;
  return 0;
}
