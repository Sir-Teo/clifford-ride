import {westEnds} from './luyi-west.js';
import {eastEnds} from './luyi-ends.js';
// 绿怡二街 to 十一街, except 十街. Fifth has the parking on the north.
// Eleventh has a row of five-storey walk-ups on the north side.
import {firstCourt,firstCut,firstGarden,firstGardens,firstLift} from './luyi-one.js';
import {threeDetails,thirdLift} from './luyi-three.js';
import {sixDetails} from './luyi-six.js';
import {sevenDetails} from './luyi-seven.js';
import {nineDetails,apronLinks} from './luyi-nine-details.js';
import {courtShoulder} from './cuiyi-shoulder.js';
import {eastProfile as courtProfile} from './luyi-east-axis.js';
import {compactCuiyiPairs} from './cuiyi-east.js';
import {courtEntrances} from './cuiyi-sixteen-gates.js';
import {rowGardens,tenthCourt} from './luyi-courts.js';
import {courtSigns} from './cuiyi-signs.js';

const two=courtProfile(588,'绿怡二街',
  [-1283,194,-1230,194,-1200,189,-1090,147,-1050,143,833,142,878,145,917,163,954,194,976,202],
  [-91.3,-80.4,-74.1,-63.2,-57,-46.2,-37.4,-26.6,-19.4,-12.2,-8.6,2.2,5.8,16.6,20.2,31,42.5,60.2,71.1,88.7],
  [-59.3,-49.3,-32.3,-22.4,-10.1,-.1,12.1,22.1,42.5,60.1,71.1,88.7],[],5.77);
const three=courtProfile(586,'绿怡三街',
  [-1284,-135,-1240,-135,-1210,-141,-1100,-183,-1060,-190,833,-193,878,-190,917,-171,954,-136,977,-127],
  [-91.3,-80.4,-74.1,-63.2,-57,-46.2,-32,-23,-9.5,-.5,13,21.9,42.6,60.2,71.2,88.8],
  [-91.3,-80.4,-74.3,-63.4,-57.2,-46.4,-33.8,-26.6,-19.4,-12.2,-5,2.2,9.4,16.6,23.8,31.1,42.6,60.2,71.1,88.7],[],6.26);
const five=courtProfile(587,'绿怡五街',
  [-1285,-477,-1240,-477,-1210,-478,-1130,-485,-1080,-487,830,-495,870,-494,940,-481,965,-471,978,-469],
  [-95.6,-92,-84.8,-77.6,-70.4,-63.2,-56,-48.8,-37.7,-30.5,-23.3,-16.1,-8.9,1.9,5.5,16.3,19.9,27.1,42.3,56.4,70.9,88.5],
  [-91.3,-80.4,-74.3,-63.4,-57.2,-46.4,-32.1,-23.2,-9.7,-.7,12.8,21.8,42.6,60.2,71.2,88.8],[],5.72,6.24);
const six=courtProfile(591,'绿怡六街',
  [-1287,-811,-1240,-811,-1210,-815,-1130,-841,-1080,-845,820,-853,866,-850,935,-815,956,-806,979,-803],
  [-74.5,-63.7,-57.5,-46.6,-32.4,-23.5,-9.9,-1,12.5,21.5,71,88.6],
  [-99.3,-92,-84.8,-74,-70.4,-63.2,-52.4,-48.8,-34.1,-26.9,-19.7,-12.5,-8.9,1.9,5.5,16.3,23.5,27.1,42.4,60,70.9,88.5],[],5.9);
const seven=courtProfile(589,'绿怡七街',
  [-1288,-1140,-1240,-1140,-1210,-1144,-1130,-1168,-1080,-1173,830,-1178,870,-1174,940,-1143,965,-1134,981,-1132],
  [-107.5,-94.3,-82.1,-72.2,-59.9,-50,-37.8,-27,-19.8,-12.6,-9,1.8,9,16.2,19.8,27.1,42.3,59.9,70.9,85],
  [-74.7,-63.8,-57.7,-46.8,-32.6,-23.7,-10.1,-1.2,12.4,21.3,70.8,88.4],[],5.82,6.1);
