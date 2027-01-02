import {hall as blue} from './school-blue-plan.js';
import {theatreEdge} from './academy-back-plan.js';
import {northGalleryLift} from './field-gallery-north.js';
import {middleGalleryLift} from './field-gallery-middle.js';
import {southGalleryLift} from './field-gallery-south.js';
import {westYards} from './academy-west-plan.js';
import {rampLevel,gateWalkLift} from './school-apron.js';
import {fieldGate,fieldApproachY} from './school-garage.js';
import {barYardLift,yard} from './school-bar-yard.js';
// Clifford School, east of 学院路. Distances in game metres. The source
// rings stay in the survey and are also used in the comparison viewer.
import {galleryLift} from './academy-gallery.js';
import {platformLift} from './academy-forecourt.js';
import {gateLoop} from './academy-entrance-plan.js';
import {walkAxis,gateLanding} from './academy-drive-grade.js';
import {standLift,poolWalls} from './school-pool-stand.js';
import {busWalkY,upperWestY} from './school-yard-plan.js';
const outlines=[
  [765,5,849628653],[766,5,-1159118605],[767,4,-490800602],
  [5773,4,543855610],[5774,3,2040528362],[5775,4,-750229160],
  [5776,5,1710231874],[5777,4,590688676],[5778,3,288742460],[5779,1,-1973396456]
];
const drives=[[192,66022353],[409,321280832],[408,-977464016],[581,90209482],
  [582,90520177],[583,92029445],[584,88529331]];
const hash=p=>p?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
const spine=[
// The two residential wings at the SE corner are linked on both ends.
  [345.6,32],[345.8,42],[355.7,42],[355.7,39.8],[381,39.8],[381,47.3],[355.7,47.3],
  [355.7,42.2],[345.8,42.2],[345.8,56.6],[353,56.6],[353,59.1],[382,59.1],[382,56.8],
  [391,56.8],[391,29.4],[382,29.4],[382,27.1],[367,27.1],[367,29.6],[352.7,29.6],[352.7,32]
];
// Single-ring representation. Paired vertices 20 cm apart join each
// enclosed court to the outer edge, as on the original SW dormitory.
const lower=[
  [279.2,-125.1],[279.3,-105.5],[301,-105.5],[301,-109.4],[316,-109.4],
  [316,-95.8],[301,-95.8],[301,-105.3],[279.3,-105.3],
  [279.4,-87],[294.8,-87],[294.8,-95.4],[315.6,-95.4],[315.6,-71.4],
  [312.5,-73],[309.4,-74],[305,-74.5],[300.8,-74],[297.8,-73],[294.8,-71.4],
  [294.8,-86.8],[279.4,-86.8],[279.8,-16.4],[314.3,-16.6],[314.3,-23.2],
  // The third well opens into a ground-floor passage to the south.
  // Leave the full passage clear in the walk mesh. Its upper two
  // storeys bridge the gap in school-rear-walk.js. The well includes the
  // open galleries of the blue court, drawn in school-blue-court.js.
  [327.6,-23.2],[327.6,-16.6],[360.5,-16.8],[360.5,blue.south],
  [blue.west,blue.south],[blue.west,blue.north],[blue.east,blue.north],
  [blue.east,blue.south],[364.4,blue.south],[364.4,-8.8],[393.6,-9],
  [393.5,-26.4],[386.1,-26.3],[385.9,-79],[338,-78.7],[337.7,-125.5]
];
const dm=p=>p.flat().map(q=>Math.round(q*10));
export function academyModel(d){
  if(d.academy!==undefined||!d.buildings||!d.roads||!outlines.every(([i,f,h])=>{
    const b=d.buildings[i];
    return b?.[0]===7&&b[1]===f&&hash(b[4])===h;
  })||!drives.every(([i,h])=>hash(d.roads[i]?.[5])===h)||
    !d.pools?.some(p=>p.join(',')==='346,-262,370.5,-210'))return d;
  const old=new Map(outlines.map(([i])=>[i,d.buildings[i]]));
  const buildings=d.buildings.slice();
  for(const i of [765,766,767,5773,5774,5775,5776,5777,5778])buildings[i]=buildings[i].slice();
  buildings[765][4]=dm(spine);
  const south=buildings[766][4].slice();
  // Narrow end courts between the roof banks, wider garden in the middle.
  const ends=new Map([[-5,0],[120,100],[355,365],[480,465]]);
  for(let i=0;i<south.length;i+=2)if(south[i]===2720||south[i]===2930){
    south[i]=south[i]===2720?2771:2871;
    south[i+1]=ends.get(south[i+1])??south[i+1];
  }
  south.splice(18,0,...dm([[260,23],[264,23],[264,18.4],[301,18.4],
    [301,28.7],[264,28.7],[264,23.2],[260,23.2]]));
  buildings[766][4]=south;
  buildings[766][1]=6;
  // Clifford School describes three levels in Lower Elementary and six
  // in Upper Elementary. Keep the survey counts in the guard and old map.
  buildings[767][4]=dm(lower);
  buildings[767][1]=3;
  buildings[5776][1]=6;
  // In the Administration photograph the rear roofline is just below
  // the arch when viewed from the far side of the circular lawn.
  buildings[5777][1]=3;
  // From 福荫路 in 2017 the pool wing stands about 7 m above the lane.
  buildings[5778][1]=2;
  // The street views show a set-back ground floor and a dock on 福荫路.
  const fan=buildings[5777][4];
  buildings[5777][4]=[...fan.slice(0,14),...dm(theatreEdge),...fan.slice(22)];
  buildings[5773][1]=6;
  buildings[5774][1]=6;
  buildings[5774][5]=2;
  // The 20 cm seam in the survey links the lightwell to the perimeter.
  // Route it around the back instead of splitting the main doors and
  // cutting a false pair of full-height walls through room 105.
  buildings[5774][4]=dm([[274,-327],[334.6,-327],[334.6,-350.4],
    [304.6,-350.4],[304.6,-349.4],[318.4,-349.4],[318.4,-341],[290.6,-341],
    [290.6,-349.4],[304.4,-349.4],[304.4,-350.4],[274,-350.4]]);
  buildings[5775][1]=6;
  buildings[5775][5]=2;
  const pools=d.pools.map(p=>p[0]===346&&p[1]===-262?[345.8,-261,370.8,-211]:p);
  const west=westYards(d.sport);
  // Both mouths of the drop-off loop, between the gate piers of the circles.
  const roads=d.roads.slice();
  roads[409]=[...roads[409].slice(0,5),dm(gateLoop)];
  return {...d,roads,buildings,pools,academy:{old,pools:d.pools,west}};
}

