// The narrow paved entrance opposite the bend in 458. See docs/haiqing-palm.md.
// Retain the survey vertices including the short diagonal and both joins.
export const palmEntry=s=>s.lane?.i===466&&s.lane.c===8&&s.row==='B'&&s.index>=21&&s.index<=23;

const silver=[.56,.577,.582],white=[.818,.806,.788];
const spaces=[
  [-6248,-6444,1418,155,0,[.239,.254,.261]],
  [-6098,-6382,1420,142,2,white],
  [-5851,-6322,1432,131,0,[.926,.149,.403]],
  [-5661,-6220.8,1492.3,223,0,white],
  [-5605,-6201.84,1514.55,223,0,silver],
  [-5550,-6187,1540,223,1,silver]
];

// The generic catchment extends the walk 24 m from an entrance, past
// the kerb on this bend. Only the six checked rectangles are exceptions.
export const palmCar=(x,z)=>z>=141.8&&z<=154&&x>=-644.4&&x<=-618.7&&
  spaces.some(([,X,Z])=>X/10===x&&Z/10===z);

const moves=[
  [-6418,1407,-6261,1391,92,1],[-6327,1425,-6225,1396,99,1],
  [-6216,1512,-6162,1474,105,1],[-6209,1471,-6143,1500,94,1],
  [-6094,1472,-6093,1495,108],
  [-6453,1413,-6247,1391,72],[-6429,1413,-6236,1391,66],
  [-6407,1413,-6223,1391,62],[-6368,1412,-6212,1391,68],
  [-6346,1408,-6283,1395,71],[-6329,1413,-6295,1395,74],
  [-6309,1418,-6308,1395,75],[-6305,1440,-6319,1396,68],
  [-6211,1501,-6143,1517,79],[-6224,1484,-6155,1502,58],
  [-6226,1489,-6138,1503,69],[-6182,1538,-6126,1503,73],
  [-6195,1477,-6115,1503,73],
  [-6147,1477,-6105,1503,72],[-6124,1477,-6092,1503,65],
  [-6101,1477,-6080,1503,75],[-6078,1477,-6068,1503,81],
  [-6054,1478,-6056,1503,76],
  [-6401,1427,-6289,1451,-194]
];

export function palmPlan(D,approach,graded){
  if(!D.bridgeWalk||D.palmWalk||!D.haiqing||
    D.roads?.[466]?.join()!=='7,5.5,0,0,,-6310,1495,-6220,1434,-5118,1442')return D;
  const cars=D.items.filter(([x,z,k])=>x>=-6280&&x<=-5100&&z>=1395&&z<=1420&&k===4);
  if(cars.length!==14||cars.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==-1150470816)return D;
  const covered=D.items.find(([x,z,k])=>x===-6174&&z===1594&&k===4);
  if(!covered)return D;
  const roads=D.roads.slice();
  roads[466]=[8,3,0,0,'',roads[466][5]];
  const sites=D.haiqing.sites.map(s=>s.lane.i===466?approach(s,roads):s);
  if(![8,9,10,11,12,21,22,23].every(i=>sites[i]?.lane.i===466))return D;
  const swaps=new Map(),bays=new Set(),parallel=new Set(),paint=new Map();
  for(const [x,X,Z,A,parkModel,c] of spaces){
    const car=cars.find(([a])=>a===x);
    const bay=D.bays.find(t=>t[0]===x&&t[1]===car[1]&&t[2]===(x===-6248?321:261));
    if(!bay)return D;
    const row=[X,Z,4,A],slab=[X,Z,A],body={parkModel,c,samplePaint:true};
    swaps.set(car,row);swaps.set(bay,slab);bays.add(slab);
    if(A!==223)parallel.add(slab);
    if(x===-5661)Object.assign(body,{vehicle:'roadster',axles:{front:1.24,rear:-1.24,half:.755}});
    paint.set(row,body);
  }
  paint.set(covered,{parkModel:2,silverCover:'lime',s:4.71});
  for(const t of D.items){
    const [x,z,k]=t;
    if(k>3||x< -6453||x> -6054||z<1407||z>1538)continue;
    const p=moves.find(q=>q[0]===x&&q[1]===z);
    if(p)swaps.set(t,[p[2],p[3],p[5]??k,p[4]]);
  }
  for(const b of bays)graded.add(b);
  const replace=t=>swaps.get(t)??t;
  return {...D,roads,haiqing:{...D.haiqing,sites},items:D.items.map(replace),
    bays:D.bays.map(replace),palmWalk:{bays,parallel,paint}};
}
