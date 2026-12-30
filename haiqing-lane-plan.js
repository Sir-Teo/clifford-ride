// Path from the bend on 海晴居 458 to the inside edge of 461.
// The photographed bollards, grass blocks and empty centre strip
// are visible in docs/haiqing-lane.md. Keep the two original nodes.
export const eastLane=[
  [-628,311.4],[-624.58,312.51],[-622.6,312.614],[-619.64,312.68],
  [-616.77,312.662],[-613.9,312.291],[-610.2,311.84],[-604.1,311.79],
  [-582.9,312.093],[-553.3,312.646],[-529.64,313.15],[-512.8,313.3]
];
// Four visible cars leave the old through line. The last car on
// the existing channel row sits under a silver cover by the turn.
const spaces=[
  [-5906,-6152,2860,471,2,[.947,.679,.025]],
  [-5851,-6143,3003,157,0,[.453,.471,.492]],
  [-5606,-6143,3059,157,0,[.092,.115,.129]],
  [-5441,-6143,3087,157,0,[.161,.109,.081]]
];
const moves=[
  [-6138,2846,-6118,2845,28],[-6138,2874,-6118,2873,26],
  [-6126,2861,-6114,2860,66],[-6116,2850,-6112,2844,61],
  [-6137,2994,-6103,3045],[-6136,3010,-6105,3021,66],
  [-6172,3074,-6091,3064,64],[-6125,3079,-6092,3039,52],
  [-6185,3072,-6102,3073,72],[-6167,3073,-6101,3059,75],
  [-6143,3073,-6105,3010,69],[-6123,3073,-6081,3046,71],
  [-6103,3074,-6069,3044,79],[-6082,3074,-6093,3084,79],
  [-6063,3074,-6054,3047,82],
  [-5201,3018,-5231,3057],[-5201,3039,-5216,3057]
];
export function eastLanePlan(D,approach,graded){
  if(!D.haiqingCorner||!D.haiqing||!D.channelBays||D.eastLane||
    D.roads?.[462]?.join()!=='7,5.5,0,0,,-6280,3114,-5128,3133')return D;
  const cars=D.items.filter(([x,z,k])=>x>=-6190&&x<=-5130&&z>=3080&&z<=3110&&k===4);
  if(cars.length!==11||cars.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==-231158120)return D;
  const roads=D.roads.slice();
  roads[462]=[8,3,0,0,'',eastLane.flat().map(n=>Math.round(n*1000)/100)];
  const sites=D.haiqing.sites.map(s=>s.lane.i===462?approach(s,roads):s);
  if(![57,58,59,60,70,71,72,73].every(i=>sites[i]?.lane.i===462&&sites[i].lane.c===8))return D;
  const swaps=new Map(),paint=new Map(),bays=new Set();
  for(const [x,X,Z,A,parkModel,c] of spaces){
    const car=cars.find(t=>t[0]===x),bay=D.bays.find(t=>t[0]===x&&t[1]===car[1]&&t[2]===260);
    if(!bay)return D;
    const row=[X,Z,4,A],pad=[X,Z,157];
    swaps.set(car,row);swaps.set(bay,pad);bays.add(pad);
    paint.set(row,{parkModel,c,samplePaint:true});
  }
  const covered=D.items.find(([x,z,k])=>x===-6151&&z===2971&&k===4);
  if(!covered)return D;
  // Leave the covered car 30 cm deeper in its existing bay for coach overhang.
  paint.set(covered,{x:-614.8,parkModel:2,silverCover:'orange',s:4.71});
  for(const t of D.items){
    const [x,z,k]=t;
    if(k>2||x< -6190||x> -5201||z<2840||z>3080)continue;
    const pos=moves.find(p=>p[0]===x&&p[1]===z);
    if(pos)swaps.set(t,[pos[2],pos[3],k,pos[4]??t[3]]);
  }
  // One visibly vacant space between the silver and dark saloons.
  const empty=[-6143,3031,157];
  bays.add(empty);
  for(const bay of bays)graded.add(bay);
  const replace=t=>swaps.get(t)??t;
  return {...D,roads,haiqing:{...D.haiqing,sites},items:D.items.map(replace),
    bays:[...D.bays.map(replace),empty],eastLane:{paint,bays,empty}};
}
