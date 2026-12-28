// The eastern arm of 青怡六街. Work on matched parking pairs in the
// original decimetres so that every other survey slot keeps its seed.
const axis='-2795,-2429,-1538,-2434,-1293,-2443';
const key=(x,z)=>x*65536+z;
// Leave the three links from 六街2, 6 and 8栋 open between the bays.
const fronts=new Map([[-2670,-2666],[-2615,-2618],[-2560,-2570],
  [-2255,-2214],[-2199,-2166],[-2089,-2112],[-2034,-2064]]);
export function qingyiSixthPlan(data,graded){
  const road=data.roads?.[78];
  if(data.qingyiBays||road?.[4]!=='青怡六街'||road[1]!==5.5||
     road[5]?.join()!==axis||!data.items||!data.bays)return data;
  const cars=new Map(),plants=[],moved=new Map();
  for(const t of data.items){
    const [x,z,k]=t;
    if(x> -1680||x< -2750||z> -2450||z< -2640)continue;
    if(k===4)cars.set(key(x,z),t);
    if(k<=2)plants.push(t);
  }
  const parkingMouth=new Map(data.parkingMouth),qingyiBays=new Set();
  const bays=data.bays.map(bay=>{
    const [x,z,a]=bay;
    if(a!==262||x< -2670||x> -1729||Math.abs(z+2459+(x+2795)*5/1257)>2)return bay;
    const car=cars.get(key(x,z));
    if(!car||![262,577].includes(car[3]))return bay;
    // Two slots meet the north wall of the new forecourt. Farther west
    // keep the same angle and pull the nose clear of the carriageway.
    const next=x===-1785?[-1745,-2579,0]:x===-1729?[-1709,-2579,0]:[fronts.get(x)??x+15,z-28,a];
    moved.set(car,[next[0],next[1],4,next[2]===0?0:car[3]]);
    parkingMouth.set(next,bay);
    qingyiBays.add(next);
    return next;
  });
  // A partial or changed parking survey could leave a car inside the
  // new entrance. Keep the original layout intact in that case.
  if(qingyiBays.size!==13)return data;
  for(const bay of qingyiBays)graded.add(bay);
  // Leave the curved inbound lane clear of palms. Keep the adjacent
  // canopy and move low shrubs alongside the parking, away from tyres.
  const trunks=new Map([
    [key(-1740,-2594),[-1786,-2618]],[key(-1869,-2547),[-1869,-2576]],
    [key(-1932,-2508),[-1940,-2534]],[key(-1800,-2560),[-1816,-2581]]
  ]);
  const occupied=(x,z)=>{
    for(const [X,Z,A] of qingyiBays){
      const s=Math.sin(A/100),c=Math.cos(A/100),u=x-X,v=z-Z;
      if(Math.abs(u*s+v*c)<34&&Math.abs(u*c-v*s)<22)return true;
    }
    return false;
  };
  for(const t of plants){
    const [x,z,k]=t;
    let next=trunks.get(key(x,z));
    if(k===2&&x>=-1933&&x<=-1808&&z>=-2475&&z<=-2474)
      next=[x,-2568];
    else if(k===2&&occupied(x,z))next=[x,-2529];
    if(next)moved.set(t,[...next,...t.slice(2)]);
  }
  return {...data,bays,items:data.items.map(t=>moved.get(t)??t),parkingMouth,qingyiBays};
}