export function academyWall(id,a,b){
  const [x,z]=a,[X,Z]=b;
  switch(id){
    case 765:case 766:case 5778:return true;
    case 5773:return Math.min(z,Z)<-351;
    case 5774:return z===-327&&Z===-327||x===334.6&&X===334.6;
    case 5775:return x===X&&(x===338.5||x===396.5)||z===Z&&(z===-279.5||z===-336);
    // Keep the pool-side returns plain too. Residential sills would
    // project through the tall grilles in the four-metre recesses.
    case 5776:return Math.max(z,Z)<=-284||Math.min(x,X)>=296.6&&Math.max(x,X)<=317.6&&
      Math.min(z,Z)>=-254&&Math.max(z,Z)<=-227||Math.min(z,Z)>=-196||
      Math.min(x,X)>333||Math.max(x,X)<=280;
    case 5777:return Math.max(x,X)<=342||Math.max(x,X)>=380;
    case 767:return Math.max(z,Z)<-124||
      Math.min(x,X)>385&&Math.max(z,Z)<=-9||
      Math.min(x,X)>=337.7&&Math.max(x,X)<=386&&Math.min(z,Z)>=-125.5&&Math.max(z,Z)<=-78.7||
      Math.min(x,X)>=blue.west&&Math.max(x,X)<=blue.east&&
      Math.min(z,Z)>=blue.north||Math.min(x,X)>=294.8&&Math.max(x,X)<=316&&
      Math.max(z,Z)<-70&&Math.min(z,Z)>-96;
    default:return false;
  }
}

export const academyRect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
// The forecourt narrows between two planted islands towards the recess
// on the north side of Upper Elementary. Half-width relative to x=306.75.
export function approachWidth(z){
  return z< -309||z> -284?0:z<=-306.45?25.75:Math.min(24.25,3.68+.118*Math.max(0,-z-293)**2);
}
export {poolWalls};
// The west return has a line of palm crowns behind the pierced wall.
export const poolTrees=poolWalls.flatMap(([x,z,dx,dz,n])=>
  Array.from({length:n},(_,i)=>({x:x+(i+.5)*dx-(dz?1.36:0),
    z:z+(i+.5)*dz+(dx?1.21:0),s:(dz ? .56 : .63)+.05*(i%3),k:dz?1:0,crownPose:dz?{stretch:1.24}:undefined})));
