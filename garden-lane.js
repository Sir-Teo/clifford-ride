import {pourDrives,pourScooterPad,scooterPad} from './garden-concrete.js';
import {streetPan,panFov} from './garden-pan.js';
import {scooterWheel,carrier} from './garden-scooter.js';
import {trafficPole,streetFrame} from './garden-traffic.js';
import {streetCorner,signBase,grating,scooterHat} from './garden-corner.js';
import {laneTrees} from './luyi-laneway.js';
import {luyiVergeCuts,fenceAprons} from './luyi-verge.js';
// 绿怡花园, from 鸿福路 to the southern junction. See docs/garden-lane.md.
import {canopyMesh} from './canopy-ends.js';
import {gateStone,gardenPaving} from './garden-paving.js';
import {MeshStandardMaterial,DataTexture,DoubleSide,SRGBColorSpace,RepeatWrapping,
  LinearFilter,LinearMipmapLinearFilter} from './lib/three.module.min.js';
import {gardenPlateImage} from './garden-no2-finish.js';
import {gardenGate} from './garden-gate.js';
import {gardenPlants,streetPlants,streetCrowns,banyanPots,banyanRoots,porticoTree,porticoBedEnd} from './garden-plants.js';
import {gardenFrontage,gardenBorder,pierGlobe} from './garden-frontages.js';
import {gardenRowPlan,gardenQuarters} from './garden-rows.js';
import {gardenRowFrontage,gardenRowGateX} from './garden-row-frontage.js';
import {gardenBlock} from './garden-block.js';
import {gardenVilla,villaPlan} from './garden-villa.js';

// South lip of the 18th Street junction. The balcony looks obliquely
// across the gate toward the east boundary. Local u goes left, v goes out.
const bearing=8*Math.PI/180;
export const COURT={x:210,z:-515.6,dx:-Math.cos(bearing),dz:-Math.sin(bearing),width:9.4,depth:8.35};
export function courtPoint(u,v){
  const {x,z,dx,dz}=COURT;
  return [x+dx*u-dz*v,z+dz*u+dx*v];
}
// Matched to the 4:3 reference using the gate feet and the horizon.
export const gardenFov=63.21;
// The portrait photo looks over the same balcony towards the tops of
// the towers. Leave the measured 4:3 frame and all wider views intact.
export function portraitBalcony(aspect){
  const t=Math.max(0,Math.min(1,(1.18-aspect)/.6175));
  return {pitch:-.366*t,yaw:-.064*t,fov:gardenFov+14.88*t};
}
const yaw=-.5903,p=.28787,d=18.52;
export const gardenView={x:206.36-Math.sin(yaw)*Math.cos(p)*d,
  z:-508.68-Math.cos(yaw)*Math.cos(p)*d,yaw,p,d};
// The phone pans from the island to the north verandas. Keep the eye
// fixed across the two stops, including its height on the falling grade.
function laneLook(bearing,p,fov){
  return {x:218.28,z:-519.07,d:0,yaw:Math.PI/2-bearing,p,focus:1.715,fov};
}
// A plan view of the two sides of 18街 and a southward view along
// 学院路, using the athletic field and the villa roofs as landmarks.
export function gardenLook(hash){
  switch(hash){
    // From the lane, the new balcony, and just inside the paired gates.
    // Negative pitch here looks up from just above pavement height.
    case '#pan18':return {...laneLook(0,0,panFov),...streetPan(0)};
    case '#street18':return laneLook(-.192,.017,66.4);
    case '#canopies':return laneLook(.869,-.092,59);
    // Oblique view from the east, triangulated from the two globe lamps
    // and the narrow return pier in the 16:9 photograph.
    case '#no2':return {x:210.14,z:-515.35,d:6.51,
      yaw:2.039,p:-.216,focus:2.729,fov:54.95};
    case '#terrace':return {x:209.154,z:-515.6,d:8.5665,
      yaw:-.294,p:.252,focus:3.12644,fov:52.6};
    case '#portico':return {x:210.779,z:-507.135,d:5.84,
      yaw:3.03955,p:-.31321,focus:3.5871,fov:92.27};
    // South-facing loggias on 十一街 and the covers along the service court.
    case '#fuhua':return {x:488,z:-215,d:29,minD:15,yaw:-.79,p:.35,focus:7.2,fov:43};
    // South-facing pediments on 十二街 and the paired terraces on 十街.
    case '#cuiyi':return {x:72.5,z:-321.8,d:19.5,minD:14,yaw:.67,p:.28,focus:13.6,fov:53};
    case '#lvyi':return {x:52.2,z:-226.3,d:48,minD:22,yaw:.75,p:.66,focus:10.7,fov:42};
    case '#qianse':return {x:119.2,z:-258.6,d:33,yaw:-.44,p:1.24,focus:0};
    case '#luyiroofs':return {x:180,z:-523.6,d:54,yaw:.006,p:1.33,focus:6};
    // Fitted to the canopy, scoreboard and first three rows in the
    // south-facing photo. The track runs to the left of the road.
    case '#schoolside':return {x:193,z:-310,d:301,yaw:Math.PI-.069,p:.006,focus:31.5,fov:46};
    case '#schoolfield':return {x:309.76,z:-494.21,d:150,p:.0206,yaw:-2.40889,focus:31.94,fov:47.27};
  }
}
export const gardenFenceX=z=>228.26+.0036*(z+524);
// The camera pan resolves which kerb the two westbound SUVs are on.
// Keep the roof survey independent of the carriageway and the garden walls.
const laneShift=3.3;
const northKerb=x=>-523.7+laneShift-.30*(x-138.1)/83.12-2.75;
function westbound(x,parkModel,c,turn,offset=.992){
  return {x,z:northKerb(x)+offset,k:4,parkModel,c,s:-Math.PI/2+turn};
}
export const streetCars=[
  {...westbound(205.84,1,[.96,.96,.94],.013,1.029),vehicle:'glc350',
    axles:{front:1.4365,rear:-1.4365,half:.814}},
  {...westbound(214.237,6,[.014,.06,.046],.005,1.178),vehicle:'green4x4',
    halfLength:2.86,axles:{front:1.742,rear:-1.418,half:.873}},
  westbound(200.23,0,[.28,.29,.31],.004,.885),
  westbound(193.94,2,[.032,.036,.041],.023,1.026),
  westbound(188.39,4,[.16,.155,.152],-.019),
  westbound(182.63,1,[.31,.015,.014],.005,.884),
  westbound(171.66,0,[.39,.44,.48],.008),
  // The rear of the saloon at the beginning of the pan faces the turn.
  {x:217.18,z:-514.19,k:4,parkModel:0,c:[.88,.89,.87],s:.012,
    vehicle:'saloon',axles:{half:.79,front:1.415,rear:-1.415}}
];
export const fenceCars=[
  {x:225.98,z:-519.9,k:4,parkModel:3,s:17*Math.PI/180,c:[.99,.49,.026]},
  {x:225.10,z:-535.98,k:4,parkModel:6,vehicle:'qx80',halfLength:2.86,
    axles:{front:1.585,rear:-1.49,half:.868},s:Math.PI-.035,c:[.008,.009,.012]},
];
export const gardenSpaces=[...streetCars,...fenceCars];
export const gardenScooters=[
  {x:210.92,z:-522.43,k:5,s:-.09,c:[.024,.031,.04]},
  {x:217.255,z:-524.04,k:5,s:-1.955,c:[.025,.029,.036]},
  {x:187.63,z:-517.76,k:5,s:1.17,c:[.72,.75,.69]},
  {x:210.03,z:-522.65,k:5,s:2.81,c:[.086,.077,.082]}
];
export const gardenAprons=[
  [206.8,218.53,-517.93,-516.65],
  ...fenceAprons,
  [215.43,218.53,-516.65,-510.94]
];
// The export's parking list omits these raised slabs. Keep freestanding
// street props and their bases clear of the cars and gate approach.
export function gardenDriveway(x,z){
  const [west,east,north,south]=scooterPad;
  if(x>=west&&x<=east&&z>=north&&z<=south)return true;
  return x>205&&x<230&&z> -541&&z< -509&&(x<218.5&&z> -524&&z< -516||
    gardenAprons.some(([a,b,c,d])=>x>=a-1.2&&x<=b+1.2&&z>=c-1.2&&z<=d+1.2));
}
export const gardenCuts=[[214.6,-517.95],[208.8,-517.95],[218,-516.23],[218,-513],
  [215.3,-523.48],
  [223.65,-518],[223.65,-522.7],[223.65,-535.6]].map(([x,z])=>[10*x,10*z]).concat(luyiVergeCuts);
