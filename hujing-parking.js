// 湖景居. The street photographs show unmarked, diagonal nose-in parking
// under the trees. In the aerial most of the cars sit on the south side.
// Only the western avenue has marked perpendicular bays in this pass.
import {hujingPoint,hujingSites} from './hujing-site.js';
import {roads,rng} from './world.js';

const shades=[[.83,1.12,.81],[1.01,1.18,.72],[1.12,1.31,.75],[.87,1.05,.83]];
const makes=[0,1,4,2,0,3,1,5,6,4,0,7];
function vehicle(x,z,heading,random){
  const s=heading+(random()<.35?Math.PI:0);
  return {x,z,k:4,s,parkModel:makes[Math.floor(random()*makes.length)]};
}

// The eastern verge narrows to about 95 cm alongside the southern
// rows. Plant by the front garden corners, clear of the full 2.1 m
// pavement and farther from the side windows and condenser brackets.
function easternTree(site,plants){
  const road=roads[622],a=site.width/2;
  if(!road||!site.last||site.x+a<=106)return;
  // Beside 十五街 the tree stands behind the hydrant. Leave the
  // north pier open for the two signs and the leaning bicycle.
  // The pair along the 十二街 return straddles the hedge opening.
  // Keep the southern trunk clear of the bins against the wall.
  const pair=site.road===667&&site.side>0||site.road===668&&site.side<0;
  const v=pair?3.65:site.road===669&&site.side>0?4.81:10.1+.23*rng(site.seed+101)();
  const [edge,z]=hujingPoint(site,a,v);
  const i=road.p.findIndex((p,j)=>j&&p[1]<=z&&road.p[j-1][1]>=z);
  if(i<1||Math.abs(z-442.9)<2||Math.abs(z-698)<2)return;
  const [x0,z0]=road.p[i],[x1,z1]=road.p[i-1];
  const slope=(x1-x0)/(z1-z0);
  const walk=x0+(z-z0)*slope-(road.w/2+2.1)*Math.hypot(1,slope);
  const offset=Math.min(1.84,walk-edge-.52);
  if(offset<.32)return;
  // The four broadleaf meshes reach up to 6.22 m before scaling.
  // Allow for wind and the small difference in the terrace axis.
  const shelf=Math.hypot(offset+.08*a-.565,v-6.685);
  const bay=Math.hypot(offset+.12*a,v-7.43);
  const s=Math.min(.51+.12*rng(site.seed+52)(),(Math.min(shelf,bay)-.1)/6.4);
  plants.push({x:edge+offset,z,k:0,s});
}

// Keep the 2.6 x 1.2 m half-extents of the ride collider behind a
// 4.2 m clear lane. Restrict the angle as the garden walls draw closer.
// Each half frontage can fit at most one car across the sloping apron.
function frontage(site,cars,plants){
  const {n,side,width,kerb,seed}=site,half=width*.5;
  const random=rng(seed+239),point=(u,v)=>hujingPoint(site,u,v);
  const wall=9.55,wallGap=.21;
  const occupancy=[1,3,15].includes(n) ? .49 : .74;
  easternTree(site,plants);
  // Alternate groups of cars and open kerbs, retaining a view into
  // each garden and leaving the ends of the cross walks unobstructed.
  for(const sign of [-1,1]){
    const tint=shades[Math.floor(random()*shades.length)];
    let start=2.28;
    if(side<0&&random()<occupancy){
      const center=4.77+random()*Math.min(.67,half-7.98),u=sign*center;
      // Sample both ends and leave 16 cm for the changing alignment.
      // A car at angle a to the kerb spans 5.2 sin(a) + 2.4 cos(a).
      const space=Math.min(kerb(u-3),kerb(u+3))+(5.5-4.2)-wall-wallGap-.16;
      if(space>2.4){
        const max=Math.asin(Math.min(1,space/(2*Math.hypot(2.6,1.2))))-Math.atan2(1.2,2.6);
        const angle=max*(.68+.31*random())*(n%3===0?-1:1);
        const extent=2.6*Math.abs(Math.sin(angle))+1.2*Math.cos(angle);
        const [x,z]=point(u,wall+wallGap+extent);
        cars.push(vehicle(x,z,Math.PI/2-angle,random));
        start=center+3.62;
      }
    }

    // Shade the opposite kerb more heavily. Keep the last 2.1 m of
    // First Street open for its continuous raised pavement.
    const edge=half-.84;
    if(start>edge)continue;
    const room=kerb(sign*edge)-wall-(site.road===647?2.1:0);
    if(room<1.04)continue;
    const trees=edge-start>10?2:1;
    for(let j=0;j<trees;j++){
      const u=sign*(start+(edge-start)*(j+.33+.32*random())/trees);
      const v=wall+Math.min(room*.5,1.02+random()*.66);
      const [x,z]=point(u,v);
      // Crowns in the internal drives reach the upper balconies. The
      // shorter specimens are interspersed with taller upright trees.
      // Retain the surveyed planting and the same parking sequence.
      const growth=rng(seed+389*sign+19*j);
      const crown=growth()<.36?1:0;
      plants.push({x,z,k:0,s:.69+.32*random(),lift:.07,crown,
        growth:1.035+.184*growth()+(crown?.068:0)});
    }
    if(random()<.18)continue;
    for(let d=start;d<=edge;d+=.86+.17*random()){
      const [x,z]=point(sign*d,wall+.66+random()*.11);
      plants.push({x,z,k:2,s:.52+.16*random(),lift:.07,c:tint});
    }
  }
}

