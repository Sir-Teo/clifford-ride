// The angled rows on the south side alternate direction along 福临街.
// At each pair of gates the measured opening determines whether one,
// two or more cars will fit. Vehicles and planting are representative.
import {bquPoint,bquDoor,bquSites} from './bqu-site.js';
import {terraceGarden} from './bqu-gardens.js';
import {rng} from './world.js';

const cars=[],plants=[];
const shades=[[.8,1.07,.75],[.91,1.04,.80],[1.09,1.16,.76],[1.01,1.16,.68]];
const models=[0,2,4,1,5,2,3,0,4,7,2,6,1,0];
const occupancy=[.74,.55,.37,.76,.49,.95,.68,.91,.88,.92,.55];
const clearance=13.21;
const point=(s,x,v)=>bquPoint(s,x-s.x,v);
const lip=(s,x)=>s.kerb(x-s.x)-(s.road===4?2.1:0);

function park(s,left,right,r){
  const {n,side,road}=s,avenue=road===4;
  if(side>0&&!avenue)return;
  const gap=right-left;
  const space=Math.min(lip(s,left),lip(s,right))-clearance+(avenue ? -.13 : .56);
  if(space<2.4||gap<2.4)return;
  // Reserve the entire pavement on 绿怡南路. Elsewhere the padded
  // 5.2 x 2.4 m box may extend 56 cm into the 5.5 m road.
  let tilt=0;
  if(avenue){
    if(space<5.25)return;
    tilt=Math.PI/2;
  }else if(n!==1){
    const max=Math.asin(Math.min(1,space/Math.hypot(5.2,2.4)))-Math.atan2(2.4,5.2);
    tilt=max*(.79+.2*r());
    // Narrow terraces on 十二街 have paired doors just 6.5 m apart.
    // The unusually deep apron there takes a steeper angle.
    if(n===6&&gap<6.1)tilt=1.39+.09*r();
    if(n%2)tilt=-tilt;
  }
  const a=Math.abs(Math.sin(tilt)),b=Math.abs(Math.cos(tilt));
  const width=5.2*b+2.4*a,depth=5.2*a+2.4*b;
  if(depth>space||width>gap)return;
  const spacing=Math.min(5.75/b,2.99/a);
  const extra=Math.floor((gap-width)/spacing);
  const start=left+width*.5+(gap-width-extra*spacing)*(.28+.44*r());
  const chance=avenue ? .64 : road===701&&s.group>0 ? .35 : occupancy[n-1];
  for(let i=0;i<=extra;i++){
    if(r()>chance)continue;
    const u=start+i*spacing;
    const [x,z]=point(s,u,clearance+depth/2+Math.min(.4,space-depth)*.38);
    const heading=Math.PI/2-tilt+(r()<.35?Math.PI:0);
    const model=models[Math.floor(r()*models.length)];
    // Place the dark 4x4 in the first clear bay east of the two gates.
    // Moving the wheel onto the strip itself would block the path.
    if(road===261&&left===621.41&&i===0){
      const X=623.47;
      cars.push({x:X,z:z+(X-x)*s.slope,k:4,s:Math.PI*1.5-tilt,parkModel:6,c:[.019,.021,.024]});
    }else cars.push({x,z,k:4,s:heading,parkModel:model});
  }
}

