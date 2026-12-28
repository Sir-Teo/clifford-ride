// Southern row on 蝶舞十街, matched by the first and rear wall starts.
// The door remains on the north side, with the paired stacks behind.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';
const sites=[
  [1107,-442.3,153.7,-450.6,165.5],[1086,-407.4,149.9,-430.1,165.5],
  [1087,-380.9,149.9,-403.6,165.5],[1108,-349.9,150,-378.1,165.7],
  [1097,-324.7,149.9,-345.7,165.6],[1098,-280.2,150.3,-301.2,165.9],
  [1081,-253.9,150.5,-276.6,166.1],[1096,-228.9,150.5,-249.9,166.1],
  [1100,-214.6,153.4,-223.1,165.1],[1099,-191.7,154,-200.1,165.8]
];
export const southernHomes=sites.map(t=>t[0]);
export const southTenth=p=>match(p,sites);
function match(p,rows){
  const a=p[0],b=p[p.length/2];
  return b&&rows.find(([,x,z,X,Z])=>a[0]===x&&a[1]===z&&b[0]===X&&b[1]===Z)?.[0];
}
// Next row facing the unnamed path immediately north of 九街.
const middle=[
  [1084,-430,192.8,-452.6,208.5],[1085,-405,193,-427.6,208.6],
  [1109,-373.7,193.1,-401.9,208.7],[1088,-347.9,193.3,-370.5,208.9],
  [1089,-322.9,193.7,-343.9,209.3],[1095,-280,192.5,-301,208.2],
  [1078,-248.1,192.8,-276.3,208.5],[1094,-223.7,192.9,-244.7,208.6],
  [1093,-198.4,192.6,-219.4,208.3],[1092,-173.3,192.3,-194.3,207.9]
];
export const middleHomes=middle.map(t=>t[0]);
export const middleCourt=p=>match(p,middle);
const ninth=[
  [1072,-441.8,241.4,-450.2,253.2],[1082,-407.3,237.7,-429.9,253.3],
  [1083,-380.8,237.7,-403.4,253.3],[1091,-348.7,237.5,-376.9,253.2],
  [1090,-324,237.6,-345,253.3],[1077,-279.4,236.4,-300.4,252],
  [1076,-247.6,236.7,-275.7,252.3],[1074,-220.7,236.4,-243.3,252.1],
  [1075,-195,236.6,-216,252.3],[1073,-181.1,240.2,-189.5,252]
];
export const ninthHomes=ninth.map(t=>t[0]);
export const ninthCourt=p=>match(p,ninth);
const eighth=[
  [1068,-405.6,280.3,-426.6,295.9],[1070,-377.4,280.3,-400,295.9],
  [1071,-350.9,280.3,-373.6,295.9],[1069,-323,279.7,-344,295.3],
  [1064,-280,279.7,-301,295.3],[1066,-251.8,279.7,-274.4,295.3],
  [1067,-225.3,279.7,-247.9,295.3],[1065,-197.4,279.1,-218.4,294.8]
];
export const eighthHomes=eighth.map(t=>t[0]);
export const eighthCourt=p=>match(p,eighth);
// South side of 蝶舞八街. Four rings start just past their front wall.
const street=[
  [1061,-441.5,327,-450,338.8],[1060,-418.8,327.5,-427.3,339.3],
  [1059,-379.1,323.3,-407.3,339],[1058,-347.9,323.3,-376.1,339],
  [1057,-323.6,323.2,-344.6,338.9],[1053,-300.5,322.5,-279.5,338.1],
  [1054,-276.2,322.6,-248,338.2],[1052,-219.3,322.6,-242,338.3],
  [1055,-205.3,326.6,-196.8,338.4],[1056,-182.6,326.1,-174.1,337.8]
];
export const eighthStreetHomes=street.map(t=>t[0]);
export const eighthStreet=p=>match(p,street);
export const offsetRear=id=>id===1053||id===1054||id===1055||id===1056;
const deep=[1086,1087,1081,1084,1085,1088,1082,1083,1074,1070,1071,1066,1067,1052];
export const pairedSouth=id=>deep.includes(id);
const broad=[1108,1109,1078,1091,1076,1054,1058,1059];
export const wideSouth=id=>broad.includes(id);
export function fittedCourt(index,p){
  if(index===482)return middleCourt(p);
  if(index===483)return ninthCourt(p);
  if(index===484)return eighthCourt(p);
  if(index===485)return eighthStreet(p);
}

