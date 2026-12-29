// 康怡雅园. Local survey grid from the lengths, stagger and gaps of the
// roof rows, anchored on the fountain at (-593.35,511). The reference grid
// is in quarter-metre-scale units. These are estimates, not street numbers.
// See docs/kangyi-villas-evidence.md. Keeping the odd ends of rows matters:
// they leave room for the diagonal drive by the pool and the central park.
const X=u=>-593.35+(u-1066)*.2749;
const Z=v=>511+(v-632)*.2735;
// Row, area family, slope, direction along Z, estimated roof centres.
const rows=[
['A',177,-.020,1,[119,133],[160,130],[202,130],[244,128],[286,126],[327,125],[369,125],[410,124],[453,124],[494,124],[536,124],[578,123],[620,123],[662,121],[703,120],[745,119],[792,113]],
['A',177,.020,1,[861,112],[905,114],[949,113],[991,112],[1034,112],[1076,112],[1117,116],[1159,117],[1201,117],[1243,117],[1284,118],[1326,118]],
['B',177,-.018,-1,[290,210],[328,205],[370,205],[411,204],[453,205],[495,205],[536,203],[579,203],[620,202],[662,201],[703,198],[745,197],[797,199]],
['B',177,-.005,-1,[867,195],[909,197],[950,197],[992,196],[1034,196],[1076,196],[1118,196],[1160,195],[1200,195],[1242,196],[1285,196],[1326,196]],
['C',177,-.024,1,[328,288],[370,287],[412,287],[453,287],[495,287],[537,285],[579,284],[621,282],[662,280],[704,279],[745,276],[797,276]],
['C',177,-.010,1,[868,276],[909,277],[951,277],[992,277],[1034,277],[1076,275],[1118,274],[1160,273],[1202,274],[1244,273],[1285,272],[1327,273]],
['D',260,-.020,-1,[376,377],[416,373],[462,372],[507,371],[552,369],[600,369],[651,371],[696,370],[742,369],[787,366]],
['D',234,-.010,-1,[878,367],[924,367],[971,365],[1017,365]],
['D',260,0,-1,[1105,379],[1151,380],[1197,379],[1243,379],[1289,379],[1333,380]],
['E',260,-.049,1,[425,453],[471,452],[515,452],[561,449],[605,447],[652,445],[698,443],[742,441]],
['E',260,0,1,[1106,457],[1152,457],[1197,457],[1243,457],[1289,458],[1334,457]],
['F',234,-.041,-1,[485,569],[539,567],[583,562],[630,560],[674,558],[718,557]],
['G',234,-.004,1,[538,668],[586,698],[632,697],[676,696],[718,697]],
['H',260,-.012,-1,[644,790],[699,791],[744,790]],
['H',260,-.008,-1,[1099,776],[1143,776],[1189,775],[1234,775],[1280,774],[1325,774]],
['I',260,-.010,1,[699,862],[745,863],[785,890]],
['I',234,-.035,1,[883,889],[927,887],[973,885],[1018,884]],
['I',260,0,1,[1107,853],[1153,852],[1200,853],[1245,853],[1291,853],[1334,852]],
['J',234,-.048,-1,[874,988],[919,985],[963,984],[1007,982]],
['J',260,-.013,-1,[1108,1004],[1154,1004],[1200,1004],[1245,1003],[1291,1002],[1334,1001]],
['K',234,0,1,[921,1092],[968,1118],[1010,1118]],
['K',260,-.010,1,[1108,1087],[1154,1087],[1200,1086],[1246,1086],[1291,1086],[1336,1085]],
['L',260,-.026,-1,[1110,1237],[1156,1236],[1202,1235],[1247,1233],[1292,1233],[1337,1232]],
['M',260,-.033,1,[1203,1313],[1249,1312],[1295,1311],[1338,1309]],
];

