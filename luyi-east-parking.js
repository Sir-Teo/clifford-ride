import {frontWalk} from './college-front-plan.js';
import {eastSurvey,eastItem} from './luyi-east-axis.js';
import {at} from './road-surface.js';
// Parallel spaces on the concrete itself, without a lowered pavement.
// Keep the west edge clear where the residential walls reach the kerb.
// The last two existing cars, south of First, are on the opposite side.
const pitch=6.2;
export const coveredScooter={x:95.42,z:-336.16,k:5,s:-Math.PI/2};
const gardenStation=481.5,lowerStation=351,bendStation=527.9;

const groups=[4.9,-27,-57.8,-99];
const parkRows=[
  {z:-120.5,n:6,spaces:[1,2,3,5]},
  {z:-173.5,n:10,spaces:[0,1,2,4,5,8]}
];
export const eastRows=r=>r.i===580&&r.n==='绿怡东路'&&r.w===9&&!r.one&&
  r.p[1]?.[0]===106.1&&r.p[1][1]===48.5&&r.p[3]?.[0]===100.5&&r.p[3][1]===-12.7&&
  r.p[6]?.[0]===100.5&&r.p[6][1]===-113.2&&r.p[10]?.[0]===100&&r.p[10][1]===-243.5&&
  r.p[16]?.[0]===99.2&&r.p[16][1]===-429.7;

export function luyiEastParking(D){
  const r=D.roads?.[580];
  if(D.luyiEastCars||!D.items||r?.[4]!=='绿怡东路'||r[1]!==9||r[3]||
    !eastSurvey(D))return D;
  const cars=[];
  for(const z of groups){
    for(const centre of [z,z-pitch])
      cars.push([1039,Math.round(centre*10),4,314]);
  }
  for(const row of parkRows)for(const i of row.spaces){
    const at=row.z-i*pitch,turn=at< -212.6;
    cars.push([turn?Math.round(1039+(at+212.6)*5/30.9):1039,Math.round(at*10),4,turn?316:314]);
  }
  // Bring the two southbound cars' outer mirrors inside the kerb.
  const items=D.items.map(row=>{
    const [x,z,k,a]=row;
    if(k===4&&a===23&&(x===1057&&z===627||x===1071&&z===688))return [x+1,z,k,a];
    // Reuse the car opposite the scooter row in the last bay south
    // of 579, leaving the bay opposite the shop marked but empty.
    if(k===4&&x===952&&z===-2960&&a===628)return [953,-2725,k,314];
    // The lantern north of South Road stands close to the corner
    // hydrant. Keep its head over 580, outside the two parallel cars.
    if(k===3&&a===23&&x===1069&&z===747)return [1076,793,k,a];
    return eastItem(row);
  });
  return {...D,items:items.concat(cars),luyiEastCars:cars};
}

// The two cars just south of the walk between 十三街 and 十五街
// face north on the west kerb. Follow the bend rather than world Z.
export function gardenParking({roads}){
  const r=roads[580];
  if(!r||!eastRows(r))return [];
  return [0,1].map(i=>{
    const [x,z,u,v]=at(r,gardenStation+i*pitch);
    const car={x:x+v*3.413,z:z-u*3.413,k:4,s:Math.atan2(u,v)};
    return i?{...car,parkModel:2,c:[.47,.428,.34]}:
      {...car,parkModel:0,c:[.385,.396,.41],silverCover:true};
  });
}

// West kerb north of Fifteenth. One empty bay between two southbound
// crossovers. Keep all four tyres on the roadway beside the raised walk.
export function bendParking(r){
  if(!r||!eastRows(r))return [];
  return [0,2].map(i=>{
    const [x,z,u,v]=at(r,bendStation+i*pitch);
    return {x:x+v*3.413,z:z-u*3.413,k:4,s:Math.atan2(-u,-v),
      parkModel:i?2:1,c:i?[.82,.824,.803]:[.45,.484,.52]};
  });
}