// Adjust the same nodes for the cross streets, both service lanes and the
// planner. Match the original coordinates so a new export cannot drift twice.
const fittedNodes=new Map([
  ['137.9,-575',[137.9,-581.3]],['220.4,-575.3',[220.4,-581.6]],
  ['138.1,-515.2',[138.1,-520.4]],['220.6,-515.5',[221.22,-520.7]],
  ['138.3,-455.3',[138.3,-460.1]],['220.9,-455.6',[227.53,-460.4]],
  // The lane behind the wire of 学院路. The map puts it 5 to 7 m too far
  // west: the 2017 circles show its paving directly behind the wire, and
  // the no-entry disc on its far verge triangulates to x 224.2.
  ['222.7,43.6',[226.4,43.6]],['222.6,15.5',[226.47,15.5]],['222.5,-12.5',[226.53,-12.5]],
  ['222.4,-40.6',[226.6,-40.6]],['222.3,-68.6',[226.66,-68.6]],['222.2,-96.7',[226.73,-96.7]],
  ['222.1,-124.7',[226.79,-124.7]],['221.9,-169.9',[226.88,-169.9]],['221.7,-215.1',[226.98,-215.1]],
  ['221.6,-260.2',[227.09,-260.2]],['221.4,-305.4',[227.2,-305.4]],['221.2,-350.6',[227.3,-350.6]],
  ['221.1,-395.8',[227.4,-395.8]]
]);
export function gardenRoad(points){
  const line=points.map(q=>fittedNodes.get(q.join(','))?.slice()??q);
  // North of the gate the lane keeps its surveyed bays beside the fence.
  const i=line.findIndex((q,k)=>q[0]===227.53&&q[1]===-460.4&&line[k+1]?.[1]===-520.7);
  if(i>=0)line.splice(i+1,0,[227.6,-499],[221.6,-513]);
  return line;
}
// The source has 49 generic terrace lots here. Keep the raw records for
// review but replace this group as a whole, including its old gate positions.
export function replacedGardenBuilding(b){
  if(b[0]!==0||b[3])return false;
  const p=b[4];
  return p[0]>=1420&&p[0]<=2160&&p[1]>=-3920&&p[1]<=-1280;
}
export const replacedGardenYard=(a,z)=>a>=1420&&a<=2160&&z>=-3920&&z<=-1280;
export const villas=[],gardenTrees=[];
const streets=[-581.45,-523.85,-460.25,-395.64,-350.45,-305.3,-260.18,-215.05,
  -169.8,-124.58,-96.58,-68.7,-40.52,-12.38,15.63,43.6,71.77];
// Broad crown cover at the six gates in each detached row, west to east.
// 1 = breaks in the line, 3 = overlapping shade. Estimated from two
// editions of the overhead imagery. Keep the individual 18街 trees below.
const frontShade=[
  '232233',null,null,'332231','322122','223133','212121','332132','332232',
  '322333','222332','122221','112221','121121','221221','222132','122232','323222'
];
function frontTree(x,z,i,j){
  const cover=Number(frontShade[j]?.[i]);
  if(!cover)return {x,z,k:0,s:.8+.065*((i+j)%5)};
  const a=Math.sin(j*2.138+i*13.34);
  return {x,z,k:0,s:.66+.238*cover+.096*a,growth:1.08+.068*cover,crown:a>.11?0:1};
}

function row(j,z,front,street,wide=false){
  // Six detached roofs down to 九街, then seven rows of four broader roofs.
  const shift=(z+575)*.0036;
  const xs=wide?[150.25,169.3,188.35,207.4]:[148.25,160.48,172.71,184.94,197.17,209.4];
  for(let i=0;i<xs.length;i++){
    const feature=j===2&&i===5;
    const X=feature?209.16:xs[i]+shift;
    const Z=feature?-501.06:z;
    const width=wide?16.6:9.6,depth=13;
    const w=width/2,d=depth/2;
    const edge=street-front*4.15+((j===1||j===2)?laneShift:0);
    const style=!feature&&(j===1||j===2)?(j-1)*6+i:undefined;
    const plan=style===undefined?null:villaPlan(style);
    const rowPlan=feature||plan?null:gardenRowPlan(j,i,front);
    const design=plan??rowPlan;
    const F=d-2.2,K=design?.jamb??.66;
    const p=wide?[[X-w,Z-d],[X-w,Z+d],[X+w,Z+d],[X+w,Z-d]]:
      [[-w,-d],[-w,F],[K,F],[K,d],[w,d],[w,-d]]
        .map(([u,v])=>[X+front*(design?.mirror??1)*u,Z+front*v]);
    const v={x:X,z:Z,width,depth,seed:9100+j*6+i,feature,front,p,edge,row:j,style,plan,rowPlan};
    // The ends over 学院路 carry their own openings, see villa-gables.js.
    if(j>2&&i===xs.length-1)v.road=true;
    villas.push(v);
    if(wide){
      v.quarters=gardenQuarters(v,streets[j-9]+4.15);
      continue;
    }
    if(!feature&&!(j===1&&i===5)){
      const offset=width/2-1.2;
      gardenTrees.push(frontTree(X+offset*(i%2?-1:1),edge-front*1.35,i,j));
    }
  }
}
for(let i=0;i<9;i++){
  const a=streets[i],b=streets[i+1],mid=(a+b)/2,d=i===0?10.5:i<3?11.25:8.82;
  row(i*2,mid-d,-1,a);
  row(i*2+1,mid+d,1,b);
}
for(let i=9;i<16;i++){
  const a=streets[i],b=streets[i+1];
  row(18+i-9,(a+b)/2,1,b,true);
}
export const rowGardens=villas.flatMap(v=>v.quarters??(v.rowPlan?[v]:[]));
for(const {x,z,edge,front,seed,partition,row} of rowGardens){
  const side=partition??(seed%2?1:-1);
  if(partition){
    // A low crown beside the red veranda leaves its top rail in view.
    const short=row===20&&front===1&&x>175&&x<176;
    gardenTrees.push({x:x+side*2.83,z:edge-front*(short?.76:1.42),k:0,s:short?.42:.74+.05*(seed%6)});
  }
  // Keep the approaches and the fronts of short gardens free of foliage.
  for(const s of [-1,1]){
    const t=Math.sin(seed*4+s),off=partition?2.48:3;
    gardenTrees.push({x:x+s*(off+.2*t),z:edge-front*(1.43+.25*t),k:2,
      s:1.16+.18*t,c:[1.17+.2*t,1.23+.2*t,.85]});
    if(Math.abs(z-edge)>12)gardenTrees.push({x:x+s*3.78,z:edge-front*(4.12+.8*t),k:2,s:1.32+t*.23});
  }
}
// Between the villas and the track, the two rows of crowns overlap in
// the balcony photo. Retain the mapped positions on the public pavement
// and the break to the south at the garage. Heights are estimated.
const pavementTrees=new Map([[-562.5,1.14],[-555.4,1.27],[-547.3,1.35],[-541.6,1.42],[-535.2,1.52]]);
export function gardenCanopy(items){
  for(const t of items){
    if(t.k!==0)continue;
    // In the field photograph the overlapping crowns screen most of
    // the three-storey C区 end walls but the roofline is still visible.
    // Spread the canopies sideways over the 5–8 m trunk intervals while
    // keeping a margin to the first roofs at x = 421.5 (see cqu-site).
    if(t.x>406.5&&t.x<407.8&&t.z> -578&&t.z< -388){
      const offset=Math.sin(t.z*1.154);
      t.s=1.89+.158*offset;
      t.growth=.86+.068*Math.cos(t.z*2.53);
      t.crown=offset>-.38?0:1;
      continue;
    }
    // The southward aerial shows the trees forming a nearly continuous
    // windbreak. Keep the original trunk spacing and the road openings.
    if(t.x>=231&&t.x<=232.2&&t.z> -511&&t.z< -322){
      // A gap in the canopy southeast of 十八街 projects a strip of
      // sunlight across the two rear tyres. Keep both mapped trunks.
      t.s=t.z< -501?1.01:1.66+.18*Math.sin(t.z*1.75);
      t.growth=1.03+.055*Math.cos(t.z*.94);
      continue;
    }
    if(t.x!==232.3||!pavementTrees.has(t.z))continue;
    t.s=pavementTrees.get(t.z);
    t.crown=1;
  }
}
// Tree belts break at the junction and at the two different garage openings.
// The projecting crown immediately north of the opening rises above
// the garage fascia. The five trees beyond the parked cars overlap
// at balcony height, hiding the tower bases behind the landing rail.
for(const z of [-576,-569,-561,-552,-543,-530.8])
  gardenTrees.push({x:z===-543?227.05:226.34,z,k:0,
    s:z===-530.8?1.22:1.96+.11*Math.sin(z),growth:z===-530.8?1.23:.87,
    crown:z===-530.8?1:z>=-561?0:undefined});
