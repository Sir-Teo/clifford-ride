// Short ends face west towards the avenue. Pair only the
// original rings, on either side of the same enclosed rear garden.
// [world index, numbered road, outer wall, recessed side, ring]
const records=[
  [[785,594,5,-1,'-1108,-2351,-1084,-2351,-1084,-2338,-1036,-2338,-1036,-2407,-1108,-2407'],
   [788,593,0,-1,'-1108,-2280,-1108,-2224,-1036,-2224,-1036,-2293,-1085,-2293,-1085,-2280']],
  [[760,593,5,-1,'-1101,-2021,-1077,-2021,-1077,-2008,-1029,-2008,-1029,-2076,-1101,-2076'],
   [739,592,0,-1,'-1102,-1949,-1101,-1894,-1029,-1894,-1030,-1962,-1078,-1962,-1078,-1949']],
  [[720,592,5,-1,'-1112,-1688,-1088,-1688,-1088,-1676,-1040,-1676,-1040,-1744,-1112,-1744'],
   [699,590,0,-1,'-1112,-1617,-1112,-1561,-1040,-1562,-1040,-1630,-1089,-1630,-1089,-1617']],
  [[671,590,3,1,'-993,-1419,-1092,-1418,-1092,-1392,-1104,-1392,-1103,-1350,-993,-1350'],
   [663,589,2,4,'-993,-1236,-993,-1305,-1104,-1304,-1104,-1263,-1092,-1263,-1092,-1236']],
  [[582,591,5,-1,'-1010,-700,-987,-700,-987,-687,-938,-687,-938,-756,-1011,-756'],
   [590,587,0,-1,'-1011,-629,-1011,-573,-938,-573,-939,-642,-987,-642,-987,-629']]
];

export function westPlans(data,plans){
  const avenue=data.roads[8];
  if(avenue?.[4]!=='祈福大道'||avenue[5]?.join()!=='-1272,414,-1283,194,-1308,-5784')return;
  for(const pair of records){
    const matches=pair.map(([id,road,i,step,key],side)=>{
      const b=data.buildings[id],t=plans.get(b),sign=side?1:-1;
      if(t?.roadIndex!==road||b[4].join()!==key||!t.door||t.door.nz*sign<.99)return;
      for(const j of step<0?[i]:[i,step]){
        const a=t.edges[j];
        if(a.kind!=='side'||a.dz<.99||!a.exposed.every(Boolean))return;
      }
      const p=k=>[b[4][2*(k%6)]/10,b[4][2*(k%6)+1]/10];
      const [x,z]=p(i),[X,Z]=p(i+1);
      return {t,end:{id,i,step,sign,x,z,X,Z,other:pair[1-side][0]}};
    });
    if(matches.every(Boolean))for(const {t,end} of matches)t.westEnd=end;
  }
}
export function westWall(t,i){
  const end=t?.westEnd;
  return !!end&&(end.i===i||end.step===i);
}
