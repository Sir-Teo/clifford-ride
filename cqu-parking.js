// 福华 streets. The aerial resolves groups of diagonal cars against
// the south frontage, deeper parking along 十八街 and square parking
// north of 绿怡南路. The positions of individual cars are illustrative.
import {cquPoint,cquSites} from './cqu-site.js';
import {rng} from './world.js';

const shades=[[.85,1.09,.74],[.98,1.14,.77],[1.1,1.24,.78],[.86,1.04,.89]];
const makes=[0,1,4,2,0,3,1,5,6,4,0,7];
const wall=12.8;
const cars=[],plants=[];

function parked(site,u,v,heading,random){
  const [x,z]=cquPoint(site,u,v);
  const s=heading+(random()<.43?Math.PI:0);
  cars.push({x,z,k:4,s,parkModel:makes[Math.floor(random()*makes.length)]});
}

// Between each two gates there is room for one car diagonally across
// the join in the paving. Tight streets require a shallower approach.
// Use the full 5.2 x 2.4 collision box and reserve 2.1 m on either
// side of the street centre plus a little for the changing road slope.
function diagonal(site){
  const {n,road,side,width,seed,kerb,last}=site;
  if(last||side>0||road===4)return;
  const random=rng(seed+31),a=width/2;
  const occupancy=[693,684,686].includes(road) ? .42 : [263,685].includes(road) ? .96 : .82;
  if(random()>occupancy)return;
  const maxDepth=Math.min(kerb(a-3),kerb(a+3))+.55-wall-.24;
  const limit=Math.asin(Math.min(1,maxDepth/Math.hypot(5.2,2.4)))-Math.atan2(2.4,5.2);
  const angle=limit*(.68+.31*random());
  const across=1.2*Math.cos(angle)+2.6*Math.sin(angle);
  const along=2.6*Math.cos(angle)+1.2*Math.sin(angle);
  const shuffle=Math.min(.6,a-along-1.26);
  if(shuffle<0)return;
  const u=a+(2*random()-1)*shuffle;
  const tilt=n%4!==0?angle:-angle;
  parked(site,u,wall+.24+across,Math.PI/2-tilt,random);
}

// 十八街 has a wider paved strip, with pairs backing in at about
// sixty degrees. Keep the staggered sight lines to the gates open.
function eighteenth(site){
  if(site.side>0)return;
  const random=rng(site.seed+31);
  for(const sign of [-1,1]){
    if(random()>.84)continue;
    const u=sign*(3.71+random()*.1);
    const angle=1.095+.09*random();
    parked(site,u,site.kerb(u)-3.13,Math.PI/2-angle,random);
  }
}

// Deep north-side forecourts along 绿怡南路. Cars stay behind the
// continuous 2.1 m pavement. The opposite frontage has no such apron.
function avenue(site){
  if(site.side<0)return;
  const random=rng(site.seed+31);
  for(const sign of [-1,1]){
    if(random()>.71)continue;
    const u=sign*(3.4+random()*.66);
    parked(site,u,(wall+site.kerb(u)-2.1)/2,.035*(random()-.5),random);
  }
}

// Leave the corners of the pedestrian passages planted, with additional
// shade on First, Twentieth and Twenty-second Streets. Test against the
// neighbouring half of each shared parking space as well as our own.
function plant(site){
  const {road,seed,width,kerb}=site;
  if(road===4&&site.side<0)return;
  const shade=[693,684,686].includes(road);
  const random=rng(seed+45),a=width/2;
  const nearby=cars.filter(c=>Math.abs(c.x-site.x)<a+5&&Math.abs(c.z-site.z)<23);
  function place(u,v,k,s,c){
    const [x,z]=cquPoint(site,u,v);
    const gap=k===0 ? .64 : s*.92;
    for(const car of nearby){
      const dx=x-car.x,dz=z-car.z,sn=Math.sin(car.s),cs=Math.cos(car.s);
      if(Math.abs(dx*sn+dz*cs)<2.6+gap&&Math.abs(dx*cs-dz*sn)<1.2+gap)return false;
    }
    plants.push({x,z,k,s,c,lift:.07});
    return true;
  }
  for(const sign of [-1,1]){
    const edge=a-.68;
    if(random()<(shade ? .98 : .72)){
      const u=sign*(2.18+random()*(edge-2.18));
      const v=kerb(u)-(road===4?2.1:0)-.86-random()*.38;
      const s=Math.min((v-site.depth-.08)/6.4,(shade ? .75 : .62)+random()*.24);
      if(!place(u,v,0,s))place(sign*2.08,v,0,s);
    }
    if(random()>.58)continue;
    const tint=shades[Math.floor(random()*shades.length)];
    for(let u=2.04;u<=edge;u+=.88+.13*random())
      place(sign*u,wall+.71+.08*random(),2,.53+.14*random(),tint);
  }
}

for(const site of cquSites){
  if(site.road===4)avenue(site);
  else if(site.road===709)eighteenth(site);
  else diagonal(site);
}
for(const site of cquSites)plant(site);

export const cquTrees=()=>plants;
export const cquCars=()=>cars;
// Filter legacy props before adding the detailed frontages. Leave both
// avenues and the far sides of the outer streets intact. A single pole
// stands in the gate approach on the north side of 绿怡南路.
export function cquBlocked({x,z,k}){
  if(z< -583.3||z>293.6||x<418||x>598)return false;
  if(k===3)return Math.abs(x-564.3)<.1&&Math.abs(z-83.3)<.1;
  if(k>4)return false;
  const t=(z+583)/876.5;
  return x>419.6+2.9*t&&x<595+2.7*t;
}