// The afternoon shadow reaches both inspection covers, leaving a
// strip of sun under the spare tyre. A lower tree fills the gap by
// the saloon. Both trunks stand between the service lane and fence.
gardenTrees.push({x:225.35,z:-502.25,k:0,s:1.12,crown:0,
  crownPose:{azimuth:.022675,stretch:1.49443}},
  {x:226.34,z:-511.45,k:0,s:.69});
for(const z of [-494,-485,-476,-467,-459])
  gardenTrees.push({x:z===-459?226.34:226.95,z,k:0,s:1.27});
// Glimpses of foliage through the fence above the north parking strip.
// Tuck the low hedge behind the bars, stopping short of the gatehouse.
for(let j=0;j<43;j++){
  const z=-569.4+j*.92;
  gardenTrees.push({x:gardenFenceX(z)+.75,z,k:2,s:.9+.12*Math.cos(3.61*j),
    stretch:1.86+.39*Math.sin(.86*j),azimuth:j*2.4,c:[.74,1,.68]});
}
gardenTrees.push({x:205.66,z:-525.88,k:0,s:.92,stretch:.91,crown:0,c:[1.42,1.55,.67],azimuth:2.4},
  {x:216.42,z:-510.14,k:0,s:.61});
// A low, irregular understorey runs inside each of the eleven frontages.
// Shrubs share the existing near-field instance layer and have no colliders.
for(const {x,row,feature,front,edge,seed} of villas){
  if(feature||row<1||row>2)continue;
  for(const side of [-1,1])for(const [off,d] of [[2.95,1.3],[4.33,1.62],[5.04,2.3],[4.51,3.45]]){
    const t=Math.sin(seed*4+off*3+side);
    gardenTrees.push({x:x+side*(off+.12*t),z:edge-front*(d+.19*t),k:2,
      s:1.15+t*.21,c:[1.21+.28*t,1.31+.2*t,.84]});
  }
}
// Broad groups of evergreen leaves between the tall stems and over the wall.
// Local distances keep the centre of the gate and the basin unobstructed.
for(const side of [-1,1])for(let i=0;i<7;i++){
  // Allow for the full width of the angled leaf cards at the front wall.
  const depth=i===0?-1.22:-.63-i*1.01;
  for(let j=0;j<2;j++){
    const [x,z]=courtPoint(side*(j===0?3.27:4.12),depth-(i===0?.56:.21)*j);
    const phase=Math.sin(1.9*i+j+side);
    const h=1.19+phase*.14+(j?.6:0);
    if(side<0&&((i===0&&!j)||depth<.6-porticoBedEnd))continue;
    gardenTrees.push({x,z,k:2,s:h,c:side===1?[1.19,1.21,.68]:[.93,1,.92]});
    if(j&&i<4)gardenTrees.push({x,z,k:2,s:1.32+.15*phase,lift:1.06+.38*phase,
      c:side===1?[1.36,1.53,.81]:[1.28,1.16,1.04]});
  }
}
// The clipped hedge turns out around the service cabinet. The short
// shoots in front of its door stay below the tap and the number plate.
for(const side of [-1,1])for(let i=0;i<7;i++){
  const [x,z]=courtPoint(side*(1.94+i*.448),.67+.083*Math.sin(4*i));
  gardenTrees.push({x,z,k:2,s:.706+.062*Math.cos(2.6*i),lift:.098,
    azimuth:i*2.4,c:i%3?[1.58,1.55,.84]:[1.26,1.4,.69]});
}
// The west evergreen extends towards the front step. Its fringe hides
// part of the right balcony from the gate, leaving the entrance clear.
const porticoCrown=[
  [2.81,-6.31,.54,1.37],[2.43,-6.68,1.58,1.41],[1.82,-6.87,2.17,1.14],
  [.93,-7.07,2.72,.91],[.064,-7.39,3.15,1.21],[.045,-7.62,4.04,1.17],
  [.17,-7.65,4.99,1.27],[.41,-7.44,3.58,.85],[2.75,-6.12,2.27,1.56],
  [.41,-7.29,2.25,1.32],[.41,-6.95,2.08,1.11],[.034,-7.26,3.47,1.25],
  [.32,-7.62,4.42,1.16],[.32,-7.61,3.89,.88],[.35,-7.67,4.87,1.26],
  [.68,-7.46,2.76,1.22],[.62,-7.56,3.16,1.02]
];
for(const [i,[u,v,h,s]] of porticoCrown.entries()){
  const [x,z]=courtPoint(u,v);
  gardenTrees.push({x,z,k:2,lift:h,s,azimuth:i*2.4,c:[.388,.548,.293]});
}
// Back the glossy tips of the tall evergreen with an inner crown.
for(const [u,v,lift,s] of [[3.6,-2.69,2.26,1.7],[3.27,-2.98,3.59,1.54],
  [3.13,-2.11,4.44,1.29],[3.65,-2.78,4.74,1.23],[3.07,-1.39,2.94,1.51]]){
  const [x,z]=courtPoint(u,v);
  const upper=lift>3.5;
  gardenTrees.push({x,z,k:2,lift,s:upper?s*.33:s,c:upper?[.51,.67,.37]:[1.29,1.43,.87]});
}
// Interior foliage behind the bronze shoots. Keep a ragged edge above
// the lower clipped hedge and below the neighbour's eaves.
for(const [i,[u,v,h,s]] of [
  [3.28,-3.7,4.26,1.18],[3.42,-3.84,4.89,1.08],[3.19,-3.07,4.56,1.26],
  [3.46,-3.63,3.71,1.31],[3.31,-2.19,3.31,1.28],[3.17,-2.45,4.09,1.2]
].entries()){
  const [x,z]=courtPoint(u,v);
  gardenTrees.push({x,z,k:2,lift:h-.94,s:s*.52,azimuth:i*2.4,c:[.63,.78,.41]});
}
// Small, overlapping clusters on the potted standards and the hedge
// behind them. Retain the uneven top and expose the terracotta bases.
// Use their own azimuths to leave the random sequence on other streets intact.
// The olive standards have open crowns. Keep the darker leaves in
// their centres and let the outer silhouette come from the actual twigs.
function potCore(u,height,size){
  if(u>=0)return size;
  const exposure=Math.max(0,Math.min(1,(height-1.58)/.98));
  return size*(1-exposure*(u> -3?.44:.33));
}
const hedge=[
  [-3.2,-1.32,1.51,.93],[-3.39,-1.16,1.93,1.01],[-3.29,-1.56,2.27,.87],
  [-3.75,-1.38,1.79,1.09],[-4.04,-1.4,2.13,.99],[-3.76,-1.22,2.46,.87],
  [-3.76,-1.58,2.67,.66],[-4.01,-1.97,2.61,.87],[-3.35,-2.14,2.39,.95],
  [-3.06,-2.31,1.79,1.12],[-3.72,-2.47,2.24,1.02],[-3.43,-2.58,2.79,.86],
  [-3.14,-2.95,2.38,1.06],[-3.68,-3.07,2.83,.93],[-4.07,-3.11,2.52,.83],
  [-3.51,-3.43,2.15,1.26],[-3.17,-3.71,1.76,1.19],[-3.57,-4.33,2.51,1.1],
  [3.36,-3.45,1.13,1.15],[3.12,-4.22,1.32,1.15],[3.39,-4.6,1.56,1.08],
  [3.28,-4.73,1.23,1.45],[3.24,-5.27,1.71,1.29],[3.47,-5.59,2,1.15]
];
for(const [i,[u,v,lift,s]] of hedge.entries()){
  const [x,z]=courtPoint(u,v),light=.95+.18*Math.sin(i*1.5);
  const c=u<0?[1.32*light,1.13*light,.99]:[1.43*light,1.38*light,.82];
  gardenTrees.push({x,z,k:2,lift,s:potCore(u,lift,s),c,azimuth:i*2.4});
}
// The olive standards fan over the gate on the right from upstairs.
// Stagger the small sprays underneath the outer twigs, leaving the globe
// below them and gaps between their silver tips at the top.
for(const [i,[u,v,lift,s]] of [
  [-3.51,-1.71,2.78,1.14],[-3.01,-1.24,2.64,1.23],[-3.57,-.94,2.61,1.12],
  [-2.66,-.68,2.58,.95],[-2.39,-.61,2.87,.87],[-2.26,-.54,2.67,.85],
  [-2.1,-.45,2.8,.86],[-1.9,-.32,2.78,.86],[-1.64,-.23,2.64,.67],
  [-1.65,-.15,2.83,.51],[-1.42,-.22,2.76,.5],[-1.98,-.41,3.09,.65],
  [-2.72,-.71,3.05,.8],[-2.97,-1.53,3.06,.79],[-3.45,-1.81,3.21,.74],
  [-3.28,-2.24,3.02,.81],[-3.53,-2.9,3.18,.76],[-3.79,-2.47,2.82,1.07],
  [-3.71,-3.38,3.21,.83],[-3.19,-3.24,3.08,.93],[-3.44,-3.82,3.34,.79],
  [-2.3,-.86,3.36,.76],[-2.63,-.68,3.46,.84],[-2.99,-.94,3.35,.96],
  [-3.24,-1.07,3.67,.79],[-3.37,-1.63,3.43,.87],[-3.24,-2.39,3.65,.76],
  [-3.63,-2.13,3.67,.87],[-3.56,-.93,3.58,.62],[-2.85,-1.19,3.66,.83],
  [-1.42,-.34,2.51,.59],[-1.32,-.18,2.59,.48],[-1.62,-.39,2.28,.61],
  [-1.95,-.49,2.39,.65],[-2.23,-.74,2.37,.68],[-2.46,-.91,2.28,.87],
  [-2.12,-.71,3.23,.58],[-1.8,-.57,3.05,.68],[-1.71,-.45,3.22,.49]
].entries()){
  const [x,z]=courtPoint(u,v),light=.93+.21*Math.cos(i*1.97);
  gardenTrees.push({x,z,k:2,lift,s,azimuth:i*2.37,c:[1.16*light,1.04*light,1.66*light]});
}
// Dark undergrowth fills the corner between the other lamp and the tree.
for(const [i,[u,v,lift,s]] of [
  [2.67,-1.25,1.37,1.03],[3.27,-1.16,1.45,1.29],[3.87,-1.26,1.32,1.39],
  [4.26,-1.34,1.34,1.24],[4.14,-.66,1.64,.92],[3.74,-.61,1.42,.81],
  [3.6,-1.01,1.88,1.24],[4.01,-1.45,1.96,.96],[4.05,-1.84,1.73,1.1],
  [3.51,-1.79,1.97,1.21],[3.16,-1.46,1.82,1.12],[3.04,-2.07,1.77,1.15],
  [4.39,-.59,2.13,1.06],[4.19,-.74,2.42,1.06],[4.23,-1.13,2.53,.92],
  [4.47,-.49,1.64,.87],[4.31,-.24,1.51,.68],[4.39,-.91,1.95,1.08]
].entries()){
  const [x,z]=courtPoint(u,v),light=.69+.13*Math.cos(i*1.36);
  gardenTrees.push({x,z,k:2,lift,s,azimuth:1.13+i*2.4,c:[.67*light,.8*light,.59*light]});
}
// Plant the returns at both ends of the low wall, leaving the
// service lane and the rear of the car clear.
for(const [x,z,s] of [[204.1,-516.02,1.14],[205.29,-516.36,.78],[204.66,-516.34,1.27],
    [205.62,-517.08,.77],[205.30,-516.77,.79],[204.56,-516.94,.8],
    [214.21,-513.81,.79],[215.04,-513.02,.86],[215.19,-511.76,1.01],
    [214.69,-525.82,1.02],[215.74,-526.45,1.07],[216.62,-525.89,.83]])
  gardenTrees.push({x,z,k:2,s,c:[1.16,1.19,.85]});
