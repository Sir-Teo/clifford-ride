// 海晴居, road 469. The canopy hides the exact stalls. Keep the export's
// oblique layout but use gaps between the eight entry walks on the two
// straight arms. Leave the four turns beside the wave court entirely clear.
// Original car x,z -> slab centre x,z, in world.json decimetres.
const stalls=[
  [-7751,1953,-7771,1985],[-7613,1955,-7634,1987],[-7559,1955,-7587,1987],
  [-7504,1956,-7542,1988],[-7450,1956,-7497,1988],[-7340,1958,-7370,1990],
  [-7257,1959,-7325,1990],[-7251,2036,-7642,1863],[-7183,2055,-7597,1863],
  [-7127,2056,-6780,1981],[-6990,2057,-6736,1981],[-6879,2057,-6628,1981],
  [-6739,1948,-6583,1981],[-6684,1949,-6524,1982],[-6629,1949,-6482,1982],
  [-6494,1949,-6387,1858],[-6437,1949,-6342,1858],[-6326,1949,-6320,1982]
];

// Tuck the shrubs overlapping the slabs into the adjacent beds.
// Keep both trees whose trunks occupied the new driveway openings.
const shrubs=[
  [-6308,2010,-6296,2016],[-6309,1971,-6293,1971],[-6310,1867,-6294,1855],
  [-7785,1965,-7805,1977],[-7762,1966,-7738,1981],[-7656,1967,-7664,1994],
  [-7572,1968,-7560,2019],[-7527,1968,-7515,2022],[-7508,1968,-7476,2022],
  [-7363,1970,-7395,2003],[-7302,1971,-7298,2025],[-6762,1961,-6754,2015],
  [-6720,1961,-6708,2015],[-6619,1961,-6655,1988],[-6598,1961,-6564,1962],
  [-6578,1961,-6558,2015],[-6537,1961,-6545,2003],[-6346,1962,-6360,1962],
  [-7603,1882,-7567,1855],[-7584,1883,-7560,1871],[-6392,1877,-6372,1823],
  [-6371,1877,-6411,1877],[-6352,1877,-6328,1820],[-6332,1877,-6292,1835],
  [-6311,1877,-6307,1865]
];

export function haiqingParking(data,graded){
  const road=data.roads?.[469];
  if(data.haiqingBays||!data.haiqing||!data.items||!data.bays||road?.[1]!==5.5||
    road[5]?.join()!=='-7902,1922,-7245,1929,-7239,2026,-6848,2028,-6847,1919,-6236,1920')return data;
  const moves=new Map(),parkingMouth=new Map(data.parkingMouth),haiqingBays=new Set();
  const local=([x,z])=>x>=-7902&&x<=-6236&&z>=1800&&z<=2110;
  const items=data.items.filter(local),bays=data.bays.filter(local);
  let extra;
  for(const [x,z,X,Z] of stalls){
    const car=items.find(t=>t[2]===4&&t[0]===x&&t[1]===z);
    const old=bays.find(t=>t[0]===x&&t[1]===z);
    // The car at the southwest turn came without a pad. Keep it paired
    // with its own new bay even when the item and paint filters run apart.
    if(!car||(x===-7251?old:old?.[2]!==51))return data;
    const bay=[X,Z,51],side=Z>1920?1:-1;
    moves.set(car,[X,Z,4,car[3]>300?365:51]);
    if(old)moves.set(old,bay);
    else extra=bay;
    // Project the 0.51 rad axis from a 6.2 m setback onto the kerb.
    parkingMouth.set(bay,[X-19*side,Z-34*side]);
    haiqingBays.add(bay);
  }
  const trees=[[-7613,1962,-7656,1991,0],[-7615,1888,-7653,1887,0]];
  for(const [x,z,X,Z,k=2] of [...shrubs,...trees]){
    const plant=items.find(t=>t[2]===k&&t[0]===x&&t[1]===z);
    if(plant)moves.set(plant,[X,Z,...plant.slice(2)]);
  }
  for(const bay of haiqingBays)graded.add(bay);
  const move=t=>moves.get(t)??t;
  return {...data,items:data.items.map(move),bays:[...data.bays.map(move),extra],parkingMouth,haiqingBays};
}

// Continue the two wheel tracks from the exact edge of the graded slab
// to just under the lane. One side of each oblique cut is much longer.
export function haiqingAprons([X,Z,A],corners,ground,buf){
  const x=X/10,z=Z/10,s=Math.sin(A/100),c=Math.cos(A/100);
  const side=Z>1920?1:-1,[a,b]=side>0?[corners[3],corners[2]]:[corners[1],corners[0]];
  const [x0,z0,slope]=X<-7000?[-790.2,192.2,.7/65.7]:[-684.7,191.9,.1/61.1];
  const kerb=([u,,v])=>{
    const t=(z0+(u-x0)*slope+side*2.69-v)/(c-s*slope);
    const U=u+s*t,V=v+c*t;
    return [U,ground(U,V)+.115,V];
  };
  const lane=buf('lane',x,z),q=[a,b,kerb(b),kerb(a)];
  const u=side*(a[1]-b[1])/3.5,v=side*(a[1]-q[3][1])/Math.hypot(a[0]-q[3][0],a[2]-q[3][2]);
  lane.quad(...q,[c*u-s*v,1,-s*u-c*v],q.map(([x,,z])=>[x*.21,z*.21]),[.8,.79,.76]);
  const foot=([x,y,z])=>[x,y-.25,z];
  for(const i of [1,3]){
    const p=q[i],t=q[(i+1)%4],k=i===1?side:-side;
    lane.quad(p,t,foot(t),foot(p),[k*c,0,-k*s],[[0,0],[1,0],[1,.05],[0,.05]],[.48,.47,.44]);
  }
}