export const academyMap={
  decks:[academyRect(341.5,-268.5,389,-200.5),academyRect(281,-327,338.5,-309),
    academyRect(251.5,-396,265,-351.5),
    academyRect(294.8,-95.4,315.6,-71.4),academyRect(353.3,-321.7,378.7,-293.3),
    academyRect(296.9,-253.7,317.3,-227.3)],
  pools:[],trees:poolTrees,beds:[],courts:[]
};

export function academyBlocked({x,z,k},west){
  if(k>2||x<251.5||x>400||z< -400||z>64)return false;
  if(x>=335.4&&x<=340.9&&z>=-289.5&&z<=-125.5)return true;
  if(x<=265&&z>=-396&&z<=-351.5)return true;
  if(x>=281&&x<=338.5&&z>=-327&&z<=-309)return true;
  if(x>=fieldGate.l-.46&&x<=fieldGate.r+.46&&z<=-388)return true;
  if(gateWalkLift(x,z)!=null)return true;
  const approach=approachWidth(z);
  if(approach&&Math.abs(x-306.75)<approach+.58)return true;
  if(x>=334.7&&x<=341.2&&z>=-390.15&&z<=-327)return true;
  // The field turn, the parking strip beside it and the last turn
  // behind Administration are all paved past the straight runs above.
  if(x>=334.5&&x<=355.5&&z>=-394.45&&z<=-390.15)return true;
  if(x>=354.5&&x<=yard.r+2&&z>=-406&&z<=-378)return true;
  if(x>=337.7&&x<=343.4&&z>=-128.8&&z<=-125.3)return true;
  if(x>=331&&x<=338.5&&z>=-326&&z<=-289.5)return true;
  if(west&&x>=255.4&&x<280&&z>=-120.5&&z<=-48.7)return true;
  return (x>345&&x<379&&z> -199.3&&z< -183.9)||
    (x>340.9&&x<390&&z> -269&&z< -200)||
    (x>263&&x<336&&z< -350)||(x>271&&x<335&&z>=-350&&z< -307)||
    (x>=278&&x<394&&z>=-126&&z< -9&&x<338)||
    (x>258&&x<307&&z> -12&&z<60)||(x>344&&x<392&&z>26&&z<60);
}

// The play courts keep a level top above the western verge. The footway next to
// Lower Elementary meets the turf before the base of the arcade.
export {upperWestY};
export const lowerWestY=33.589;
export function westWalkLift(x,z,g){
  const v=(z+125)/5;
  return .059*(1-v)+(lowerWestY-g(x,z))*v;
}
// The walk along the south edge of the athletics deck. Only the full
// graphics draw it. The ramp at the field gate keeps its own profile.
export const fieldPathLift=(x,z)=>
  z<=-398.5&&(x>=271&&x<fieldGate.l&&z>=fieldGate.z||x>fieldGate.r&&x<=398&&z>=(x>355.8?-405:fieldGate.z))?.045:0;