// The 2021 oblique view shows an almost continuous line of crowns on
// the south side of 十八街. Reserve the space through each gateway and
// the sightline between the last garden, the street sign and the fence.
for(const t of gardenTrees){
  if(t.k!==0||t.x>205||t.x<143||Math.abs(t.z+524-laneShift)>7)continue;
  t.s*=1.19+.11*Math.cos(t.x);
  // The trimmed street trees stand in pairs. One carries a higher fork,
  // its neighbour spreads low over the garden rather than over the lane.
  const north=t.z< -524+laneShift,west=t.x<155||(t.x>170&&t.x<179);
  t.crown=north===west?0:1;
  t.growth=(west?.90:1.11)+.058*Math.cos(t.x);
  if(north&&west)t.s*=1.06;
}
for(const [x,surveyZ,s,crown] of [
  [151.82,-515.58,1.19,0],[156.36,-530.84,.91,1],[164.49,-516.74,1.41,0],
  [168.42,-529.89,.88,0],[176.51,-517.36,1.21,1],[181.38,-530.79,1.07,1],
  [189.03,-516.14,1.27,0],[193.48,-531.71,1.24,1],[201.18,-516.6,.96,1],
  [215.99,-539.3,1.6,1]
]){
  const z=x<205?surveyZ+laneShift:surveyZ;
  if(!gardenTrees.some(t=>t.k===0&&Math.hypot(t.x-x,t.z-z)<3.4))
    gardenTrees.push({x,z,s,crown,k:0,azimuth:x*.45});
}
// Interrupted rear garden belts between the first three pairs of rows.
// The roofs constrain trunk positions much more tightly than crown spread.
for(const [j,z] of [-552.65,-492.05,-427.945].entries()){
  for(let i=0;i<11;i++){
    const a=(i+11*j)*2.132;
    if(Math.sin(a)>.91)continue;
    const x=147.8+i*6.21+1.18*Math.cos(1.4*a);
    const Z=z+1.17*Math.sin(a);
    gardenTrees.push({x,z:Z,k:0,s:1.25+.21*Math.cos(a),growth:1.17+.12*Math.sin(a),azimuth:a,crown:i%2});
    for(const off of [-1.8,1.24])gardenTrees.push({x:x+off,z:Z-.49*Math.cos(a+off),
      k:2,s:1.67+.44*Math.sin(a+off),azimuth:a+off,c:[1,1.17,.85]});
  }
}
// Secondary growth behind the front wall. Vary the height and depth of
// the clipped beds, with occasional small gold-green leaves above them.
for(const {feature,seed,x,edge,row,front} of villas){
  if(feature||row!==1&&row!==2)continue;
  for(const sign of [-1,1])for(let j=0;j<5;j++){
    const a=seed*1.648+j*7.76+sign;
    const X=x+sign*(2.78+.52*j+.13*Math.cos(a)),Z=edge-front*(.97+.43*Math.sin(a)*Math.sin(a));
    if(row===2&&X>202.02||X<144||X>213.5)continue;
    const s=.88+.46*Math.cos(a*.26)**2;
    gardenTrees.push({x:X,z:Z,k:2,s,lift:.47+.52*Math.sin(a*.15)**2,
      c:j%3?[1.11,1.16,.8]:[1.62,1.44,.79],azimuth:a});
  }
}
// The olive-coloured fan rising from the pots in the photograph partially
// masks the van, with a lower, more yellow flush to the left of the sink.
for(const [j,[u,v,h,s]] of [
  [-2.75,-.84,2.01,1.03],[-2.84,-1.03,2.43,1.13],[-2.93,-1.33,2.62,.96],
  [-2.56,-1.18,2.42,.83],[-2.72,-1.51,2.85,.69],[-3.38,-1.67,2.38,1.01],
  [-3.56,-1.98,2.65,.85],[-3.14,-1.93,2.77,1.07],[-3.79,-2.48,2.92,.87],
  [-3.19,-2.92,2.97,.76],[-3.01,-3.32,2.67,1.23],[-3.85,-3.9,2.79,1.39],
  [2.83,-1.45,2.03,1.12],[2.96,-1.56,2.79,1.27],[3.31,-1.81,3.05,.87],
  [2.82,-1.27,3.34,.89],[3.14,-1.81,3.79,.74],[2.99,-4.21,1.22,1.1]
].entries()){
  const [x,z]=courtPoint(u,v);
  gardenTrees.push({x,z,k:2,lift:h,s:potCore(u,h,s),azimuth:j*2.397,c:u<0?
    (j%3?[1.37,1.25,1.23]:[1.63,1.41,1.31]):[1.23,1.31,.72]});
}
// Sunlit twigs at the neighbour’s meter, with a gap under the crown.
// The potted trees on the right of the gate overlap the car in elevation
// only. Their branches stay above the lintel and clear of the path.
for(const [i,[x,z,h,s]] of [
  [213.12,-528.97,2.21,1.66],[213.58,-529.29,2.83,1.58],
  [214.24,-528.84,2.45,1.69],[214.91,-529.23,2.64,1.31],
  [215.34,-528.68,2.36,1.35],[214.12,-528.84,3.15,1.44],
  [213.64,-528.53,3.08,1.41],[213.98,-529.61,1.31,1.51],
  [212.5,-529.16,2.63,1.41],[215.55,-529.12,1.71,1.68]
].entries())gardenTrees.push({x,z:z+laneShift,k:2,lift:h*.59,s:s*.52,azimuth:i*1.29,c:i%3?[1.85,1.72,.93]:[2.5,2.11,1.09]});
for(const [i,[u,v,h,s]] of [
  [-2.49,-.68,2.49,.76],[-2.81,-.57,2.53,.83],
  [-3.56,-1.62,3.06,.72],[-3.61,-1.66,2.84,.95],[-3.14,-1.27,2.59,.77],
  [-3.07,-2.57,2.8,.78],[-2.79,-1.72,2.03,.72],[-2.72,-2.2,1.63,.92]
].entries()){
  const [x,z]=courtPoint(u,v);
  gardenTrees.push({x,z,k:2,lift:h,s:potCore(u,h,s),azimuth:i*1.71,c:i%2?[1.45,1.19,1.31]:[1.86,1.47,1.42]});
}
// Sparse inner foliage between the rising shoots of the two standards.
// The gap between them leaves the crown of the yellow van visible.
for(const [i,[u,v,h,s]] of [
  [-3.26,-1,2.89,.69],[-3.62,-1.1,3.13,.73],[-3.94,-.96,2.98,.67],
  [-3.78,-2.04,3.03,.84],[-3.48,-2.48,3.08,.82],[-4.1,-2.11,3.34,.78],
  [-3.96,-2.57,2.86,1.04],[-3.25,-2.27,2.88,.96]
].entries()){
  const [x,z]=courtPoint(u,v);
  gardenTrees.push({x,z,k:2,lift:h,s:potCore(u,h,s),azimuth:1.6+i*2.4,
    c:i%2?[1.29,1.19,1.11]:[1.07,1.05,.98]});
}
// A lower rounded canopy nearly hides the west lamp from the second
// floor. The fan along the east bed is sparse above the small pots.
// Break up the outline with overlapping, independently rotated sprays.
for(const [u,v,h,w,depth,rise,count] of [
  [3.26,-3.18,2.61,1.4,1.4,.68,31],[2.42,-2.52,2.91,.86,1.17,.75,22],
  [3.12,-4.04,2.32,.93,.66,.64,14],[-2.83,-1.41,2.42,.86,.93,.6,16],
  // Keep the lowest leaf cards behind the frosted gate lamp.
  [-1.94,-1.22,2.01,.42,.37,.34,8],
  [-4.06,-4.71,2.86,.59,1.52,1.24,16]
]){
  for(let i=0;i<count;i++){
    const a=i*2.4+u,t=2*(i+.5)/count-1,r=Math.sqrt(1-t*t);
    const [x,z]=courtPoint(u+w*Math.cos(a)*r,v+depth*Math.sin(a)*r);
    const s=.72+.16*Math.cos(i*3.64+v);
    const light=.74+.16*t+.096*Math.sin(a*1.73);
    gardenTrees.push({x,z,k:2,s,lift:h+rise*t-.36*s,azimuth:a,
      c:u>0?[light*.72,light*.91,light*.8]:[light*.98,light*.99,light*1.08]});
  }
}
// The potted standards dip in the centre. The street view exposes the
// aqua window through this saddle, but the raised outer tips still cover
// the east globe when looking down through the balcony railing.
for(const t of gardenTrees){
  if(t.k!==2||!t.lift)continue;
  const a=t.x-COURT.x,b=t.z-COURT.z;
  const u=a*COURT.dx+b*COURT.dz,v=b*COURT.dx-a*COURT.dz;
  if(u> -1.8||u< -4.38||v< -4.9||v>0)continue;
  const side=Math.min(1,(-u-1.8)/.65,Math.max(0,(v+3.65)/1.36));
  const height=Math.max(0,t.lift+.85*t.s-2.76);
  t.lift-=side*height*.84;
  t.s*=1-side*Math.min(.38,height*.29);
}
gardenTrees.push(...laneTrees);
// Broadleaf trees shade the front walls and meet above the lane.
const banyans=[[202.36,-516.02,1.37,1],[195.3,-515.41,1.53,0]];
for(const [i,[x,z,s,crown]] of [
  ...banyans,[191.93,-515.81,1.3,1],
  [185.65,-515.59,1.27,0],[175.22,-515.21,1.5,1],[166.94,-514.28,1.37,0],
  [203.37,-525.40,1.45,0],[194.06,-525.39,1.25,1],[191.84,-526.02,1.24,0],
  [178.96,-526.83,1.38,1],[173.71,-525.92,1.48,0],[164.37,-525.44,1.33,1]
].entries()){
  const north=z< -520;
  gardenTrees.push({x,z,k:0,s,crown,growth:north?.70+.143*Math.sin(i*2.113):.77+.085*Math.sin(i*2.28),
    stretch:.965,azimuth:2.4*i,c:north?[.69,.79,.66]:[.77,.85,.76]});
  // Dark secondary crowns screen the light forks between the clipped
  // wall hedge and the first mature branches. Keep the entrances open.
  if(!north)continue;
  for(let j=0;j<7;j++){
    const t=2.39*j+1.02*i,r=.79+.34*Math.cos(j*1.18-i);
    gardenTrees.push({x:x+r*Math.cos(t),z:z-.21+.79*r*Math.sin(t),k:2,
      s:1.4+.45*Math.sin(j*1.5+i),lift:2.18+.64*Math.sin(i+j*.43)+j*.29,
      azimuth:t,c:j%2?[.52,.59,.45]:[.69,.78,.53]});
  }
}
const approach=(x,z)=>x>201.8&&x<228.5&&z> -539.2&&z< -505;
export const gardenTurf=(x,z)=>approach(x,z)||x>141&&x<221&&z> -582&&z<72&&(
  villas.some(v=>Math.abs(x-v.x)<v.width/2+.3&&Math.abs(z-v.z)<7)||
  rowGardens.some(v=>Math.abs(x-v.x)<v.width/2+.3&&(z-v.z)*v.front>0&&(z-v.edge)*v.front<1.8));
