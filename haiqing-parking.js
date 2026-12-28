// The paved garden between the two internal drives, 469 in the survey.
// The source cars are in two oblique rows. Match each to a photographed
// group at the two entrances, in source order, without adding vehicles.
const silver=[.612,.65,.678],dark=[.029,.025,.023],white=[.901,.904,.878];
const blue=[.036,.098,.248],red=[.47,.036,.041];
const stalls=[
  [-7751,1953,-7834,1733,0,blue],[-7613,1955,-7834,1798,2,red],
  [-7559,1955,-7834,1827,2,dark],[-7504,1956,-7834,1856,0,blue],
  [-7450,1956,-7832,1977,0,silver],[-7340,1958,-7832,2006,2,white],
  [-7257,1959,-6309,1728,2,red],[-7251,2036,-6308,1758,0,white],
  [-7183,2055,-6308,1788,0,white],[-7127,2056,-6307,1848,0,white],
  [-6990,2057,-6306,1879,0,dark],[-6879,2057,-6304,1989,0,blue],
  [-6739,1948,-6303,2048,2,[.133,.158,.185]],[-6684,1949,-6302,2077,2,red],
  [-6629,1949,-6302,2106,2,white],[-6494,1949,-6301,2135,0,dark],
  [-6437,1949,-6310,1662,2,dark],[-6326,1949,-6301,2164,0,silver]
];
const spaces=[[-7834,1885,157],[-7833,1948,157],[-6305,1959,157],[-6304,2019,157],[-6307,1818,157]];
// Two rows of hedge and the closest trunks are moved behind the parking.
const plants=[
  // These two trunks stand beyond the stone returns. The 457 views
  // expose the service windows between the parked cars.
  [-7840,1671,-7751,1561],[-7838,2135,-7781,2298],
  [-6314,1642,-6354,1638],[-6314,1663,-6372,1638],[-6314,1686,-6389,1638],
  [-7840,1726,-7787,1860],[-6301,1749,-6354,1860],[-7839,1794,-7727,1866],
  [-6300,1828,-6368,1956],[-7839,1869,-7785,1986],[-7809,1960,-7755,1988],
  [-7838,2006,-7733,2008],[-6297,2014,-6360,2012],[-6296,2076,-6390,2010],
  [-6294,2157,-6454,2008],[-7829,1715,-7793,1716],[-6313,1725,-6334,1703],
  [-6313,1744,-6334,1688],[-7829,1755,-7799,1754],[-6312,1768,-6388,1820],
  [-6312,1787,-6378,1852],[-7828,1795,-7793,1794],[-7828,1816,-7795,1816],
  [-6311,1826,-6347,1824],[-7828,1836,-7793,1836],[-6311,1845,-6346,1884],
  [-7828,1856,-7795,1880],[-6310,1867,-6394,1840],[-7828,1877,-7783,1886],
  [-6332,1877,-6400,1860],[-6311,1877,-6344,1840],[-6293,1877,-6408,1826],
  [-7827,1880,-7779,1838],[-7807,1880,-7765,1866],[-7849,1965,-7791,2008],
  [-7825,1965,-7775,1954],[-6309,1971,-6372,1978],[-7827,1983,-7793,2026],
  [-7827,2003,-7777,2012],[-6308,2010,-6346,2032],[-7827,2024,-7781,2036],
  [-6308,2032,-6355,2038],[-6307,2054,-6358,2054],[-6307,2073,-6366,2038],
  [-6307,2094,-6374,2056],[-6306,2117,-6390,2054],[-6306,2138,-6344,2013],
  [-6306,2156,-6384,2038]
];

export const waveEntry=s=>s.lane.i===469&&s.lane.c===9;
export function wavePlan(D,approach){
  if(!D.haiqingBays||!D.poolWalk||D.waveCourt)return D;
  // Reproject the eight doors, retaining the raw survey for terrain checks.
  const roads=D.roads.slice();
  roads[469]=[9,2.8,0,0,'',roads[469][5]];
  const sites=D.haiqing.sites.map(s=>s.lane.i===469?approach(s,roads):s);
  if(![17,18,19,20,28,29,31,32].every(i=>sites[i]&&waveEntry(sites[i])))return D;
  return {...D,haiqing:{...D.haiqing,sites},waveCourt:true};
}

export function haiqingParking(data,graded){
  const road=data.roads?.[469];
  if(data.haiqingBays||!data.haiqing||!data.items||!data.bays||road?.[1]!==5.5||
    road[5]?.join()!=='-7902,1922,-7245,1929,-7239,2026,-6848,2028,-6847,1919,-6236,1920')return data;
  const moves=new Map(),paint=new Map(),haiqingBays=new Set();
  const local=([x,z])=>x>=-7902&&x<=-6236&&z>=1640&&z<=2170;
  const items=data.items.filter(local),bays=data.bays.filter(local);
  let extra;
  for(const [x,z,X,Z,parkModel,c] of stalls){
    const car=items.find(t=>t[2]===4&&t[0]===x&&t[1]===z);
    const old=bays.find(t=>t[0]===x&&t[1]===z);
    if(!car||(x===-7251?old:old?.[2]!==51))return data;
    const bay=[X,Z,157],row=[X,Z,4,X< -7000?471:157];
    moves.set(car,row);paint.set(row,{parkModel,c,samplePaint:1});
    if(old)moves.set(old,bay);
    else extra=bay;
    haiqingBays.add(bay);
  }
  for(const t of items){
    const [x,z,k,s]=t;
    if(k>2)continue;
    const q=plants.find(([a,b])=>a===x&&b===z);
    if(q)moves.set(t,[q[2],q[3],k,s]);
  }
  for(const p of spaces)haiqingBays.add(p);
  for(const bay of haiqingBays)graded.add(bay);
  const move=t=>moves.get(t)??t;
  return {...data,items:data.items.map(move),bays:[...data.bays.map(move),extra,...spaces],
    haiqingBays,wavePaint:paint};
}

// Fill the narrow seam between the graded parking rectangles and
// carriageway. The innermost ten centimetres run under the road surface.
export function haiqingAprons([X,Z],corners,ground,buf){
  const west=X< -7000,dx=west?-.37:.37;
  const [a,b]=west?corners.slice(2):corners;
  const lip=([x,y,z])=>[x+dx,ground(x+dx,z)+.115,z];
  const p=[a,lip(a),lip(b),b];
  buf('lane',X/10,Z/10).quad(...p,[0,1,0],p.map(([x,,z])=>[x*.21,z*.21]),[.8,.79,.76]);
}