const eight=courtProfile(590,'绿怡八街',
  [-1289,-1455,-1240,-1455,-1210,-1459,-1130,-1492,-1080,-1498,830,-1507,870,-1503,940,-1460,965,-1450,982,-1447],
  [-105.8,-102.2,-91.4,-87.8,-77,-69.8,-66.2,-55.4,-51.8,-41,-28.9,-18.9,-6.8,3.2,15.4,25.4,41.7,59.3,70.2,87.8],
  [-104.3,-94.3,-82.1,-72.2,-59.9,-50,-34.2,-27,-19.8,-12.6,-5.4,1.8,9.1,16.2,19.8,27.1,42.3,59.9,70.9,88.5],[],5.74,5.68);
const nine=courtProfile(592,'绿怡九街',
  [-1291,-1805,-1240,-1805,-1210,-1809,-1130,-1829,-1080,-1832,830,-1842,870,-1839,940,-1808,965,-1799,983,-1797],
  [-104.7,-101.1,-93.9,-86.7,-79.5,-68.7,-65.1,-57.9,-47.1,-39.9,-27.8,-17.9,-5.6,4.2,13.2,26.4,42.7,60.3,71.3,88.9],
  [-105.8,-102.2,-91.4,-84.2,-80.6,-69.8,-62.6,-55.4,-48.2,-44.6,-28.9,-18.9,-6.7,3.2,15.4,25.4,41.7,59.3,70.2,87.8],
  [],5.94);
const eleven=courtProfile(594,'绿怡十一街',
  [-1293,-2443,-1240,-2443,-1210,-2449,-1100,-2498,-1060,-2506,-1040,-2507,800,-2499,840,-2495,916,-2459,961,-2437,986,-2435],
  [-101.3,-73.6,-45.35,-17.05,14.1,46.2,78.2],
  [-105.4,-98.2,-91,-83.8,-80.2,-73,-65.8,-58.6,-47.8,-40.6,-28.6,-18.6,-6.3,3.5,15.8,25.8,42,59.6,70.6,84.7],
  [[84,812],[85,810],[86,809],[87,811],[88,814],[89,813],[90,808]],5.94);