export const gardenBayBlocked=(x,z)=>x>130&&x<247&&z> -586&&z<76;
export function gardenBlocked({x,z,k}){
  if(k<3&&x>153.9&&x<157.3&&z> -591&&z< -588.4)return true;
  if(k===4)return gardenBayBlocked(x,z);
  if(approach(x,z))return true;
  // There is a gap in the trees opposite the exit. Keep the next mature
  // crown on each side, where the wall panels resume.
  if(k<=1&&x>230&&x<235&&z> -532&&z< -519)return true;
  if(k<=2&&x>=141&&x<=217&&z> -531&&z< -511)return true;
  if(k>2||x<134||x>230||z< -585||z>74)return false;
  if(z< -450&&x>=136&&x<224&&streets.slice(0,3).some((a,i)=>Math.abs(a+(i===1?laneShift:0)-z)<3.36))return true;
  return x>=224&&z< -455||villas.some(v=>Math.abs(x-v.x)<v.width/2+1.24&&
    Math.abs(z-v.z)<Math.max(7.3,Math.abs(v.edge-v.z)+.7))||
    rowGardens.some(v=>Math.abs(z-v.edge)<1.8&&Math.abs(x-gardenRowGateX(v))<2.35);
}

function signs({mats,night,cv,tx,box,buf,ground,lin}){
  const map=tx(gardenPlateImage(cv));
  mats.gardenSign=new MeshStandardMaterial({map,vertexColors:true,alphaTest:.4,roughness:.96,envMapIntensity:.28,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.06});
  night.push([mats.gardenSign,.37,.06]);
  function plate(x,z,height,w,h,l,t,r,b,nx,nz,tint=[1,1,1]){
    const q=buf('gardenSign',x,z),point=(u,v)=>[x-nz*u,height+v,z+nx*u];
    q.quad(point(.5*w,0),point(-.5*w,0),point(-.5*w,h),point(.5*w,h),[nx,0,nz],
      [[l/1024,1-b/1024],[r/1024,1-b/1024],[r/1024,1-t/1024],[l/1024,1-t/1024]],tint);
  }
  // The two blue faces differ. The no-entry disc is seen from the
  // balcony down the service lane. From the road the name sits over
  // the dark SUV, to the left of a separate pair of round signs.
  // The end of the phone pan stops just short of this post. Looking
  // down the service lane from No. 2 the disc is almost circular, with
  // the blue panel and a pale strip below it.
  const x=217.63,z=-526.86,h=ground(x,z);
  trafficPole(buf,lin,x,h,z,2.71,false);
  const east=-.616,south=Math.sqrt(1-east*east),yaw=Math.atan2(east,south);
  plate(x+east*.045,z+south*.045,h+1.346,1.548,.386,1,1,1023,223,east,south,[.27,.76,1.37]);
  plate(x+east*.043,z+south*.043,h+2.089,.778,.778,1,234,276,510,east,south,[.38,.22,.29]);
  box('metal',x,h+1.336,z,1.568,.406,.065,'#909896',yaw);
  box('metal',x,h+1.166,z,1.562,.145,.05,'#9f9d8c',yaw);
  box('metal',x+east*.028,h+1.173,z+south*.028,1.544,.131,.009,'#ebcb75',yaw);
  const metal=buf('metal',x,z),aluminium=lin('#a6afb1');
  const middle=metal.v(x,h+2.478,z,-east,0,-south,0,0,...aluminium);
  for(let j=0;j<=32;j++){
    const a=j*Math.PI/16,v=.372*Math.cos(a);
    const q=metal.v(x-v*south,h+2.478+.372*Math.sin(a),z+v*east,-east,0,-south,0,0,...aluminium);
    if(j)metal.tri(middle,q-1,q);
  }
  const sx=214.52,sz=-524.176,sy=ground(sx,sz);
  trafficPole(buf,lin,sx,sy,sz,2.51,false);
  plate(sx+.0504,sz+.0244,sy+2.327,1.18,.29,1,1,1023,223,.9,.43589,[.28,.43,.98]);
  streetFrame(box,sx,sy+2.327,sz);
  const sill=Math.max(...[-1.7,0,1.7].map(u=>ground(...courtPoint(u,0))));
  plate(...courtPoint(2.006,.251),sill+.926,.185,.158,
    289,241,603,511,-COURT.dz,COURT.dx);
  plate(...courtPoint(1.859,.259),sill+1.373,.13,.04,
    621,251,1019,373,-COURT.dz,COURT.dx);
  // The markings face 学院路. From the villa the two poles show the
  // bare aluminium backs, rolled edges and mounting straps. The painted
  // circle occupies 480 of the 512 texels on each 64 cm square plate.
  const back=lin('#adb5b8'),rim=lin('#737d83');
  function roundSign(X,Y,Z,left){
    // The final pair turns slightly towards the corner. At 8.62 s
    // its projected width is half its height, including foreshortening.
    const turn=Z< -520?-.128:0,nx=Math.cos(turn),nz=-Math.sin(turn);
    const q=buf('metal',X,Z),n=40;
    const point=(u,w)=>[X+nx*u-nz*w,Z+nz*u+nx*w];
    plate(...point(.04,0),Y-.32,.64,.64,left,512,left+512,1024,nx,nz);
    const centre=q.v(X+.031*nx,Y,Z+.031*nz,-nx,0,-nz,0,0,...back);
    for(let i=0;i<n;i++){
      const angle=i*2*Math.PI/n,h=Math.sin(angle),w=Math.cos(angle);
      const y=Y+.30*h,[a,b]=point(.031,.30*w),[c,d]=point(.04,.30*w);
      q.v(a,y,b,-nx,0,-nz,0,0,...back);
      q.v(a,y,b,-nz*w,h,nx*w,0,0,...rim);
      q.v(c,y,d,-nz*w,h,nx*w,0,0,...rim);
    }
    for(let i=0;i<n;i++){
      const j=centre+1+i*3,k=centre+1+(i+1)%n*3;
      q.tri(centre,j,k,j+1,j+2,k+1,k+1,j+2,k+2);
    }
    for(const y of [Y-.13,Y+.10]){
      box('metal',X+.022*nx,y,Z+.022*nz,.018,.03,.42,'#758084',turn);
      box('metal',X-.005*nx,y-.004,Z-.005*nz,.068,.038,.078,'#626a70',turn);
    }
  }
  // The arrow appears directly over the 20 disc near the final frame.
  // Keep the rear post clear of the service lane plate in the other view.
  for(const [X,Z,upper=2.54] of [courtPoint(...signBase),[216.52,-523.69,2.49]]){
    const Y=ground(X,Z);
    trafficPole(buf,lin,X,Y,Z,upper+.24,true);
    roundSign(X,Y+upper,Z,0);
    roundSign(X,Y+1.88,Z,512);
  }
}