// The 2017 saloon stood across walk 579. Stop a space short of
// the footway. Leave the bay nearest the Eleventh Street bend vacant.
export function lowerParking({roads}){
  const r=roads[580];
  if(!r||!eastRows(r))return [];
  const [x,z,u,v]=at(r,lowerStation+pitch);
  return [{x:x+v*3.413,z:z-u*3.413,k:4,s:Math.atan2(u,v),parkModel:5,c:[.45,.48,.51]}];
}

export function eastDividers(draw){
  // On this straight z = 90.8 - station to within 3 mm. The two curved
  // sections use distances along the road. All marks end before the kerb.
  const pair=(d,side)=>{for(let j=0;j<=2;j++)draw(d+pitch*(j-.5),side)};
  for(const side of [-1,1]){
    pair(21.7,side);
    pair(55.8,side);
  }
  for(const z of groups)pair(90.8-z,1);
  for(const {z,n} of parkRows)for(let i=0;i<=n;i++)draw(90.8-z+pitch*(i-.5),1);
  pair(gardenStation,-1);
  for(let j=0;j<=3;j++)draw(bendStation+pitch*(j-.5),-1);
  for(let j=0;j<=3;j++)draw(lowerStation+pitch*(j-.5),-1);
  for(const d of [383.8,390])draw(d,-1);
}

// Pull in before the usual short-range avoidance probe reaches a bumper.
// Allow 2.6 m of parked body, 5.3 m of bus and a margin for steering lag.
export function eastParkingShift(z,dir,bus){
  // Allow the rear corner of a 10.6 m bus to swing across the short
  // bend at the colonnade without meeting an opposing nose.
  // Buses pass the last east-side car, then reverse the bias
  // before the west pair. Clear the scooter row before the shop.
  if(dir>0&&bus&&z< -244&&z> -274)return -.37*Math.min(1,(-244-z)/6,(z+274)/7);
  if(dir<0&&z< -248&&z> -286){
    const t=Math.min(1,(-248-z)/7,(z+286)/5);
    return (bus?1.18:.84)*t*t*(3-2*t);
  }
  if(dir<0&&bus&&z< -195&&z> -248){
    const k=Math.min(1,(-195-z)/12,(z+248)/4);
    return -.21*k*k*(3-2*k);
  }
  const last=parkRows.at(-1);
  // Southbound traffic passes the covered scooter at 578 and cars flanking 577 and 576.
  const gap=dir>0?Math.max(z-groups[0],last.z-last.spaces.at(-1)*pitch-z):
    z< -300?Math.max(z-coveredScooter.z,-475.8-z):Math.max(z-68.8,62.7-z);
  if(gap>=14)return 0;
  const t=Math.min(1,(14-gap)/5);
  return (bus?1.18:.84)*t*t*(3-2*t);
}

// The shaded parking strip east of the junction with 绿怡东路.
export const southRow=roads=>eastRows(roads[580]??{})&&roads[4]?.n==='绿怡南路'&&roads[4].w===10&&
  roads[4].p[2]?.join()==='225.8,89.1'&&roads[636]?.n==='绿怡花园一街'&&roads[636].p[0]?.join()==='140.2,71.9';
export const shadeApron=(x,z)=>x>=121&&x<=217.8&&z>=80.34&&z<=84.28;
export const shadeLift=(x,z)=>shadeApron(x,z)?.143:x>=122.65&&x<=124.55&&z>=76.1&&z<80.34?.117:0;

