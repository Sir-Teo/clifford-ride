// The pedestrian approach to the arched crossing in the dry channel.
// Take in the slight narrowing between the two rows along 458.
export const bridgeWalk=[
  [-623,226],[-619.5,225.58],[-616.7,225.37],[-613.61,225.38],
  [-610.82,225.91],[-607.95,226.02],[-599.11,226.14],[-591.56,226.15],
  [-512.3,226.4]
];
export const byBridge=s=>s.lane?.i===464&&s.lane.c===8&&
  (s.row==='C'&&s.index>=33&&s.index<=36||s.row==='D'&&s.index>=46&&s.index<=48);

const silver=[.512,.524,.533];
const slots=[
  [-5941,-6157,2014,0,[.12,.112,.116]],
  [-5832,-6163,2189,1,[.738,.743,.737]],
  [-5666,-6163,2217,0,silver],
  [-5447,-6161,2288,0,[.319,.313,.297]],
  [-5393,-6161,2316,2,[.022,.065,.264]]
];
const transplants=[
  [-6125,2012,-6118,2012,64],[-6125,2034,-6118,2036,62],
  [-6129,2186,-6124,2199,67],
  [-6166,2323,-6117,2337,51],[-6168,2194,-6125,2188,116],
  [-6133,2319,-6117,2352,67],[-6157,2206,-6117,2204,81],
  [-6175,2302,-6122,2325,77],[-6153,2302,-6126,2171,61],
  [-6131,2302,-6121,2359,58],[-6135,2217,-6114,2173,73],
  [-6113,2217,-6105,2189,74],[-6092,2217,-6093,2203,76],
  [-6073,2217,-6072,2205,75],[-5196,2139,-5212,2188,83],
  [-5196,2163,-5226,2188,79],[-5197,2374,-5216,2342,77],
  [-5841,2367,-5841,2331,89]
];

export function bridgePlan(D,approach,graded){
  if(!D.eastLane||!D.haiqing||!D.channelBays||D.bridgeWalk||
    D.roads?.[464]?.join()!=='7,5.5,0,0,,-6230,2260,-5123,2264')return D;
  const cars=D.items.filter(([x,z,k])=>x>-6100&&x< -5220&&z>2200&&z<2240&&k===4);
  if(cars.length!==14||cars.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==1230038963)return D;
  const yellow=D.items.find(([x,z,k])=>x===-6161&&z===2348&&k===4);
  if(!yellow)return D;
  const roads=D.roads.slice();
  roads[464]=[8,3,0,0,'',bridgeWalk.flat().map(v=>Math.round(v*1000)/100)];
  const sites=D.haiqing.sites.map(s=>s.lane.i===464?approach(s,roads):s);
  if(![33,34,35,36,46,47,48].every(i=>sites[i]&&byBridge(sites[i])))return D;
  const swaps=new Map(),bays=new Set(),paint=new Map();
  for(const [x,X,Z,parkModel,c] of slots){
    const car=cars.find(([a])=>a===x),bay=D.bays.find(t=>t[0]===x&&t[1]===car[1]&&t[2]===261);
    if(!bay)return D;
    const row=[X,Z,4,471],slab=[X,Z,157];
    swaps.set(car,row);swaps.set(bay,slab);bays.add(slab);
    paint.set(row,{parkModel,c,samplePaint:true});
  }
  paint.set(yellow,{parkModel:2,c:[.942,.692,.024],samplePaint:true});
  for(const t of D.items){
    const [x,z,k]=t;
    // Keep the lamp behind the middle car, clear of the only way out.
    if(k===3&&x===-6191&&z===2014)swaps.set(t,[-6124,2023,k,t[3]]);
    if(k>2||x< -6190||x> -5196||z<2012||z>2374)continue;
    const p=transplants.find(q=>q[0]===x&&q[1]===z);
    if(p)swaps.set(t,[p[2],p[3],k,p[4]]);
  }
  for(const b of bays)graded.add(b);
  const replace=t=>swaps.get(t)??t;
  return {...D,roads,haiqing:{...D.haiqing,sites},items:D.items.map(replace),
    bays:D.bays.map(replace),bridgeWalk:{bays,paint}};
}
