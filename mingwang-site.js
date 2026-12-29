// 祈福·名望天下. Municipal plans and road alignment in docs/mingwang.md.
// Positions in local metres, x east, z south. These are low shared bases
// under existing apartment towers, not additional residential addresses.
import {courtPlan} from './mingwang-court.js';
import {eastCourtPlan} from './mingwang-east.js';
import {linkRings} from './mingwang-links.js';

const sum=p=>p?.reduce((h,n)=>Math.imul(h,31)+n|0,0);
const shells=[[103,1203099747],[104,-610660602],[105,-1888101196],[106,-1766426152],[924,26017980],[923,556152552]];
const roads=[[437,1105942143],[568,1268457762],[615,630036498],[616,-1810955936]];
export function mingwangModel(d){
  if(d.mingwang!==undefined||d.terrain?.step!==12||d.terrain.nx!==392||d.terrain.nz!==314||
    d.box?.join(',')!=='-2350,2350,-1900,1860'||!shells.every(([i,h])=>sum(d.buildings?.[i]?.[4])===h)
    ||!roads.every(([i,h])=>sum(d.roads?.[i]?.[5])===h))return d;
  // Move the generated tree row off the steps to the adjoining verge.
  // Retain order, crown draws and colours elsewhere in the estate.
  const edge=new Map([
    ['7280,-7137',[7427,-7197]],['7415,-7093',[7498,-7167]],['7226,-7094',[7384,-7171]],
    ['7334,-7142',[7419,-7153]],['7248,-7131',[7401,-7153]],['7229,-7131',[7383,-7153]]
  ]);
  // Six diagonal templates crossed the entrance to the garage and
  // the foot of the steps. Keep the fleet order and their painted bays
  // together on the angled row west of the ramp (docs/mingwang-ramp.md).
  const move=new Map([
    ['7273,-6218',6554],['7310,-6261',6595],['7362,-6296',6636],
    ['7429,-6310',6829],['7485,-6311',6870],['7540,-6311',6911]
  ]);
  function apron(t){
    if(t[0]<7273||t[0]>7540||t[1]<-6311||t[1]>-6218)return t;
    const x=move.get(t[0]+','+t[1]);
    if(!x)return t;
    const z=x<6700?-6201:-6199;
    return t.length===3?[x,z,53]:[x,z,4,t[3]<400?53:367];
  }
  const items=d.items.map(t=>{
    if(t[2]===4)return apron(t);
    if(t[2]>2||t[0]<7220||t[0]>7420||t[1]< -7150||t[1]> -7090)return t;
    const spot=edge.get(t[0]+','+t[1]);
    return spot?[...spot,t[2],t[3]]:t;
  });
  return {...d,items,bays:d.bays?.map(apron),mingwang:true};
}
export const crownHeights={103:178.3,104:177.45,105:177.45,106:177.45,924:177.93};
export const plazaLevel=32.18;
export const westPad=[[634,-660.4],[690.9,-660.4],[690.9,-632.7],[639.3,-632.7],[634,-637.6]];
export const eastPad=[[690.9,-660.4],[717.4,-660.4],[717.4,-632.7],[699.6,-632.7],[699.6,-631.3],[690.9,-631.3]];
export const arcade=[[633.9,-660.4],[633.9,-703.2],[637,-703.2],[637,-700.1],[682.4,-700.1],
  [682.4,-706.1],[691.7,-706.1],[717.5,-696.4],[717.5,-689.7],[651.3,-689.7],[651.3,-660.4]];
export const fourth=[[740.8,-637.9],[740.8,-662.9],[747.6,-680.4],[757.9,-686.3],[760.3,-686.2],
  [764.4,-685.4],[772.1,-683.9],[787.4,-660.6],[784.7,-655.9],[779.6,-645.3],[764.4,-636.4]];