// West footway along the short end walls. The normal 1.25 m inboard
// puts walkers in the clipped planting, or inside the end wall while
// chatting. Pass three lamp standards on their garden side. Ease back
// to the normal pavement at the two junctions beyond the survey.
export function eastWalk(r,z,side=-1){
  if(z>=87||z<=-594||!eastRows(r))return;
  if(z>14){
    // Walk behind the lamp at the arches and inside the post opposite
    // the mirror. Leave the cross street to the junction logic.
    const arch=Math.max(0,Math.min(1,(2.6-Math.abs(z-42))/1.45));
    const post=Math.max(0,Math.min(1,(4-Math.abs(z-78.1))/2.6));
    return {mix:Math.min(1,(87-z)/3),offset:side===1?4.94+.83*arch:5-.22*post,turn:.035};
  }
  if(side===1){
    // The garden wall trips the road fallback. Stay on the pavement
    // and round the two projecting posts on the kerb side.
    if(z>=-306){
      // Walk behind the kerb lights. The one by the shop is closer
      // to the plaza so walkers can turn back before the wall return.
      const lamp=z< -245?Math.abs(z+274.2):Math.abs((z+244.4)%64-32);
      const bend=Math.max(0,Math.min(1,(3.05-lamp)/1.8));
      return {mix:1,offset:4.94+.62*bend,turn:.035};
    }
    if(z< -558){
      // Pass the post at the park opening, then the raised arm and booth.
      const pole=Math.max(0,Math.min(1,(3.6-Math.abs(z+564.57))/2.35));
      const offset=5.02+.19*Math.min(1,(-558-z)/3)+.48*pole;
      return {mix:Math.min(1,(594+z)/3),offset,turn:.035};
    }
    const gap=Math.min(Math.abs(z+363.56),Math.abs(z+409.18));
    const bend=Math.max(0,Math.min(1,(3.1-gap)/1.75));
    // Four lamp bases at 64 m intervals on the opposite edge.
    const lamp=Math.abs((-z-308.43)%64-32);
    const inward=Math.max(0,Math.min(1,(3-lamp)/1.8));
    return {mix:1,offset:5.02-.27*bend+.54*inward,turn:.035};
  }
  if(z< -306){
    // Give the tree at Twelfth and the lamps room, then pass the
    // Seventeenth Street posts on the kerb side of the footway.
    let offset=5.64;
    if(z> -320)offset+=.15*Math.max(0,1-Math.abs(z+315.8)/2);
    if(z< -374&&z> -382)offset+=.18*Math.min(1,(4-Math.abs(z+378))/2);
    if(z< -546){
      const d=-z;
      if(d<554)offset-=.44*Math.min(1,(d-546)/3,(554-d)/2);
      else if(d<563)offset-=.74*Math.min(1,(d-554)/2.6,(563-d)/2);
      else offset+=.43*Math.max(0,Math.min(1,(5-Math.abs(d-573))/3));
    }
    return {mix:Math.min(1,(594+z)/3),offset,turn:.035};
  }
  if(z<=-242){
    // Gradually join the offset of the northern end walls at Twelfth.
    const t=Math.min(1,(-242-z)/12);
    return {mix:1,offset:5+.64*t,turn:.035};
  }
  const light=Math.min(Math.abs(z-11.4),Math.abs(z+57.5),Math.abs(z+120.6));
  const bend=Math.max(0,Math.min(1,(4-light)/2.6));
  return {mix:1,offset:5+.51*bend,turn:.14*(1-bend)};
}

// The north parking strip has a continuous gap along the hedge. Pass
// the last mirror before coming back to the pavement at the side lane.
export function shadeWalk(x,side){
  const front=frontWalk(x,side);
  if(front!==undefined)return {mix:1,offset:front,turn:.035};
  if(x< -90||x>1321)return;
  if(x>858){
    // D区. Skirt the north planting and the four shop bins, then
    // pass the final pole on its garden side before the zebra.
    const centre=side>0?1209.38:x<1100?1042.5:x<1230?1155.75:1301.76;
    const bend=Math.max(0,Math.min(1,(4-Math.abs(x-centre))/2.5));
    return {mix:Math.min(1,(1321-x)/4),offset:6.25+(centre>1300?.43:-.67)*bend,turn:.035};
  }
  // Pass the south post at the E district turn and the bins
  // on the north side of 福荫路. Rejoin the path between C district bays.
  if(x>237){
    const d=Math.abs(x-(side<0?409.85:245.4));
    const inset=Math.max(0,Math.min(1,(3.8-d)/2.35));
    return {mix:1,offset:6.2+.05*Math.min(1,(x-237)/3)-.63*inset,turn:.035};
  }
  const mix=Math.min(1,(x+90)/3);
  const behind=side<0?Math.max(0,Math.min(1,(x-121)/12,(225-x)/4.25)):0;
  return {mix,offset:6.2+2.02*behind,turn:.035};
}