// Tangents change by a few degrees along each row. The inner crescent
// backs onto the park. The outer row backs onto the wooded boundary.
const outer=[
  [150,223,25],[172,264,25],[215,294,25],[236,336,25],
  [230,389,26],[251,429,26],[275,467,26],[296,507,26],[318,549,28],[341,587,28],[362,625,28],
  [420,651,33],[443,685,33],[466,723,33],[495,756,35],[521,793,35],[550,831,36],[576,868,36],
  [606,902,39],[634,936,39],[675,979,43],[706,1013,43],[736,1044,43],[770,1074,43],
  [801,1106,46],[834,1138,46],[868,1167,48],[901,1197,48],[936,1226,48],[970,1256,48],
  [1006,1284,51],[1040,1315,51],[1060,1361,54],[1099,1388,54],[1136,1415,57],[1178,1436,57],
  [1218,1458,57],[1256,1484,60],[1295,1506,60],[1332,1525,60]
];
const inner=[
  [866,461,-39],[838,502,-26],[821,551,-17],[812,599,-5],
  [813,646,6],[823,699,17],[843,744,25],[869,786,37]
];

export const kangyiSites=[];
export const gardenPoint=(s,u,v)=>[s.x+s.fz*u+s.fx*v,s.z-s.fx*u+s.fz*v];
function add(row,variant,u,v,bearing){
  const index=kangyiSites.length;
  const [width,depth]=variant===177?[8.2,10]:variant===234?[8.9,11.6]:[9.35,12.1];
  // Across 1100 the upper rooms turn together, rather than at every
  // other house. Retain both bespoke east ends. See kornville-wings.md.
  const mirror=row==='A'&&index<28?(index>=16&&index<=22?1:-1):
    row==='C'?(index===65?1:-1):index%2?-1:1;
  const s={index,x:X(u),z:Z(v),fx:Math.sin(bearing),fz:Math.cos(bearing),
    variant,width,depth,row,mirror,seed:14681+index*313};
  s.p=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>gardenPoint(s,width*a/2,depth*b/2));
  kangyiSites.push(s);
}
for(const [row,variant,slope,dir,...centres] of rows)
  for(const [x,z] of centres)add(row,variant,x,z,(dir<0?Math.PI:0)-Math.atan(slope));
for(const [x,z,deg] of outer)add('outer',234,x,z,Math.PI/2+deg*Math.PI/180);
for(const [x,z,deg] of inner)add('inner',234,x,z,-Math.PI/2+deg*Math.PI/180);

export function fitKangyi(site,ground){
  const a=site.p.map(([x,z])=>ground(x,z));
  const base=Math.max(...a)+.18;
  // On the downhill frontages set the garage into the exposed plinth.
  // Keep its sill above the cross slope and ease the drop to the gate.
  const {gate,width,depth,mirror}=site;
  const band=[.1645,.317,.4695].map(t=>-mirror*t*width);
  const grade=(u,v)=>ground(...gardenPoint(site,u,v))+.16-base;
  const apron=Math.min(...band.map(u=>grade(u,gate)));
  const threshold=Math.max(...band.map(u=>grade(u,depth/2)));
  const garageY=Math.min(0,Math.max(threshold+.018,apron+(gate-depth/2)*.125));
  return {...site,base,garageY,foundation:Math.min(...a)-base-.45};
}