const streets=[nine,eleven,seven,eight,five,six,two,three];
// The two rows of crowns on Fifth overlap. Split the old single line
// across both verges, avoiding the openings at either end of the street.
const fifthSouth=new Set([-962,-823,-685,-526,-366,-229,-97,27,565,698,818]);
const byRoad=new Map(streets.map(s=>[s.i,s]));
export const nineProfile=i=>byRoad.get(i)??null;
export function nineLine(i,line,east=true){
  const s=nineProfile(i);
  return s&&line.join()===s.before?(east?s.line:s.survey):line;
}
// Both ends of 八街 show trunks between the parking and the gate walls.
// Reuse trees from the tightest groups opposite. Keys are the fitted
// north verge positions in decimetres, values are the new eastings.
const eighthShade=new Map([
  [-1076,-1082],[-940,-972],[-808,-859],[-645,-752],[-572,-635],
  [-432,-535],[-310,-387],[-163,-224],[-47,-80],[74,66],
  [226,245],[382,386],[534,532],[664,651],[784,758],[857,839]
]);
export function luyiNineSite(D){
  if(D.luyiNine||!D.items||streets.some(({i,name,before})=>
    D.roads?.[i]?.[4]!==name||D.roads[i][5].join()!==before))return D;
  // Keep the north hedge by the new kerb. Leave openings for arches,
  // the bins and the signs. Spread displaced shrubs along the same row.
  const used=new Map();
  const items=D.items.map(t=>{
    // Two original garden trees with underplanting were in the newly
    // identified roof. Replant them in the adjoining common garden.
    if(t[0]>=-1072&&t[0]<=-853&&t[1]>=-1070&&t[1]<=-919&&t[2]<=2)
      return [t[0]+1384,t[1]-58,...t.slice(2)];
    const [X,Z,k]=t;
    if(X===930&&Z===-1165&&k===3)return [930,-1206,k,t[3]];
    if(X===-1209&&k===1&&(Z===-1057||Z===-918))return [X,Z,0,Z===-1057?137:123];
    if(X===928&&Z===-525&&k===3)return [928,-575,k,t[3]];
    if(k>2||X< -1210||X>930)return t;
    if(X===-1130&&Z===-38&&k===1)return [-1179,-38,k,t[3]];
    const s=Z>=-2545&&Z<=-2400?eleven:Z>=-1894&&Z<=-1758?nine:
      Z>=-1554&&Z<=-1400?eight:Z>=-1234&&Z<=-1092?seven:
      Z>=-888&&Z<=-759?six:Z>=-570&&Z<=-421?five:
      Z>=-224&&Z<=-83?three:Z>=103&&Z<=239?two:null;
    if(!s)return t;
    let x=X/10;
    if(s===six&&X===762&&Z===-771)x=78.62;
    const low=s===three||s===two;
    const north=!(s===five&&k===0&&fifthSouth.has(X))&&
      Z<(s===eleven?-2450:s===nine?-1800:s===eight?-1450:s.line[1]);
    const doors=north?s.north:s.south,key=s.i*4+(north?1:0)+(k===2?2:0);
    const row=used.get(key)||[];
    const clear=u=>u>=(low?-104:-121)&&u<=(low?84:s===six||s===five?86:k===2?89.8:87.5)&&!doors.some(g=>Math.abs(u-g)<1.68)&&
      !row.some(q=>Math.abs(q-u)<(k===2?1.18:3.2))&&
      (u< -120||u> -116.2)&&(!north||Math.abs(u-62.55)>1);
    for(let j=1;!clear(x)&&j<930;j++)
      x=X/10+Math.ceil(j/2)*(j%2?-.46:.46);
    row.push(x);
    used.set(key,row);
    if(s===eight&&north&&k===0){
      const u=eighthShade.get(Math.round(x*10));
      if(u!==undefined){
        const z=eight.axis(u/10)+6.07;
        return [u,Math.round(z*10),k,Math.min(108,t[3]+10)];
      }
    }
    const d=(north?-1:1)*(north===(s===five)?Math.max(3.1,s.edge(x))+.49:
      x>85||x< -108?3.27:k===2?2.86:2.93);
    return [Math.round(x*10),Math.round((s.axis(x)+d)*10),k,t[3]];
  });
  return {...D,luyiNine:true,items};
}
// On the last northern approach the running edge curves around
// the vertex (87, -150.3) before picking up the eastward bend.
function eighthKerb(x){
  return x>87?-150.3-Math.sqrt(2.3**2-(x-87)**2):eight.axis(x)-2.3;
}
export function nineLift(x,z){
  if(z>24)return firstLift(x,z);
  if(x< -116||x>90||z< -251)return 0;
  if(x<=-111&&z>=-15&&z<=16){
    const h=thirdLift(x,z,two,three);
    if(h)return h;
  }
  const s=z>1?two:z> -33?three:z> -66?five:z> -99?six:z> -129?seven:z> -165?eight:z> -210?nine:eleven;
  const u=s===five?s.axis(x)-z:z-s.axis(x);
  if(s===eight){
    // Match the short tile ramps at the north kerb and the existing
    // parking apron connectors opposite. Leave the tree beds at grade.
    if(u< -2.3&&u> -5.8&&s.north.some(d=>Math.abs(x-d)<.77)){
      if(x>87&&u> -3.7&&Math.abs(x-87.59)>.41)return 0;
      const depth=eighthKerb(x)-z;
      return depth<=0?0:Math.max(.055,.13-depth*.075);
    }
    if(u>=2.24){
      const d=u-s.edge(x);
      if(d<=0)return .13;
      if(u<7.9&&s.south.some(a=>Math.abs(x-a)<.76))
        return Math.max(.056,.13-d*.157);
    }
    return 0;
  }
  return u>=2.24&&u<=s.edge(x)?.13:0;
}
export function nineCut(x,z,i){
  if(i===4||i===585)return firstCut(x,z,i);
  const s=nineProfile(i);
  return !!s&&x>=s.left&&x<=s.right&&
    ((s===two&&x<=-111)||(s===five?z<s.axis(x):z>s.axis(x))||(s===five?s.south:s.north).some(X=>Math.abs(x-X)<1.23));
}
export function nineGarden(x,z,X,Z){
  if(z>40)return firstGarden(x,z,X,Z);
  return Math.min(x,X)>=-114&&Math.max(x,X)<=95&&Math.abs(z-Z)<.4&&
    (z>=-225.2&&z<=-222.3||z>=-208.5&&z<=-206.2||
     z>=-258.4&&z<=-255.2||z>=-241.6&&z<=-239.4||z>=-192.1&&z<=-189.2||z>=-175.4&&z<=-173.1||
     z>=-157.1&&z<=-155.9||z>=-142.4&&z<=-139.9||z>=-125.9&&z<=-123.3||z>=-110&&z<=-106.1||
     z>=-94.3&&z<=-90.8||z>=-76.5&&z<=-75.3||z>=-60&&z<=-57.1||z>=-43.6&&z<=-40||
     z>=-28&&z<=-24.6||z>=-10.4&&z<=-8||z>=6&&z<=8.6||z>=22.4&&z<=24.7);
}
let blocked=()=>false;
export const atNineDoor=t=>blocked(t);
export function compactNine(W,tops){
  if(!W.D.luyiNine||!eleven.fitted(W.roads[594])){blocked=()=>false;return}
  blocked=compactCuiyiPairs(W,tops,eleven.owners,[-125,110,-290,-228]);
  courtEntrances(W,eleven.axis,eleven.edge,594);
}
export function luyiNine(W,compact,plans){
  if(!W.D.luyiNine)return [];
  const items=[],rows=Array.from(plans);
  for(const s of streets){
    if(!s.fitted(W.roads[s.i]))continue;
    if(!compact&&s===eleven)courtEntrances(W,s.axis,s.edge,s.i);
    const drains=s===nine?[-94.7,-67.2,-27.1,1.1,42.6,73.3]:s===eleven?[-97.1,-62.8,-16,9.1,34.2,72.3]:
      s===seven?[-112,-83.65,-39.7,-19.74,25.18,59.2,76.81]:
      s===five?[-109.4,-79.2,-50.7,-21.1,12.3,44.6,79.3]:s===six?[-111,-81.1,-46.6,-10.7,32.4,55.2,77]:
      s===two?[-103.2,-70,-38.3,-14.5,7.4,34.7,65.5,80.6]:
      s===three?[-106,-76,-44,-20.4,13.73,36.97,67.23,84.62]:
      [-109,-76.98,-53.57,-8.58,30.73,51.75,83.11];
    // Leave the five-metre west drive open across both rows of kerbs.
    const south=s===two?[-114.5,-113,...s.south]:s===three?[-115,-113.5,-112,...s.south]:s===five?null:s.south;
    courtShoulder(W,{...s,south,drains});
    courtSigns(W,s);
    const arches=rows.filter(t=>t?.roadIndex===s.i).map(t=>nineCourt(t,W.ground))
      .filter(Boolean).sort((a,b)=>a.x-b.x);
    items.push(...rowGardens(W,arches));
    apronLinks(W,s,arches,s===five);
    if(s===two||s===three)items.push(...threeDetails(W,s,arches,two,three));
    else if(s===five||s===six)items.push(...sixDetails(W,s,arches));
    else if(s===seven||s===eight)items.push(...sevenDetails(W,s,arches));
    else{
      items.push(...parking(s));
      nineDetails(W,s,arches);
    }
  }
  items.push(...firstGardens(W,rows));
  eastEnds(W,rows);
  items.push(...westEnds(W,rows,t=>nineCourt(t,W.ground)??tenthCourt(t,W.ground)??firstCourt(t,W.ground)));
  return items;
}

