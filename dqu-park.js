// Five runs of arched bays immediately west of the park beside 福宁路.
// Record order is west to east. Parking positions are estimates.
const rows=[
  [258,1,1076.8,-12.8,[1351,1348,1347,1384,1345]],
  [258,-1,1077.15,3.2,[1437,1432,1428,1426,1427]],
  [709,1,1077.2,28.7,[1436,1434,1433,1430,1431]],
  [709,-1,1077.55,44,[1392,1386,1420,1417,1418]],
  [4,1,1077.65,69.5,[1390,1388,1387,1424,1385]]
];
export function parkCourt(plan){
  const e=plan.door;
  if(!e||e.x<1076||e.x>1128||e.bay!==2||plan.p.length!==4||plan.members.length!==1)return false;
  return rows.some(([road,sign,x,z,ids])=>{
    if(plan.roadIndex!==road||e.nz*sign<.99||Math.abs(e.z-z)>.17)return false;
    const j=ids.indexOf(plan.members[0]);
    return j>=0&&Math.abs(e.x-x-j*12.54)<.13&&plan.p.every(([u,v])=>
      Math.abs(Math.abs(u-e.x)-6.27)<.126&&Math.min(Math.abs(v-e.z),Math.abs(v-e.z+sign*10.57))<.14);
  });
}

// The parked row is on the north side of 17th and the south side of
// 18th. All fourteen cars have an unmarked shoulder in the panoramas.
const spaces=[
  [10696,-21,10726,108],[10751,-21,10804,139],[10807,-21,10858,139],
  [10861,-21,10929,139],[11000,-22,10983,139],[11140,-22,11102,109],
  [11195,-22,11179,139],[11249,-22,11233,139],
  [10830,388,10811,140],[10885,388,10865,140],[11024,388,10949,113],
  [11079,388,11069,110],[11162,387,11193,120],[11299,387,11315,115]
];
const trunks=new Map([
  [10707,10720],[10786,10802],[10855,10858],[10909,10932],[10963,10987],
  [11043,11060],[11113,11109],[11168,11185],[11219,11234],
  [10806,10804],[10859,10861],[10940,10939],[11003,10995],[11207,11191]
]);
const hash=a=>a?.reduce((k,v)=>31*k+v|0,0);
export function parkRows(D,line){
  if(hash(D.estate?.[0])!==1780597349||hash(D.zones?.[13]?.[3])!==1893667190||
    hash(D.roads[709]?.[5])!==124599208||D.roads[258]?.[5]?.join()!=='4155,-29,11696,-54'||
    D.dquCourts?.park)return D;
  const park=[],bays=D.bays.filter(([x,z,a])=>a!==52||!spaces.some(([u,v])=>u===x&&v===z));
  const items=[];
  for(const t of D.items){
    const [x,z,k,a]=t;
    if(k===4&&(a===52||a===367)){
      const slot=spaces.find(([u,v])=>u===x&&v===z);
      if(slot){
        const [,,X,angle]=slot,sign=z<0?-1:1;
        const Z=line(z<0?258:709,X/10)+sign*(angle>=130?3.21:3.5);
        const car=[X,Math.round(Z*10),4,angle];
        park.push(car);items.push(car);
        continue;
      }
    }
    if(k===0&&trunks.has(x)&&(z>=-90&&z<=-87||z>=394&&z<=396)){
      const X=trunks.get(x),Z=line(z<0?258:709,X/10)+(z<0?3.85:-3.38);
      items.push([X,Math.round(Z*10),0,a]);
      continue;
    }
    if(k===0&&x===11172&&z===8){items.push([11317,-14,k,a]);continue}
    if(k===0&&x===11231&&z===5){items.push([11238,322,k,a]);continue}
    if(k===0&&x===11272&&z===394){items.push([11110,323,k,a]);continue}
    if(k===2&&x>10688&&x<11341&&(z>=-96&&z<=-91||z>=397&&z<=404))continue;
    items.push(t);
  }
  if(park.length!==spaces.length||D.bays.length-bays.length!==spaces.length)return D;
  // The loose silver covers fit the small hatchback's roof profile.
  const covered=new Set(park.filter(([x])=>x===10726||x===11315));
  return {...D,items,bays,dquCourts:{...D.dquCourts,park,covered}};
}
export function parkSide(x,z,i,line){
  return x>1069.42&&x<1134.32&&(i===258&&z<line(i,x)||i===709&&z>line(i,x));
}