export function academyLift(x,z,g,base,poolWingBase,west){
  const bars=barYardLift(x,z,g);
  if(bars!=null)return bars;
  if(x>=251.5&&x<=265&&z>=-396&&z<=-351.5){
    const ramp=rampLevel(x,z,g,base);
    if(ramp!=null)return ramp-g(x,z);
  }
  if(x>=334.73&&x<=350&&z>=-394.25&&z<=-125.85){
    const h=z< -327?northGalleryLift(x,z,g):middleGalleryLift(x,z)||southGalleryLift(x,z);
    if(h)return h;
  }
  if(x>=281&&x<=338.5&&z>=-327&&z<=-309)return .045;
  if(z>=fieldGate.z&&z<=-388&&x>=fieldGate.l&&x<=fieldGate.r)return fieldApproachY(x,z,g)-g(x,z);
  if(z>=-398&&z<=-388&&x>fieldGate.r&&x<=yard.l)return .085;
  const walk=gateWalkLift(x,z);
  if(walk!=null)return walk;
  if(z>=-309&&z<=-284&&Math.abs(x-306.75)<=approachWidth(z))return .045;
  if(x>=339.53&&x<=396&&z>=-388&&z<=-341.34)return .085;
  if(x>=338.75&&x<=400.76&&z>=-341.34&&z<=(x<=396.5?-336:-336.53))return .085;
  if(z>=-390.15&&z<=-327&&x>=334.6&&x<=(z< -341.34?339.53:338.75))return .044;
  if(z>=-326&&z<=-289.5&&x>=331&&x<=338.5)return .045;
  if(x>=345.4&&x<=379&&z> -200.5&&z<=-194)return .071;
  if(x>266&&x<270&&z> -157&&z< -150){
    const h=platformLift(x,z,g);if(h)return h;
  }
  if(x>=246.8&&x<=277.91){
    if(x>=gateLanding.x&&x<=gateLanding.end&&Math.abs(z-gateLanding.z)<=gateLanding.half)return .122;
    if(Math.abs(z-walkAxis(x))<=1.74)return x<gateLanding.end?.122:.116;
  }
  if(west&&x>=254.15&&x<=278){
    if(z>=-306.45&&z< -171){
      const h=busWalkY(x,z,g,upperWestY);
      if(h!=null)return h-g(x,z);
    }
    if(x<=272.5&&z>=-286&&z<=-202)return upperWestY-g(x,z);
    if(x>=256&&z>=-120&&z<=-53)return lowerWestY-g(x,z);
    if(x>=271&&z>=-125&&z< -120)return westWalkLift(x,z,g);
  }
  if(x>=345.2&&x<=347.8&&z>=-78.77&&z<=-55)return .081;
  if(x>=338&&x<=343.2&&z>=-128.6&&z<=-78.7||
     x>343.2&&x<=349&&z>=-83&&z<=-78.7)return .057;
  if(x>=296.9&&x<=317.3&&z>=-253.7&&z<=-227.3)return .08;
  if(x>=294.8&&x<=315.6&&z>=-95.4&&z<=-71.4)return .081;
  // The plaza tiles continue under Administration all the way to the stair.
  if(x>=334.65&&x<342&&Math.abs(z+153.28)<=7.9)return .116;
  // Paved strip along the front of Lower Elementary.
  if(x>=281.65&&x<=326.35&&z>=-128.45&&z< -125&&(x<299.65||x>315.65))return .116;
  if(x>280.65&&x<334.65&&z> -186.45&&z< -128.45){
    const u=Math.abs(x-307.65),v=Math.abs(z+152.45),r=Math.hypot(u,v);
    if(v>=8){
      const step=galleryLift(x-307.65,v,z> -152.45);
      if(step!=null)return step;
    }
    // Ease over the low coping at the round lawn and the four quarters.
    const centre=Math.min(1,Math.max(0,(3.43-r)/.48));
    const bed=Math.min(1,Math.max(0,Math.min(u-3.03,v-3.03,r-7.27,20.6-r)/.48));
    return .116+.171*centre+.115*bed;
  }
  if(poolWingBase!=null&&x>=340.9&&x<=389&&z>=-268.5&&z<=-200.5){
    if(x>380.9&&x<=383&&Math.abs(z+208.03)<=1.86){
      // Follow the deck, centre of the 33 cm tread and top landing without
      // snapping the bike up the two risers at the edges of their slabs.
      const foot=poolWingBase-.13-g(x,z);
      const h=x<381.125 ? .079+(foot-.079)*(x-380.9)/.225 :
        foot+.14*Math.min(1,(x-381.125)/.33);
      return Math.max(.079,h);
    }
    if(x>=341.5)return .079+standLift(x,z);
  }
  return 0;
}

// The western path touches the centre of the drop-off drive between
// two surveyed vertices. Split that straight for the pedestrian graph.
// Keep both gate station distances and the four lawn paths unchanged.
export function joinPlazaWalk(roads){
  const drive=roads[409],path=roads[584];
  if(drive?.p[3]?.join()!=='277.9,-138'||drive.p[4]?.join()!=='278.1,-162.9'||
     path?.p.join()!=='301.8,-152.4,278,-152.3')return;
  const [x,z]=drive.p[3],[X,Z]=drive.p[4],v=path.p[1][1],f=(v-z)/(Z-z);
  const u=x+f*(X-x);
  drive.p.splice(4,0,[u,v]);
  // Accumulate in the same order as restoreMap, even for collinear legs.
  for(let i=4;i<drive.p.length;i++){
    const [a,b]=drive.p[i-1],[c,d]=drive.p[i];
    drive.L[i]=drive.L[i-1]+Math.hypot(c-a,d-b);
  }
  drive.len=drive.L.at(-1);
  path.p[1]=[u,v];
  path.len=path.L[1]=Math.hypot(u-path.p[0][0],v-path.p[0][1]);
}