// Estimated carriageways under the canopy. Tie into two vertices of the
// original one-way fountain loop without adding a shortcut to 绿怡南路.
const drives=[
  [[111,171],[216,167],[501,165],[829,155],[1170,156],[1354,157]],
  [[292,334],[536,328],[830,320],[1058,318],[1354,318]],
  [[365,523],[520,510],[703,502],[767,493]],
  [[510,708],[577,745],[741,742],[782,725]],
  [[705,950],[834,937],[1053,928],[1354,928]],
  [[908,1143],[974,1169],[1058,1168],[1354,1168]],
  [[1142,1357],[1218,1364],[1350,1362]],
  [[829,155],[830,320],[830,404],[799,451],[767,493],[766,574],[766,647],[782,725],[810,778],[833,815],[834,937]],
  [[1058,318],[1059,434],[1060,512],[1354,512]],
  [[1051,723],[1354,723]],
  [[1051,723],[1053,928],[1058,1168],[1059,1245],[1102,1310],[1142,1357]],
  [[216,167],[223,205],[268,265],[292,334],[299,373],[365,523],[432,600],[510,708],
    [608,828],[705,950],[813,1038],[908,1143],[1045,1254],[1142,1357],[1232,1422],[1354,1491]]
];
const line=points=>points.map(([x,z])=>[X(x),Z(z)]);
export const kangyiLanes=drives.map(line);
kangyiLanes.push([[-594.1,491.7],...line([[1060,512]])],[[-593.9,530.4],...line([[1051,723]])]);
const kySource=5519;
export function kangyiModel(data){
  if(data.kangyi||data.zones?.[2]?.[0]!=='祈福新邨康怡雅园')return data;
  const old=data.buildings.slice(kySource,5688);
  if(old.length!==169||!old.every(([st,n,es,name,p,h])=>
    st===0&&n===3&&es===1&&!name&&h===1&&p.length===8))return data;
  // Only replace the pinned VIL and ARC runs of tools/layout.py.
  if(old.flatMap(b=>b[4]).reduce((s,n)=>Math.imul(s,31)+n|0,0)!==865964761)return data;
  const ring=data.roads[453]?.[5];
  if(!ring||!kangyiLanes.slice(-2).every(([[x,z]])=>
    ring.some((v,i)=>i%2===0&&v===x*10&&ring[i+1]===z*10)))return data;
  const buildings=(data.hupan?.buildings??data.buildings).slice();
  kangyiSites.forEach((site,i)=>{
    const b=[0,3,1,'',site.p.flat().map(v=>v*10),1];
    buildings[i<old.length?kySource+i:buildings.length]=b;
  });
  const start=data.roads.length;
  const roads=data.roads.concat(kangyiLanes.map(p=>[7,4.1,0,0,'',p.flat().map(v=>Math.round(v*10))]));
  return {...data,roads,kangyi:{sites:kangyiSites,removed:new Set(old),buildings,start}};
}

// First intersection with the edge of any private drive. A swept circle
// around the end of each segment closes the small triangular gaps on bends.
const segments=kangyiLanes.flatMap(line=>line.slice(1).map((q,i)=>[line[i],q]));
function approach(s){
  const local=([X,Z])=>[(X-s.x)*s.fz-(Z-s.z)*s.fx,(X-s.x)*s.fx+(Z-s.z)*s.fz];
  const nearby=segments.filter(([[x,z],[p,q]])=>s.x>Math.min(x,p)-26&&s.x<Math.max(x,p)+26&&
    s.z>Math.min(z,q)-26&&s.z<Math.max(z,q)+26).map(([a,b])=>[local(a),local(b)]);
  const radius=2.05;
  const edge=u=>{
    let v=Infinity;
    for(const [[a,b],[c,d]] of nearby){
      const length=Math.hypot(c-a,d-b);
      if(Math.abs(c-a)>.001){
        const dx=(d-b)*radius/length,dy=(a-c)*radius/length;
        for(const side of [-1,1]){
          const t=(u-a-dx*side)/(c-a),y=b+(d-b)*t+dy*side;
          if(t>=0&&t<=1&&y>0)v=Math.min(v,y);
        }
      }
      for(const [x,y] of [[a,b],[c,d]])if(y>0&&Math.abs(x-u)<radius)
        v=Math.min(v,y-Math.sqrt(radius*radius-(x-u)**2));
    }
    return v;
  };
  const a=s.width/2,b=s.depth/2;
  const across=Array.from({length:21},(_,i)=>edge((i-10)*a/10));
  s.reach=across[10];
  s.gate=Math.min(b+9,Math.min(...across)-.59);
  s.edge=edge;
}
kangyiSites.forEach(approach);

// Keep the older planting outside this parcel, including the pool and
// apartment grounds along the south-west boundary.
export function oldKangyiPlant({x,z,k}){
  return k<=2&&x>=-879&&z>=355&&z<=772&&x<=-508&&x>westernEdge(z);
}
export function kornvilleDistance(x,z){
  return Math.max(0,z-769,355-z,x+508,(westernEdge(z)-x)*.64);
}
function westernEdge(z){
  return z<488.3?-879.2+(z-353)*64.2/135.3:
    z<626?-815+(z-488.3)*108.3/137.7:
    z<717.4?-706.7+(z-626)*104.1/91.4:-602.6+(z-717.4)*96.2/55;
}

export const kornvilleDrive=11;
export const kornvilleSpeed=2.76;
export function kornvilleView(metres){
  // Look into the gardens on the outside of the curve, then back up
  // the connecting lanes. Keep the bends visible throughout.
  return {pan:-.19+.43*Math.sin(metres*.053),tilt:.115+.04*Math.cos(metres*.053)};
}
