// 福祥 streets. Diagonal rows alternate along the south verges. Preserve
// both entrance paths of each pair and the two photographed sign corners.
import {aquDoor,aquPoint,aquSites} from './aqu-site.js';
import {rng,ground} from './world.js';
import {vergePlants} from './aqu-verges.js';
import {terraceGarden} from './bqu-gardens.js';

const cars=[],trees=[],strips=[];
const occupancy=[.68,.96,.75,.62,.96,.77,.92,.90,.96,.90,.59,.95,.98,.82];
const greens=[[.84,1.02,.71],[1.07,1.16,.74],[.94,1.06,.87],[.91,1.13,.73]];
const models=[0,1,4,2,3,1,0,5,4,6,1,2,7];
const point=(s,x,v)=>aquPoint(s,x-s.x,v);
const apron=(s,x)=>s.apron(x-s.x);

// Keep the same paving joins as the gardens. Split at the 7th Street
// bend and at the three corners clipped by the diagonal main sidewalks.
for(const s of aquSites){
  const left=s.x-s.width/2,right=s.x+s.width/2;
  const last=strips.at(-1),prev=last?.s;
  if(!prev||s.n!==prev.n||s.side!==prev.side||s.group!==prev.group||
    s.road!==prev.road||left-last.right>=6||s.first&&(
      s.apron!==s.kerb||prev.apron!==prev.kerb||s.road===174&&s.side<0))
    strips.push({s,left,right,doors:[]});
  const strip=strips.at(-1);
  strip.right=right;
  strip.doors.push(s.x+aquDoor(s));
}

// Test the entire padded vehicle footprint against both edges of the
// apron. Maximum intrusion into a 5.5 m numbered lane is .55 m. Never
// park on the raised pavement along 福宁路 or on the corner of 七街.
function park(s,left,right,r){
  const {road,n,side}=s;
  if(road===48||road===174&&right>981||side>0&&[690,251,259,700].includes(road))return;
  const row=n-1+(side>0?1:0);
  if(r()>occupancy[row]||right-left<5.2)return;
  const depth=Math.min(apron(s,left),apron(s,right))+.55-13.21;
  if(depth<2.4)return;
  const angle=Math.asin(Math.min(1,depth/Math.hypot(5.2,2.4)))-Math.atan2(2.4,5.2);
  // Some openings between paired paths need a shallower angle.
  const fit=Math.atan2(2.4,5.2)-Math.acos(Math.min(1,(right-left)/Math.hypot(5.2,2.4)));
  const tilt=(row%2?-1:1)*Math.min(angle,fit)*(.76+.22*r());
  const a=Math.abs(Math.sin(tilt)),b=Math.cos(tilt);
  const across=2.6*a+1.2*b,along=2.6*b+1.2*a;
  const slack=right-left-along*2;
  if(slack<0)return;
  const [x,z]=point(s,left+along+slack*(.21+.58*r()),13.21+across+.16*(depth-2*across));
  // Narrow runs leave too little room between paired paths. Use
  // occasional wider pockets opposite, never immediately abreast.
  if(side>0&&cars.some(c=>Math.abs(c.x-x)<7&&Math.abs(c.z-z)<11))return;
  const heading=Math.PI/2-tilt+(r()<.38?Math.PI:0);
  const car={x,z,k:4,s:heading,parkModel:models[Math.floor(r()*models.length)]};
  // The first bay beyond the Eighth Street plates shows the rear of
  // a white saloon. Keep the measured apron and the clearance envelope.
  if(road===251&&side<0&&x<880){
    car.parkModel=0;
    car.s=Math.PI/2-tilt;
    car.c=[.86,.86,.835];
  }
  cars.push(car);
}