// White arches stand in the garden screens. The last house on Eleventh
// has a recessed entrance wall behind the projecting corner room.
export function nineCourt(l,ground){
  const s=nineProfile(l?.roadIndex);
  if(!s||l.street!==s.name||l.type!=='row')return;
  const {door:e,cx,span}=l,north=e.nz>0,x=e.x;
  // Carry the gate of the recessed middle six on each street forward
  // beyond the projecting wings. Fifth has its apron on the north.
  const recess=s===seven&&!north&&e.z> -107||s===six&&north&&e.z< -93.7||
    s===five&&!north&&e.z> -41||s===three&&north&&e.z< -27.6;
  const moved=s===eleven&&x>80||recess||s===five&&!north;
  let depth=north?2.33:e.run-.05;
  if(recess)depth=4.06;
  else if(north&&(s===two||s===three))depth=2.17;
  else if(north&&s===seven&&x>80)depth=3.34;
  else if(s===eleven&&!north&&x>80)depth=3.25;
  else if(s===five)depth=north?x>53&&x<60?3.18:e.run-.05:x>85?1.35:2.26;
  const z=e.z+e.nz*depth,y=north||moved?ground(x,z)+.056:e.y;
  const c={west:l.westEnd,north,moved,left:cx-span/2,right:cx+span/2,e,x,z,y,base:l.base};
  if((s===two||s===three||s===five||s===six)&&c.right>93){
    c.roomEdge=c.right;
    c.right=s===three?91.92:s===two?92.16:92.57;
  }
  if(north&&s===seven&&x< -90)c.screen='#206451';
  if(!north&&s===six&&x>67)c.screen='#136050';
  if(north&&s===eight){
    // The original garden walks stop short of the kerb, particularly
    // where the eastern lane bends. Retain the three offset approaches.
    const [offset,,width]=e.walk?.at(-1)??[0,0,.94];
    const end=eighthKerb(x+offset*e.dx)-e.z;
    c.path=e.walk?.slice(0,-1)??[[0,e.run-.08,width],[0,depth,width]];
    c.path.push([offset,end-1,width],[offset,end+.1,width,eighthKerb]);
  }
  if(north===(s===five)){
    // Clip each path at the parking strip, including the sharp taper at
    // the eastern end. The former walks carried on underneath the slab.
    const finish=Math.abs(e.z-s.axis(x))-s.edge(x)+.12;
    const n=Math.max(1,Math.ceil((finish-e.run)/1.17));
    c.path=Array.from({length:n+1},(_,j)=>[0,e.run-.08+(finish-e.run+.08)*j/n,.82]);
  }
  return c;
}