// Once the westernmost roof reaches the avenue (strips 6–22), leave
// two short groups of bays either side of the service well. A grass
// verge and narrow line of trees separate the doors from these bays.
function avenue(site,road,cars,plants,bays){
  const rear=site.z-1.75-site.width*.5*site.slope;
  const i=road.p.findIndex(([,z],j)=>j&&z<=rear&&road.p[j-1][1]>=rear);
  if(i<1)return;
  const [x0,z0]=road.p[i],[x1,z1]=road.p[i-1];
  const slope=(x1-x0)/(z1-z0),cos=1/Math.hypot(1,slope),sin=slope*cos;
  const center=x0+(rear-z0)*slope,angle=Math.atan2(cos,-sin);
  const point=(u,v)=>[center+u*sin+v*cos,rear+u*cos-v*sin];
  const random=rng(site.seed+140),h=road.w/2;
  for(const sign of [-1,1]){
    for(const d of [3.94,7.44]){
      const [x,z]=point(sign*d,h+2.89);
      bays.push([10*x,10*z,100*angle]);
      if(random()<.77)cars.push(vehicle(x,z,angle,random));
    }
    const [x,z]=point(sign*(5.9+random()),h+7.02);
    // Larger street crowns fill the strip along the end walls. Leave
    // the service court open. The crown nearest the road is higher than
    // the cars in the marked bays. The original random sequence is shared
    // with their paint and orientation.
    plants.push({x,z,k:0,s:.93+random()*.168,crown:1,growth:1.02});
    for(let d=2.85;d<9.45;d+=.95){
      const [x,z]=point(sign*d,h+6.85);
      plants.push({x,z,k:2,s:.78+.145*random(),stretch:1.4,lift:.09,c:shades[site.n%4]});
    }
  }
}

let cached;
function plan(){
  const road=roads[17];
  if(cached&&cached.road===road)return cached;
  const cars=[],plants=[],bays=[];
  for(const site of hujingSites){
    frontage(site,cars,plants);
    if(site.side===1&&site.first&&site.x< -88&&site.n>=6&&road?.n==='祈福大道')
      avenue(site,road,cars,plants,bays);
  }
  return cached={road,cars,plants,bays};
}

export const hujingCars=()=>plan().cars;
export const hujingBays=()=>plan().bays;
export const hujingTrees=()=>plan().plants;

// For the original export only. Remove the old diagonal pads and the
// cars standing in the actual carriageways, including the eastern spine.
// Keep the northern roundabout, median, other side of First Street and
// the eastern villas intact. Only remove lamps that fall inside a pad.
export function hujingBlocked({x,z,k}){
  if(z<96||z>848||x< -120||x>115)return false;
  if(k===4)return z>103&&x>=-113;
  if(k===3)return x< -115&&plan().bays.some(([X,Z])=>
    Math.abs(z-Z/10)<2.22&&Math.abs(x-X/10)<3.37);
  if(k>2||z>845||x>113)return false;
  if((z<274&&x< -94)||(z<143&&x< -48))return false;
  return true;
}

// The overhead views show one compact green strip between the rows of
// parked cars. The export also put generic street palms at the open kerbs.
// Reuse these as shorter palms inside the two main rows. Keep each instance
// in its original slot so the estate's paint and traffic seeds stay put.
export function hujingMedian(items){
  const palms=[],fixed=[];
  for(const t of items){
    if(t.x< -146||t.x> -129||t.z<280||t.z>848)continue;
    if(t.k===1&&t.growth===undefined&&t.x!==-140&&t.z>=285&&t.z<844&&(t.z<=469||t.z>=496))palms.push(t);
    else if(t.k===0||t.k===1||t.k===3)fixed.push(t);
  }
  for(const t of palms){
    const outer=t.x===-142||t.x===-138;
    const r=rng(Math.round(t.z*10)*127+Math.round(t.x*10));
    const x=-140+Math.sign(t.x+140)*(outer?1.23:.37);
    const z=t.z+(r()-.5)*(outer?1.36:.61);
    // A few broadleaf trunks also stand in the strip. Shift along it
    // where needed, leaving the cross street between the islands clear.
    for(const offset of [0,1.15,-1.15,2.3,-2.3]){
      if(fixed.some(p=>Math.hypot(p.x-x,p.z-z-offset)<.89))continue;
      t.x=x;
      t.z=z+offset;
      t.s=outer?.95*t.s:.54+.13*r();
      t.growth=outer?.69+.18*r():.62+.12*r();
      break;
    }
    fixed.push(t);
  }
}

// The north row on 湖景一街 spans x −437.5 to −139.9. Hold a line
// through vacant bays and start easing over before a coach nose reaches
// the end car. Give oncoming traffic its own strip along the south kerb.
export function firstStreetShift(x,dir,bus){
  // Leave room for the rear of the opposing coach at either end.
  const extra=dir<0?10:0;
  const t=Math.max(0,Math.min(1,(x+457+extra)/12,(-118-x+extra)/14));
  return (dir>0?(bus?1.22:.97):-.44)*t*t*(3-2*t);
}