function shade(s,left,right,r,near){
  const dense=s.road===251||s.road===703||s.road===709||s.road===701&&s.group>0;
  const form=terraceGarden(s),screen=form==='screen';
  const gap=right-left;
  if(gap<1.12)return;
  function free(x,z,margin){
    for(const car of near){
      const dx=x-car.x,dz=z-car.z,sn=Math.sin(car.s),cs=Math.cos(car.s);
      if(Math.abs(dx*sn+dz*cs)<2.6+margin&&Math.abs(dx*cs-dz*sn)<1.2+margin)return false;
    }
    return true;
  }
  // Trees near the kerb, short hedge runs against garden walls. Do
  // not put a trunk on the narrow rear side of a shifted terrace.
  const count=Math.ceil(gap/(dense?5.7:7.8));
  for(let i=0;i<count;i++){
    if(r()>(dense ? .97 : .79))continue;
    for(let attempt=0;attempt<3;attempt++){
      const u=left+.51+(gap-1.02)*(i+r())/count;
      const edge=lip(s,u);
      const v=Math.max(13.56,edge-.72-r()*.25);
      if(v>edge-.59)continue;
      const [x,z]=point(s,u,v);
      if(!free(x,z,.66))continue;
      if(plants.slice(-16).some(t=>t.k===0&&Math.abs(t.x-x)<2.7&&Math.abs(t.z-z)<3))continue;
      const scale=Math.min((v-s.depth)/(form?5.24:6.2),.66+r()*.25);
      plants.push({x,z,k:0,s:scale,lift:.07});
      break;
    }
  }
  // Keep the original random sequence for the cars and street trees.
  // A separate planted strip fits the taller clipped verge to long walls.
  const hedge=screen?gap>1.48:gap>3.1&&s.road!==4&&rng(s.seed+Math.floor(left*97))()<.68;
  if(hedge){
    const count=Math.ceil((gap-.88)/(screen?.343:.495)),v=screen?13.44:13.71;
    const rand=rng(Math.floor(53*left)+s.seed);
    const c=shades[Math.floor(rand()*shades.length)],h=screen?.91+rand()*.115:1.11+.54*rand();
    for(let i=0;i<=count;i++){
      const u=left+.44+i*(gap-.88)/count;
      if(v>lip(s,u)-.59)continue;
      const [x,z]=point(s,u,v);
      if(!free(x,z,screen?.55:.81))continue;
      const low=s.road===259&&s.side>0&&x>651&&x<654.5;
      plants.push({x,z,k:2,s:(screen?.58:.79)+.068*rand(),c,lift:.07,stretch:low?.69:h,azimuth:rand()*6.28});
    }
  }
  if(r()>.64)return;
  const c=shades[Math.floor(r()*shades.length)];
  for(let u=left+.37;u<right-.36;u+=.84+.16*r()){
    const v=13.58+.08*r();
    if(v>lip(s,u)-.52)continue;
    const [x,z]=point(s,u,v),scale=.48+.16*r();
    if(!hedge&&free(x,z,.91*scale))plants.push({x,z,k:2,s:scale,c,lift:.07});
  }
}

// The garden apron joins short gaps between roofs within a group.
// Preserve the intervening walks and the signs on 十一街.
const strips=[];
for(const site of bquSites){
  const left=site.x-site.width/2,right=site.x+site.width/2;
  const last=strips.at(-1),s=last?.site;
  if(!s||s.n!==site.n||s.group!==site.group||s.side!==site.side||left-last.end>=6)
    strips.push({site,start:left,end:right,gates:[]});
  const strip=strips.at(-1);
  strip.end=right;
  strip.gates.push(site.x+bquDoor(site));
}

for(const {site:s,start,end,gates} of strips){
  const random=rng(s.seed+37);
  let left=start+.21,right=end-.21;
  if(s.road===261&&s.side<0)left=Math.max(left,621.41);
  if(s.road===174)right=Math.min(right,814);
  for(const stop of [...gates,right+1.05]){
    const high=Math.min(right,stop-1.05);
    if(high>left){
      park(s,left,high,random);
      const nearby=cars.filter(t=>t.x>left-5&&t.x<high+5&&Math.abs(t.z-s.z)<24);
      shade(s,left,high,random,nearby);
    }
    left=Math.max(left,stop+1.05);
  }
}

// Keep the two corner bays usable from 绿怡南路. Shift only the trunks
// after the row has been fitted, preserving the rest of the planting.
for(const tree of plants){
  if(tree.k!==0||tree.z<80||tree.z>81)continue;
  if(Math.abs(tree.x-614.04)<.01)tree.x=612.95;
  if(Math.abs(tree.x-620.86)<.01){tree.x=636.31;tree.z=80.25}
}

export const bquTrees=()=>plants;
export const bquCars=()=>cars;

// Only the old export. The northeastern corner follows the bend of
// 福临路, preserving the neighbouring parking across the junction.
export function bquBlocked(t){
  const {x,z,k}=t;
  if(k===3&&x===628.2&&z===82.6){t.x=631.47;t.z=82.52}
  if(k===3||k>4||x<608.7||x>851.7||z< -372.4||z>82)return false;
  if(z< -330&&x>Math.min(820+1.2*(z+372),837+.57*(z+357)))return false;
  return z<81.67-.02432*(x-603.2);
}