const red=[.32,.011,.022],black=[.022,.025,.027],blue=[.029,.064,.18];
const white=[.864,.877,.87],silver=[.45,.46,.49],grey=[.13,.15,.182];
function parking(s){
  // The last red saloon and the black and white cars beyond it are
  // visible from the eastern entrances. Fill the middle at lower density.
  const row=s===nine?[
    [-111,0,red],[-96.9,2,grey],[-75.2,0,silver],[-58.98,0,white,1],[-51.8,0,white,1],
    [-39.4,1,black],[-33.85,2,silver],[-23.8,0,blue],[-12.8,0,white],
    [9.63,2,grey],[20.44,0,black],[31.6,0,white],[48.46,2,silver],
    [54.51,0,white],[64.7,1,white],[83.12,0,red]
  ]:[
    [-109.91,0,white],[-101.8,2,white,1],[-87.4,1,grey,1],[-69.4,0,black,1],[-53.28,2,white],[-35.26,1,silver],[-23.48,0,black],
    [-11.33,1,silver],[-1.14,2,blue],[9.4,0,black],[20.86,1,silver],
    [31.07,0,white],[37.6,1,grey],[47.3,0,white],[53.8,1,silver],
    [65.12,2,white],[74.58,1,black],[80.55,0,red]
  ];
  return row.map(([x,parkModel,c,narrow],i)=>({
    x,z:s.axis(x)+(x< -109?3.99:narrow?3.91:x< -12?3.72:3.53),s:(narrow?.608:1.104)+.019*(i%3-1),k:4,parkModel,c
  }));
}
