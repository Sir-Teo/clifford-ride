// 九街 at 青怡路. The widened paved intersection remains in the recent
// aerials, after removal of the circular feature in the older views.
const centre=[-312.643,227.585];
const row=[
  [-3156,2195,-209,-3183,2169],[-3155,2360,-209,-3183,2204],
  [-3155,2415,-209,-3183,2330],[-3155,2469,105,-3183,2415],
  [-3154,2579,-209,-3183,2452],[-3154,2635,-209,-3182,2575]
];
const plants=[
  // Open the southern garden stairs, keeping the existing tree line.
  [-4500,2326,2,-4509,2327],[-4479,2326,2,-4463,2332],
  [-4196,2319,0,-4211,2319],[-4199,2324,2,-4208,2331],
  [-3919,2323,2,-3901,2337],[-3618,2321,2,-3630,2333],[-3599,2321,2,-3586,2334],
  [-2894,2312,0,-2905,2312],[-2608,2315,2,-2620,2324],[-2588,2315,2,-2577,2324],
  [-2333,2314,2,-2341,2314],[-2314,2314,2,-2299,2325],
  [-2076,2312,2,-2094,2312],[-1885,2311,2,-1901,2322],[-1862,2311,2,-1857,2311],
  // Keep the turning apron, vehicle ends and kerb returns clear.
  [-3217,2319,2,-3222,2311],[-3214,2234,2,-3225,2177],
  [-3196,2313,0,-3222,2337],[-3174,2319,2,-3227,2321],
  [-3193,2234,2,-3198,2146],[-3173,2234,2,-3171,2141],
  [-3089,2204,0,-3089,2176],[-3089,2339,0,-3089,2368],
  [-3084,2211,2,-3079,2188],[-3084,2233,2,-3063,2209],
  [-3083,2233,2,-3048,2212],[-3064,2233,2,-3049,2225],
  [-3070,2318,2,-3050,2331],[-3083,2317,2,-3063,2336],
  [-3083,2337,2,-3075,2351],[-3167,2590,2,-3170,2602]
];

export function ninthJunction(D,graded){
  if(!D.ninthVerge||D.ninthJunction||
     D.roads[483]?.join()!=='7,5.5,0,0,蝶舞九街,-4555,2284,-1749,2268'||
     D.roads[85]?.[5]?.slice(-4).join()!=='-3118,4046,-3133,895')return D;
  const change=new Map(),replace=new Map();
  const items=D.items.filter(([x,z])=>x<=-1750&&x>=-4530&&z>=2110&&z<2670);
  for(const [x,z,a,X,Z] of row){
    const t=items.find(t=>t[0]===x&&t[1]===z&&t[2]===4&&t[3]===a);
    const b=D.bays.find(t=>t[0]===x&&t[1]===z&&t[2]===-208);
    if(!t||!b)return D;
    change.set(t,[X,Z,4,Math.sign(a)*157,...t.slice(4)]);
    replace.set(b,[X,Z,-157]);
  }
  for(const [x,z,k,X,Z] of plants){
    const t=items.find(t=>t[0]===x&&t[1]===z&&t[2]===k);
    if(!t)return D;
    change.set(t,[X,Z,k,...t.slice(3)]);
  }
  for(const bay of replace.values())graded.add(bay);
  return {...D,ninthJunction:new Set(replace.values()),
    bays:D.bays.map(t=>replace.get(t)??t),items:D.items.map(t=>change.get(t)??t)};
}

export function ninthOpening(id,x,z){
  return (id===85||id===483)&&Math.hypot(x-centre[0],z-centre[1])<8.37;
}

// Four concrete shoulders. Stop under the two existing road lips and
// below the unpainted parking pads on the west side.
export function ninthSkirt({ground,buf}){
  const [cx,cz]=centre,lip=2.55,radius=7.91,a=Math.asin(lip/radius);
  const Q=buf('lane',cx,cz),up=[0,1,0],slab=[.821,.802,.758],edge=[.637,.629,.563];
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const point=(u,v)=>{
      const x=cx+sx*u,z=cz+sz*v;
      return [x,ground(x,z)+.083,z];
    };
    const ring=(i,t)=>{
      const theta=a+i/8*(Math.PI/2-2*a);
      return point(lip+t*(radius*Math.cos(theta)-lip),lip+t*(radius*Math.sin(theta)-lip));
    };
    const face=(poly,tint)=>{
      if(sx!==sz)poly.reverse();
      const k=Q.nv;
      for(const [x,y,z] of poly)Q.v(x,y,z,...up,x*.21,z*.21,...tint);
      Q.tri(k,k+1,k+2);
      if(poly.length===4)Q.tri(k,k+2,k+3);
    };
    for(let i=0;i<8;i++){
      face([point(lip,lip),ring(i+1,.2),ring(i,.2)],slab);
      let t=.2;
      for(const f of [.4,.6,.8,.965,1]){
        face([ring(i,t),ring(i+1,t),ring(i+1,f),ring(i,f)],f===1?edge:slab);
        t=f;
      }
    }
  }
}