export const third=[[755.6,-698.6],[757.4,-713.2],[767.3,-723.5],[778.3,-729.3],[792,-730.5],
  [804.7,-709.4],[797.3,-697.9],[793.1,-693.4],[780.2,-687.5],[773.2,-691.65]];
// Commercial wings 7-1 and 8 on the November 2024 plan. Fit the
// northeastern returns to the existing tower walls at doors and corners.
export const first=[[784.1,-840.9],[789.1,-854.9],[822.9,-842.7],[842.8,-811.1],
  [836,-806.8],[839.7,-800.5],[817.7,-788.2],[799,-794.8],[795.2,-805.5],[805.7,-832.8]];
export const second=[[786.2,-779],[796.1,-785.4],[810.6,-782.6],[824.3,-761],
  [816.9,-756.4],[822,-750],[797.9,-736.8],[782.7,-742.4],[776.8,-755.3]];
export const podiumRings=[westPad,eastPad,arcade,fourth,third,first,second];
export const shopRings=[...podiumRings,...linkRings];
export const courtRings=[courtPlan,eastCourtPlan];
// 2025 aerial. Preserve the separate garage road and the narrow green
// median of Hongfu Road. The paving pattern is based on the shop photos.
export const forecourt=[
  [[628,-641],[634,-647],[662,-642],[775,-639],[796.4,-638],[794.6,-628],
   [791.6,-621.7],[788.4,-618.45],[784,-617],[762,-617],[742,-617],[735,-617],[728,-616.7],[637,-617.9],[629,-624]],
  [[775,-639],[778,-677],[799,-719],[810,-711],[808,-690],
   [800,-671],[795,-642],[782,-628]],
  [[779,-729],[767,-739],[771,-754],[781,-777],[784.9,-787],
   [792.3,-805],[791,-813],[785,-824],[777,-839],[786,-858],[826,-846],
   [848,-811],[838,-790],[830,-761],[826,-748],[800,-728],[793,-722]]
];

function onPaving(p,x,z){
  let inside=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}
// Suppress the original random planting under the development. The bay
// row along the western apron and the real perimeter lights stay put.
export function mingwangBlocked({x,z,k},includeNorth=true){
  if(k>2)return false;
  // Surveyed palms replace the generated broadleaf trees at the bend.
  if(x>695&&x<782&&z> -606.5&&z< -595.9)return true;
  if(x>790&&x<817&&z> -609&&z< -590)return true;
  // The south apron is paved right up to the road. Only the sparse
  // planter trees appear here in the 2022 drive along the shop front.
  if(x>737&&x<797&&z> -636&&z< -615)return true;
  if(includeNorth&&x>=767&&x<=848&&z>=-858&&z<=-722&&onPaving(forecourt[2],x,z))return true;
  if(x<628||x>810||z< -734||z> -615.5)return false;
  if(onPaving(forecourt[0],x,z)||onPaving(forecourt[1],x,z))return true;
  if(z> -638)return x<737||z< -627&&x<784||x<742&&z< -620;
  return (x<722&&z> -710)||(x>=722&&x<762&&z> -709&&z< -634)||
    (x>=752&&z< -632&&z> -734&&(x<789||z< -684));
}
// The aerial shows a paved frontage and isolated crowns, with an open
// approach to the bicycle entrances. Keep the trees on the central median.
export const forecourtTrees=[
  {x:637,z:-623.4,k:0,s:.83},{x:703,z:-623.4,k:0,s:.78},
  {x:714,z:-626,k:0,s:.59},{x:778.2,z:-626.7,k:0,s:.72},
  {x:792.4,z:-668.4,k:1,s:.77},{x:793,z:-645.4,k:1,s:.76}
];
export function mingwangLook(hash){
  switch(hash){
    case '#sunken':return {x:703,z:-677,d:98,yaw:1.48,p:1.225,focus:3};
    case '#hongfuview':return {x:735,z:-707,d:301,yaw:.58,p:.28,focus:81};
  }
}
