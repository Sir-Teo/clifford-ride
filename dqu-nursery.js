// 南段福宁路, 2 May 2017. See docs/dqu-nursery.md for the separate
// street views of the three-bay and five-bay frontages.
// Row first member or synthetic roof label, second member, road, centre.
const section=new Map([
  [1165,[1172,null,1191.95,199.6]],[1166,[1167,null,1210.6,199.5]],
  [1168,[1169,706,1191.95,185.25]],[1170,[1171,706,1210.55,185.2]],
  [1173,[1180,706,1191.65,158.7]],[1174,[1175,706,1210.25,158.6]],
  [1176,[1177,707,1191.6,144.35]],[1178,[1179,707,1210.25,144.3]],
  [1181,[1187,4,1211.5,103.2]],[1182,[1186,4,1196.6,103.3]],
  [1183,[1184,707,1211.55,117.6]],[1185,[null,4,1184.2,103.3]],
  [1189,[null,707,1184.25,117.65]],[1190,[1188,707,1196.65,117.6]],
  [1238,[1244,4,1155,104]],[1239,[1243,4,1140.1,104.1]],
  [1240,[1241,707,1155.05,118.4]],[1248,[1245,707,1140.15,118.4]],
  ['S08',[null,707,1140.15,144.6]],['S09',[null,707,1155.05,144.55]],
  ['S10',[null,704,1140.15,158.6]],['S11',[null,704,1155.05,158.5]]
]);
export function nurseryRow({members,estimate,door,p,roadIndex,span}){
  const row=section.get(estimate||members[0]);
  if(!row||!door||members.length!==(row[0]?2:1)||(members[1]??null)!==row[0]||
      p.length!==4||roadIndex!==row[1])return false;
  const [,,x,z]=row;
  return Math.abs(door.nz)>.99&&p.every(([u,v])=>Math.abs(Math.abs(u-x)-span/2)<.13&&
    Math.abs(Math.abs(v-z)-(roadIndex===704?5.06:5.26))<.13);
}

// The six long roofs bracketing Twenty-first Street have two distinct
// stair slots and portals. Keep one continuous plan, roof and collision
// perimeter. Derive new 3-bay fronts from the surveyed 5-bay wall, using
// the minimum clearance anywhere under each new bay.
export function nurseryFronts(plan,wall,portal,ground){
  if(plan.span<18||plan.cz<153||!nurseryRow(plan))return;
  const {x,z,dx,dz,count}=wall,length=wall.length/2,width=length/3;
  const fronts=[];
  for(let k=0;k<2;k++){
    const offset=k*length;
    const split=(arr,combine)=>[0,1,2].map(j=>{
      const a=3*k+j;
      return combine(arr.slice(Math.floor(a*count/6),Math.ceil((a+1)*count/6)));
    });
    const minimum=arr=>Math.min(...arr);
    const face={x:x+dx*offset,z:z+dz*offset,dx,dz,length,width,count:3,kind:'front',
      exposed:split(wall.exposed,q=>q.every(Boolean)),projects:split(wall.projects,q=>q.every(Boolean)),
      projectDepth:split(wall.projectDepth,minimum)};
    const things=wall.things.filter(o=>o.u+o.w>=offset&&o.u-o.w<=offset+length)
      .map(o=>({...o,u:o.u-offset}));
    const door=portal({...face,depths:split(wall.depths,minimum),garden:wall.garden,things},
      plan.frontEdge,1,plan.base,ground);
    if(!door)return;
    fronts.push({face,door});
  }
  return fronts;
}

// The school-side cars stand parallel to the southern entrances. Retain
// the five existing car/bay pairs and repeat the parallel arrangement
// opposite the red car on Twentieth, preserving all ten spaces there.
const slots=[
  [11883,1689,52,11825,1754,157],[11938,1689,-262,11919,1753,-157],
  [11992,1689,52,12013,1753,-157],[12045,1689,-262,12106,1753,157],
  [12155,1688,-262,12199,1752,157],
  [11434,1341,52,11358,1346,157],[11489,1341,52,11440,1346,-157],
  [11543,1341,52,11510,1346,-157],[11598,1341,52,11594,1345,157],
  [11819,1340,52,11812,1345,157],[11874,1340,52,11873,1344,157],
  [11930,1339,52,11959,1344,-157],[11986,1339,52,12021,1344,-157],
  [12039,1339,52,12144,1343,-157],[12149,1339,52,12204,1343,157]
];
const hash=p=>p?.reduce((a,b)=>a*31+b|0,0);
export function nurseryParking(D){
  const r=D.roads?.[706];
  if(D.dquCourts?.nursery||r?.[4]!=='福华二十一街'||r[1]!==5.5||
    D.roads[707]?.[4]!=='福华二十街'||D.roads[707][1]!==5.5||
    r[5].slice(-4).join()!=='12690,1717,11711,1721'||
    hash(D.estate?.[0])!==1780597349||hash(D.zones?.[13]?.[3])!==1893667190)return D;
  const nursery=[];
  const items=D.items.map(t=>{
    const [x,z,k,a]=t;
    if(k!==4)return t;
    const row=slots.find(q=>x===q[0]&&z===q[1]&&a===q[2]);
    if(!row)return t;
    const car=[row[3],row[4],4,row[5]];
    nursery.push(car);
    return car;
  });
  let n=0;
  const bays=D.bays.map(t=>{
    const [x,z,a]=t;
    if(a!==(z>1600?-261:52)||D.parkingMouth?.has(t))return t;
    const row=slots.find(q=>x===q[0]&&z===q[1]);
    if(!row)return t;
    n++;
    return [row[3],row[4],157];
  });
  if(n!==slots.length||nursery.length!==slots.length)return D;
  const clean=items.filter(([x,z,k])=>k!==2||!nursery.some(([u,v])=>Math.abs(x-u)<36&&Math.abs(z-v)<24));
  return {...D,items:clean,bays,dquCourts:{...D.dquCourts,nursery}};
}