function plant(s,left,right,r){
  const width=right-left;
  if(width<1.15)return;
  const open=terraceGarden(s)==='open';
  const dense=s.n<=4||s.road===702||s.road===251;
  const near=cars.filter(t=>t.x>left-5&&t.x<right+5&&Math.abs(t.z-s.z)<22);
  function place(u,v,k,scale,c){
    const [x,z]=point(s,u,v);
    for(const car of near){
      const dx=x-car.x,dz=z-car.z,sn=Math.sin(car.s),cs=Math.cos(car.s);
      const gap=k===2?.92*scale:.68;
      if(Math.abs(sn*dx+cs*dz)<2.6+gap&&Math.abs(cs*dx-sn*dz)<1.2+gap)return;
    }
    if(k!==2&&trees.slice(-20).some(t=>t.k!==2&&Math.hypot(x-t.x,z-t.z)<3.1))return;
    trees.push({x,z,k,s:scale,c,lift:.07});
    return true;
  }

  // Canopy belts, occasional palms and low clipped hedges below them.
  const count=Math.ceil(width/(dense?5.7:7.9));
  for(let i=0;i<count;i++){
    if(r()>(dense?.95:.78))continue;
    for(let attempt=0;attempt<3;attempt++){
      const x=left+.54+(width-1.08)*(i+r())/count;
      const v=apron(s,x)-.7-.28*r();
      if(v<13.8)continue;
      const scale=Math.min((v-s.depth)/(open?5.12:6.15),.64+r()*.25);
      if(place(x,v,r()<.039?1:0,scale))break;
    }
  }
  const skip=r()>.58;
  if(open){
    // Dense clipped or climbing plants by open ironwork, with occasional
    // clear bays. Leave the car and tree sequence for the row unchanged.
    const sample=rng(s.seed*13+Math.floor(left*100));
    if(sample()<.78){
      const c=greens[Math.floor(sample()*greens.length)],stretch=1.42+.83*sample();
      for(let x=left+.45;x<right-.38;x+=.419){
        const v=13.51;
        if(apron(s,x)>v+.55&&place(x,v,2,.65+.11*sample(),c))
          Object.assign(trees.at(-1),{stretch,azimuth:sample()*6.28});
      }
    }
  }
  if(skip)return;
  const tint=greens[Math.floor(r()*greens.length)];
  for(let x=left+.41;x<right-.4;x+=.86+.16*r()){
    const v=13.62+.07*r();
    if(apron(s,x)>v+.55){
      const scale=.49+.16*r();
      if(!open)place(x,v,2,scale,tint);
    }
  }
}

for(const {s,left,right,doors} of [...strips].sort((a,b)=>a.s.side-b.s.side)){
  const random=rng(s.seed+73);
  let start=left+.24,end=right-.24;
  if(s.road===251)start=Math.max(start,870);
  if(s.road===259)end=Math.min(end,1116);

  for(const door of [...doors,end+1.05]){
    const high=Math.min(door-1.05,end);
    if(high>start){
      park(s,start,high,random);
      plant(s,start,high,random);
    }
    start=Math.max(start,door+1.05);
  }
}

export const aquCars=()=>cars;
export const aquTrees=()=>[...trees,...vergePlants(ground)];

// Only the legacy parking on the numbered streets. Clip each band
// before the intersection, preserving all three surrounding avenues.
const lanes=[
  [606,750,-575.6],[628,794,-534.1],[680,885,-493.8],[731,953,-453.4],
  [782,970,-413],[834,983,-372.6],[864,1099,-331],[864,1122,-290.3],
  [864,1125,-249.5],[864,1112,-208.7],[864,1100,-168],[864,1101,-127.2],
  [864,1122,-86.5],[864,1149,-45.6]
];
export function aquBlocked({x,z,k}){
  if(k===3||k>4||x<605||x>1150||z< -581||z> -40)return false;
  if(k===4)return lanes.some(([a,b,Z])=>x>a&&x<b&&Math.abs(z-Z)<4.6);
  // Keep old vegetation off the new roofs and approaches, without
  // clearing garden remnants outside each run of houses.
  return strips.some(({s,left,right})=>{
    if(x<left-1.75||x>right+1.75||Math.abs(z-s.z)>22)return false;
    const v=(z-s.z-(x-s.x)*s.slope)*s.side;
    return v>=-1.7&&v<apron(s,x)+.45;
  });
}