// The original export generated an equipment box in the centre. The
// aerials show open grey roofs and two adjoining light-coloured halves.
export function tenthDeck(id,p,Q,lip){
  if(southTenth(p)!==id)return false;
  return walkupDeck(p,Q,lip,id);
}

export function walkupDeck(p,Q,lip,id){
  const rim=[.692,.665,.599],inner=[.326,.307,.278],base=[.245,.227,.204];
  const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0],floor=lip-.265;
  const normals=p.map(([x,z],i)=>{
    const [X,Z]=p[(i+1)%p.length],L=Math.hypot(X-x,Z-z);
    return [(Z-z)/L,(x-X)/L];
  });
  const inset=p.map(([x,z],i)=>{
    const [a,b]=normals.at(i-1),[c,d]=normals[i],w=.198/(1+a*c+b*d);
    return [x+w*(a+c),z+w*(b+d)];
  });
  const at=([x,z],h)=>[x,h,z];
  for(const [i,a] of p.entries()){
    const j=(i+1)%p.length,A=inset[i],B=inset[j],[x,z]=normals[i];
    Q.quad(at(a,lip),at(p[j],lip),at(B,lip),at(A,lip),up,uv,rim);
    Q.quad(at(B,floor),at(A,floor),at(A,lip),at(B,lip),[x,0,z],uv,inner);
  }
  // Cut triangles at the change of finish. The boundary runs across
  // the narrow waist of the plan, leaving both side recesses open.
  const split=id===1087?157.63:id===1108?157.81:id===1052?330.5:id===1064?287.49:id===1065?286.92:null;
  const sector=id===1052?-230.65:id===1064?-290.55:id===1065?-208.91:null;
  const clip=(ring,sign,axis=1,cut=split)=>{
    const out=[];
    for(const [i,a] of ring.entries()){
      const b=ring[(i+1)%ring.length],l=sign*(a[axis]-cut),r=sign*(b[axis]-cut);
      if(l<=0)out.push(a);
      if(l*r<0)out.push(a.map((v,k)=>k===axis?cut:v+(b[k]-v)*l/(l-r)));
    }
    return out;
  };
  const paint=(ring,c)=>{
    if(ring.length<3)return;
    const k=Q.nv;
    for(const [x,z] of ring)Q.v(x,floor,z,0,1,0,x/4,z/4,...c);
    for(let i=1;i+1<ring.length;i++)Q.tri(k,k+i+1,k+i);
  };
  for(const triangle of ShapeUtils.triangulateShape(inset.map(q=>new Vector2(...q)),[])){
    const ring=triangle.map(i=>inset[i]);
    if(sector){
      // The SW patch on 1065 changes colour between dates. The SE
      // sections on 1064 and 1052 stay darker. Follow each outline.
      const south=clip(ring,-1),sign=id===1065?1:-1;
      paint(clip(ring,1),base);
      paint(clip(south,-sign,0,sector),base);
      paint(clip(south,sign,0,sector),id!==1065?[.095,.087,.088]:[.443,.271,.201]);
    }else if(!split)paint(ring,base);
    else{
      const side=id===1087?1:-1;
      paint(clip(ring,side),[.807,.767,.679]);
      paint(clip(ring,-side),base);
    }
  }
  return true;
}

// Five cars on 青怡路 south of the junction. Group three near the
// tree break and leave space for the existing palm and the cross walk.
export function southRowParking(D,graded){
  if(!D.tenthCourt||D.tenthSouth||D.roads[482]?.[5]?.join()!=='-4558,1847,-1752,1831')return D;
  const move=new Map(),bays=new Set();
  for(const [x,z,a,Z] of [[-3160,1510,-209,1510],[-3159,1565,-209,1565],
    [-3159,1619,105,1632],[-3159,1673,-209,1663],[-3159,1729,105,1694]]){
    const car=D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===4&&t[3]===a);
    const old=D.bays.find(t=>t[0]===x&&t[1]===z&&t[2]===-208);
    if(!car||!old)return D;
    const bay=[-3186,Z,-157];
    move.set(car,[-3186,Z,4,Math.sign(a)*157,...car.slice(4)]);
    move.set(old,bay);
    bays.add(bay);
  }
  for(const [z,Z] of [[1649,1609],[1693,1732]]){
    const t=D.items.find(t=>t[0]===-3171&&t[1]===z&&t[2]===2);
    if(!t)return D;
    move.set(t,[t[0],Z,...t.slice(2)]);
  }
  for(const bay of bays)graded.add(bay);
  const next=t=>move.get(t)??t;
  return {...D,tenthSouth:bays,bays:D.bays.map(next),items:D.items.map(next)};
}
