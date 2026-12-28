// The round garden east of 458 seen from both sides of its entrance.
// Keep the existing end nodes and guide riders south of the central
// grass disk. Coordinates in docs/haiqing-circle.md are in world metres.
export const center=[-604.4,182.4],outer=5.68;
export const circleWalk=[
  [-623.8,182.4],[-617.6,182.4],[-614,182.54],[-612.6,182.9],
  [-610.4,184],[-608.1,185.35],[-606.5,186.08],[-605.44,186.4],
  [-604.4,186.51],[-603.34,186.4],[-602.3,186.08],[-600.7,185.33],
  [-598.5,184.1],[-596.1,183.2],[-593.7,182.89],[-587.9,182.87],
  [-573.1,183.01],[-549.2,183.24],[-512,183.7]
];
export const byCircle=s=>s.lane?.i===466&&s.row==='B'&&s.index>=21&&s.index<=23||
  s.lane?.i===464&&s.row==='C'&&s.index>=33&&s.index<=36;

const spaces=[
  [-6174,1594],[-6174,1630],[-6173,1666],[-6172,1702],[-6172,1738],[-6171,1774],
  [-6170,1871],[-6169,1907],[-6168,1943],[-6168,1979],
  [-6167,2049],[-6166,2085],[-6165,2121],[-6165,2157]
];

// The west tree line now sits behind the cars. Use smaller crowns
// where the space between the stalls and the wing ends is narrow.
const trees=[
  [-6178,1601,-6132,1601,55],[-6177,1670,-6132,1666,55],
  [-6176,1731,-6131,1723,55],[-6173,1909,-6128,1909],
  [-6171,1984,-6131,1972,37],[-6170,2059,-6130,2058,37],
  [-6169,2116,-6130,2121,37],[-6068,1862,-6098,1883,81],
  [-5987,1863,-5996,1918],[-6053,1788,-6104,1781,63]
];
const shrubs=[
  [-6185,1781,-6117,1794],[-6164,1782,-6129,1798],
  [-6185,1866,-6107,1870],[-6165,1867,-6126,1890],
  [-6104,1782,-6116,1772],[-6083,1783,-6101,1770],
  [-6060,1783,-6054,1753],[-6015,1783,-6016,1753],
  [-6101,1867,-6114,1878],[-6057,1868,-6059,1897],
  [-6037,1868,-6035,1899],[-6013,1868,-6022,1918],
  [-5992,1869,-6006,1916],[-5972,1869,-5968,1884],
  [-5996,1784,-5996,1750],[-6157,2183,-6129,2186],
  [-6157,2160,-6122,2158],[-6161,1973,-6124,1981],
  [-6162,1908,-6120,1923],[-6162,1865,-6129,1877],
  [-6123,1867,-6119,1872]
];

export function circlePlan(D,graded){
  if(!D.haiqingWalk||D.eastGardenBays||!D.items||!D.bays||
    D.roads?.[465]?.[5]?.join()!=='-6238,1824,-5120,1837'||
    D.roads?.[458]?.[5]?.join()!=='-6280,3114,-6217,3029,-6242,1582,-6310,1495,-6400,1471,-6924,1463')return D;
  const local=([x,z])=>x>=-6200&&x<=-5120&&z>=1770&&z<=1810;
  const cars=D.items.filter(t=>t[2]===4&&local(t)),old=D.bays.filter(local);
  const verge=D.items.find(([x,z,k])=>x===-6212&&z===1677&&k===4);
  if(!verge||cars.length!==13||old.length!==13||
    cars.flat().reduce((h,v)=>Math.imul(h,31)+v|0,0)!==1356051898)return D;
  cars.push(verge);
  const swaps=new Map(),eastGardenBays=new Set();
  let extra;
  for(const [i,car] of cars.entries()){
    const [X,Z]=spaces[i],bay=[X,Z,157];
    swaps.set(car,[X,Z,4,i%4===1?471:157]);
    eastGardenBays.add(bay);
    if(car===verge){extra=bay;continue}
    const pad=old.find(([x,z,a])=>x===car[0]&&z===car[1]&&a===260);
    if(!pad)return D;
    swaps.set(pad,bay);
  }
  const plants=D.items.filter(([x,z,k])=>k<3&&x>=-6200&&x<=-5960&&z>=1560&&z<=2183);
  for(const [patch,k] of [[trees,0],[shrubs,2]]){
    for(const [x,z,X,Z,size] of patch){
      const t=plants.find(([a,b,c])=>a===x&&b===z&&c===k);
      if(t)swaps.set(t,[X,Z,k,size??t[3]]);
    }
  }
  for(const t of plants){
    const [x,z,k,s]=t;
    if(k!==2||swaps.has(t)||x> -6140)continue;
    swaps.set(t,[z<1800?-6123:-6125,z,k,Math.min(81,s)]);
  }
  for(const bay of eastGardenBays)graded.add(bay);
  const replace=t=>swaps.get(t)??t;
  return {...D,items:D.items.map(replace),bays:D.bays.map(replace).concat([extra]),eastGardenBays};
}

// The row ends on either side have iron fences returning to the rear
// wall. The western entrance is between them, facing 458.
export function gardenWall(site){
  if(!byCircle(site)||(site.index!==21&&site.index!==33))return;
  const a=site.width/2-.3,b=site.depth/2,d=site.index===21?3.84:4.21;
  return [[a,-b],[a,-b-d],[-a,-b-d],[-a,-b]];
}