// The pale spiral along the 学院路 boundary is visible in the later
// balcony views. Map one turn onto a cylinder with a continuous seam.
// Mips integrate thin steel over a pixel instead of dropping whole turns.
function coilFinish(){
  const n=128,pixels=new Uint8Array(n*n*4);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const k=4*(j*n+i),w=((i-j+192)%128)-64;
    const light=181+Math.max(0,2-Math.abs(w+1))*32;
    pixels[k]=light;pixels[k+1]=light;pixels[k+2]=light-7;
    pixels[k+3]=Math.round(238*Math.min(1,Math.max(0,3.4-Math.abs(w))));
  }
  const map=new DataTexture(pixels,n,n);
  map.colorSpace=SRGBColorSpace;map.wrapS=map.wrapT=RepeatWrapping;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.anisotropy=4;map.generateMipmaps=true;map.needsUpdate=true;
  return new MeshStandardMaterial({map,roughness:.51,side:DoubleSide,
    transparent:true,depthWrite:false,forceSinglePass:true});
}
function boundaryCoil({buf,mats,ground},a,b,X,U){
  mats.gardenCoil??=coilFinish();
  const q=buf('gardenCoil',X,a),h=ground(X,a),H=ground(U,b),steps=16;
  for(let i=0;i<=steps;i++){
    const angle=i*Math.PI*2/steps,nx=Math.cos(angle),ny=Math.sin(angle);
    const v=q.v(X+.161*nx,h+2.216+.161*ny,a,nx,ny,0,0,i/steps,1,1,1);
    q.v(U+.161*nx,H+2.216+.161*ny,b,nx,ny,0,20,i/steps,1,1,1);
    if(i)q.tri(v-2,v,v+1,v-2,v+1,v-1);
  }
}

export function gardenLane(env){
  const {ground,buf,box,rng,lin,walls,tops}=env;
  const {x,z,width,depth}=COURT;
  env.mats.gardenTile=gardenPaving(rng);
  function wall(a,b,c,d,h,w=.16,colour='#e2dfd2'){
    const len=Math.hypot(c-a,d-b),count=Math.ceil(len/2);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,X=a+t*(c-a),Z=b+t*(d-b),Y=ground(X,Z);
      const ry=Math.atan2(b-d,c-a);
      box('plain',X,Y-.23,Z,len/count+.003,h+.23,w,colour,ry);
      box('plain',X,Y+h,Z,len/count+.007,.072,w+.085,'#d5cfc1',ry);
    }
    walls.push([a,b,c,d]);
  }
  for(const v of villas){
    if(env.compact&&!v.feature&&!v.plan)continue;
    const {p}=v,heights=p.map(q=>ground(...q));
    const base=Math.max(...heights)+.19,lo=Math.min(...heights)-.35;
    if(v.quarters)gardenBlock(env,v,lo,base);
    else gardenVilla({...env,...v,lo,base});
    tops.push({p,st:0,lo:base,top:base+9.58+(v.plan?.rise??v.rowPlan?.rise??2.15),floors:3,name:v.feature?'绿怡花园18街2号':'',gardenVilla:v});
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    if(v.feature)continue;
    if(v.plan)gardenFrontage(env,v,wall);
    else for(const g of v.quarters??[v])gardenRowFrontage(env,g,base);
  }
  env.mats.gateStone=gateStone(rng);
  const q=buf('gateStone',x,z),courtRepeat=4;
  // Skylight falls off beneath the overhanging branches and at the feet
  // of the two piers. Follow the grade and share samples across each row.
  // The canopy shades the gate threshold. The overhang at the other
  // end leaves the strip across the middle of the courtyard brightest.
  const shade=v=>1-.77*Math.max(0,1+v/3.23)-.42*Math.min(1,Math.max(0,(-v-3.4)/3.6));
  // The last three and a half metres rise gently into the level apron.
  // The threshold is 95 mm above the pavers, including at the low jamb.
  const landing=tops.find(t=>t.gardenVilla?.feature).lo-.123;
  function paverY(X,Z){
    const lower=ground(X,Z)+.061;
    const t=Math.min(1,Math.max(0,(Z+510.8)/3.55));
    return lower+(landing-.095-lower)*t*t*(3-2*t);
  }
  const nx=48,nz=42;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const u=(i/nx-.5)*width,v=-depth*j/nz;
    const [a,b]=courtPoint(u,v);
    const bed=Math.max(0,2.52-Math.abs(u),u<0?-porticoBedEnd-v:0),pier=Math.hypot(Math.abs(u)-1.97,v);
    const cover=.32+.059*Math.sin(3*v+u)+.063*Math.sin(4.1*u-1.6*v);
    // Projecting step and cupboard shelter the back half of the court.
    // The warmest strip lies between the canopy shadow and the overhang.
    const recess=Math.min(1,Math.max(0,(-v-2.85)/1.6));
    const foot=Math.hypot(Math.max(0,Math.abs(a-209.95)-1.48),Math.max(0,-507.06-b));
    const light=(1-.47*Math.exp(-foot*6))*(1-.29*recess)*shade(v)*(.89-.21*Math.exp(5*v)-.36*Math.exp(-2.4*pier))*
      (1-cover*Math.exp(-bed*1.44)-.19*Math.exp(-10*bed));
    const k=q.v(a,paverY(a,b),b,0,1,0,u/courtRepeat,v/courtRepeat,
      light,light*.96,light*(.89-.145*recess));
    if(i&&j)q.tri(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
  }
  for(const side of [-1,1]){
    const edge=side*width/2;
    wall(...courtPoint(side*2.17,0),...courtPoint(edge,0),.38);
    const back=courtPoint(edge,-depth);
    wall(...courtPoint(edge,0),...back,1.32);
    // The north-facing house steps back on its east side. Return each
    // boundary separately from the oblique court to the rendered jamb.
    wall(...back,...(side>0?[204.61,-507.43]:[213.63,-505.23]),1.32);
    const rear=side<0?-porticoBedEnd:-depth;
    wall(...courtPoint(side*2.54,rear),...courtPoint(side*2.54,side<0?-1.4:-.4),.155,.097,'#bdab8c');
    if(side<0)wall(...courtPoint(edge,rear),...courtPoint(-2.54,rear),.155,.097,'#bdab8c');
  }
  // Continue the tile courses to the portico steps. The glazed corner
  // projects farther into the garden than the entrance itself.
  const leftRear=courtPoint(width/2,-depth),rightRear=courtPoint(-width/2,-depth);
  const backEdge=X=>leftRear[1]+(rightRear[1]-leftRear[1])*(X-leftRear[0])/(rightRear[0]-leftRear[0]);
  const corners=[leftRear,[204.61,-507.43],[208.5,-507.43],[208.5,-505.23],
    [213.63,-505.23],rightRear];
  const tileUV=([a,b])=>[((a-x)*COURT.dx+(b-z)*COURT.dz)/courtRepeat,
    (-(a-x)*COURT.dz+(b-z)*COURT.dx)/courtRepeat];
  const rearLight=.89*shade(-depth);
  for(const [i,j] of [[0,1],[1,2],[3,4]]){
    const [a,b]=[corners[i],corners[j]];
    const end=Math.min(b[0],rightRear[0]);
    const points=[a,b,[end,backEdge(end)],[a[0],backEdge(a[0])]];
    q.quad(...points.map(([X,Z])=>[X,paverY(X,Z),Z]),[0,1,0],points.map(tileUV),
      [rearLight,rearLight*.96,rearLight*.89]);
  }
  gardenGate({...env,...COURT});
  gardenPlants({...env,...COURT});
  porticoTree({...env,...COURT},porticoCrown);
  streetPlants({...env,...COURT});
  streetCrowns(env);
  banyanRoots(env,banyans);
  banyanPots(env);
  signs(env);
  scooterHat(env,gardenScooters[1]);
  scooterWheel(env,gardenScooters[1]);
  carrier(env,gardenScooters[0]);
  // The opposite gatepost and clipped hedge are visible past the SUV.
  const postX=214.38,postZ=-528.12+laneShift,postH=ground(postX,postZ);
  box('plain',postX,postH-.06,postZ,.53,1.65,.53,'#e4e2d9');
  box('white',postX,postH+1.58,postZ,.62,.085,.62,'#f3eee6');
  box('metal',postX,postH+1.664,postZ,.148,.046,.148,'#856540');
  pierGlobe(buf,postX,postH+1.823,postZ);
  gardenBorder(env,215.85,postZ,2.39,.61,1.14);
  // The recessed meter panel, capped pier and iron top on the return wall
  // are visible across the road to the left of the no-entry sign.
  box('metal',postX,postH+.42,postZ+.273,.402,.85,.025,'#8f9694');
  box('plain',postX,postH+.445,postZ+.29,.363,.798,.022,'#b6b7ae');
  box('metal',postX+.133,postH+.784,postZ+.31,.031,.14,.022,'#766e65');
  box('plain',postX,postH+.468,postZ+.307,.317,.24,.011,'#c8a14e');
  for(const h of [.534,.587,.64])box('metal',postX,postH+h,postZ+.317,.212,.009,.006,'#714424');
  box('plain',postX,postH+1.52,postZ,.586,.071,.586,'#c3beb0');
  // Dark glazed panels on the return opposite the triangular lawn.
  // A few bronze rails catch light behind the two parked scooters.
  for(const u of [212.289,213.467]){
    box('metal',u,postH+.141,postZ+.279,1.16,1.4,.041,'#373737');
    for(const h of [.192,.966,1.483])
      box('metal',u,postH+h,postZ+.313,1.16,.027,.018,'#938168');
    for(const s of [-1,1])
      box('metal',u+s*.523,postH+.194,postZ+.311,.019,1.31,.029,'#958263');
  }
  for(let i=0;i<15;i++){
    const X=211.72+i*.166;
    box('metal',X,postH+.971,postZ+.342,.023,.692,.022,'#272835');
  }
  for(const h of [1.282,1.563])
    box('metal',212.882,postH+h,postZ+.342,2.375,.028,.034,'#343137');
  // Perimeter wall is separate from the oblique villa gate.
  for(let i=0;i<=16;i++){
    const a=-583+4*i,b=a+4,X=gardenFenceX(a),U=gardenFenceX(b),H=ground(X,a);
    if(a===-523)walls.push([X,a,U,b]);
    else if(i<16)wall(X,a,U,b,.6,.27);
    box('plain',X,H-.21,a,.38,2.41,.38,'#e3e0d3');
    box('plain',X,H+2.2,a,.49,.112,.49,'#dbd6c9');
    if(i===16)break; // plain wire takes over here, xueyuan-verge.js
    if(a<=-527)boundaryCoil(env,a,b,X,U);
    if(a===-523){canopyMesh(env,a,b,X,U);continue}
    const A=H+.62,B=ground(U,b)+.62;
    buf('rail',X,a).quad([X,A,a],[U,B,b],[U,B+1.47,b],[X,A+1.47,a],[-1,0,0],
      [[0,0],[3,0],[3,1],[0,1]],[.029,.031,.028]);
    for(const h of [.68,1.83,2.02])box('metal',(X+U)/2,(A+B)/2+h-.61,a+2,.06,.044,4,'#242721',.0036,Math.atan2(A-B,4));
  }
  // The lane is 13 cm above the terrain. Follow its camber in small
  // panels, with a narrow expansion joint at each change of slab.
  const up=[0,1,0],paving=buf('lane',x,z),r=rng(182);
  pourDrives(paving,ground,r,gardenAprons,streetCars.at(-1),fenceCars);
  pourScooterPad(paving,ground,gardenScooters[1]);
  // Carry the garden stone beyond the gate to a shallow dropped kerb.
  // The grass on the street side tapers around the two tiled posts.
  const grade=(u,v,h)=>{
    const [a,b]=courtPoint(u,v);
    return [a,ground(a,b)+h,b];
  };
  const top=(mat,pts,tone)=>{
    const points=pts.map(([u,v,h])=>grade(u,v,h));
    buf(mat,x,z).quad(...points,up,pts.map(([u,v])=>[u/4,v/4]),tone);
  };
  const Y=v=>.122+.014*Math.sin(1.77*v);
  for(let i=0;i<20;i++)for(let j=0;j<6;j++){
    const u=(i-10)*.212,v=j*.222,a=u+.212,b=v+.222;
    const shade=.58-.24*Math.abs((u+.106)/2.12)**4-.18*Math.exp(-v*4);
    top('gateStone',[[u,v,Y(v)],[u,b,Y(b)],[a,b,Y(b)],[a,v,Y(v)]],
      [shade,.964*shade,.935*shade]);
  }
  // Pavement nosing and a mitred return. Tops have a few mm of wear,
  // sides descend beneath the concrete even at the change in grade.
  const curb=(a,b,c,d,h,H)=>{
    const [X,Z]=courtPoint(a,b),[U,V]=courtPoint(c,d);
    const len=Math.hypot(X-U,Z-V),y=ground(X,Z)+h,Y=ground(U,V)+H;
    box('kerb',(X+U)/2,(y+Y)/2-.169,(Z+V)/2,len-.004,.17,.106,
      r()<.25?'#aaa298':'#beb6ad',Math.atan2(Z-V,U-X),0,Math.atan2(Y-y,len));
  };
  for(let i=-5;i<5;i++)curb(.424*i,1.38,.424*(i+1),1.38,.133,.133);
  {
    const outer=1.17;
    const border=i=>[2.16+.32*i,outer-.12*(i===0)-.26*Math.max(0,i-6)**2];
    for(let i=0;i<8;i++){
      const [a,b]=border(i),[c,d]=border(i+1);
      top('lane',[[a,.07,.157],[a,b,.159],[c,d,.159],[c,.07,.157]],
        [.22+r()*.085,.256+r()*.066,.12]);
      curb(a,b,c,d,.19,.19);
    }
    curb(2.16,.16,2.16,.71,.205,.205);
    curb(2.16,.71,...border(0),.205,.19);
  }
  streetCorner(env,courtPoint);
  // The verge beside the tree returns along the drive. Use a chamfer
  // and a scattering of dry elliptic leaves to soften the pavement edge.
  for(let j=0;j<2;j++){
    const Z=-517.146-.373*j,X=206.797;
    box('kerb',X,ground(X,Z)+.004,Z,.118,.18,.484,'#a69f96');
  }
  const litter=buf('white',x,z);
  const dry=['#866137','#8a7836','#807944','#a38553','#896d46'].map(lin);
  for(let i=0;i<77;i++){
    const a=r()*Math.PI*2,H=.041+.034*r(),w=H*(.25+.18*r());
    const X=206.98+.67*r()**2+.075*Math.sin(i),Z=-517.15-.62*r();
    const h=.129+.003*r();
    const leaf=(dx,dz,lift=0)=>{
      const x=X+dx*Math.cos(a)-dz*Math.sin(a),z=Z+dx*Math.sin(a)+dz*Math.cos(a);
      return [x,ground(x,z)+h+lift,z];
    };
    const col=dry[Math.floor(r()*dry.length)];
    litter.quad(leaf(-H,0,.006),leaf(-.008,w),leaf(H,0,.004),leaf(.004,-w),up,
      [[0,.5],[.5,1],[1,.5],[.5,0]],col);
  }
  grating(env);
}
