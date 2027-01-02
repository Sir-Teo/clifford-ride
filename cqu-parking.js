// 福华 streets. The aerial resolves groups of diagonal cars against
// the south frontage, deeper parking along 十八街 and square parking
// north of 绿怡南路. The positions of individual cars are illustrative.
import {cquPoint,cquSites,cquRoads,vergeKerb} from './cqu-site.js';
import {rng} from './world.js';

const shades=[[.85,1.09,.74],[.98,1.14,.77],[1.1,1.24,.78],[.86,1.04,.89]];
const makes=[0,1,4,2,0,3,1,5,6,4,0,7];
const wall=12.8;
const cars=[],plants=[];
const treeWells=new Map();
export const cquTreeWell=(site,side)=>treeWells.get(2*site.index+(side>0?1:0));

// Green cover in 10 m squares along each street, from west to east.
// Digits give tenths of the area. See docs/cqu-canopy.md for sources.
const canopy=[
  '59979997887986893', '99768797899978763', // 一街, 二街
  '67744775348764535', '57775542149879747', // 三街, 五街
  '54272563577988226', '44764895588778878', // 六街, 七街
  '98688636745975453', '48879577886656467', // 八街, 九街
  '74648525854453856', '41113333222413231', // 十街, 十一街
  '76357462454545748', '14234643464616537', // 十二街, 十三街
  '43224733313231223', '32322822122211213', // 十五街, 十六街
  '13111323441222121', '23232412325231332', // 十七街, 十八街
  '21321221101211121', '39879988889969998', // 绿怡南路, 二十街
  '35576866368763534', '46999989999998685', // 二十一街, 二十二街
  '46944432586875462', '83234555643637896'  // 二十三街, 二十五街
];

// The trees on 二十二街 reach the top-floor loggias, some above the
// parapets. Keep the spread limited by the distance to the building,
// but allow the main leaders to grow taller in the dense stretches.
function streetCrown(t,site,sign){
  const row=canopy[cquRoads.indexOf(site.road)];
  const i=Math.max(0,Math.min(16,(t.x-425-.0033*(t.z+575))/10));
  const a=Math.floor(i),b=Math.ceil(i);
  const cover=(.5+Number(row[a])+(i-a)*(row[b]-row[a]))/10;
  const r=rng(site.seed+113*sign);
  t.crown=r()<.54+.42*cover?0:1;
  // Keep mature rows from growing into two parallel walls. Some of the
  // closely spaced crowns on 二十二街 sit well below their neighbours.
  const height=.72+.91*cover+.30*r();
  const lower=cover>.6&&r()<.23;
  t.growth=Math.min(2.54,height*(lower ? .62+.17*r() : 1)/t.s);
}

function parked(site,u,v,heading,random){
  const [x,z]=cquPoint(site,u,v);
  const s=heading+(random()<.43?Math.PI:0);
  cars.push({x,z,k:4,s,parkModel:makes[Math.floor(random()*makes.length)]});
}

// Between each two gates there is room for one car diagonally across
// the join in the paving. Tight streets require a shallower approach.
// Cars nose in to the kerb of the planted verge. Use the full 5.2 x 2.4
// collision box and leave 1 m on this side of the street centre. The other
// kerb is 4.6 m beyond it, so 5.6 m stays open as in the street views.
function diagonal(site){
  const {n,road,side,width,seed,kerb,last}=site;
  if(last||side>0||road===4)return;
  const random=rng(seed+31),a=width/2;
  const occupancy=[693,684,686].includes(road) ? .42 : [263,685].includes(road) ? .96 : .82;
  // The views of 2 May 2017 from 五街 to 十七街 show an unbroken row.
  const full=[696,697,174,251,703,259,261,702,701,700,699].includes(road);
  if(random()>occupancy&&!full)return;
  const maxDepth=Math.min(kerb(a-3),kerb(a+3))+2.75-1-vergeKerb(site)-.1;
  const limit=Math.asin(Math.min(1,maxDepth/Math.hypot(5.2,2.4)))-Math.atan2(2.4,5.2);
  const angle=limit*(.68+.31*random());
  const across=1.2*Math.cos(angle)+2.6*Math.sin(angle);
  const along=2.6*Math.cos(angle)+1.2*Math.sin(angle);
  const shuffle=Math.min(.6,a-along-1.26);
  if(shuffle<0)return;
  const u=a+(2*random()-1)*shuffle,front=vergeKerb(site)+.1;
  const tilt=n%4!==0?angle:-angle;
  // The wide houses leave room for two between their gates.
  const pair=full&&width>14;
  const half=Math.max(2.9,along+.05);
  for(const d of pair?[-half,half]:[0])parked(site,pair?a+d:u,front+across,Math.PI/2-tilt,random);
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
    parked(site,u,Math.max(site.kerb(u)-3.13,17.14),Math.PI/2-angle,random);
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
  const random=rng(seed+45),hedge=rng(seed+73),a=width/2;
  const nearby=cars.filter(c=>Math.abs(c.x-site.x)<a+5&&Math.abs(c.z-site.z)<23);
  function clear([x,z],gap){
    for(const car of nearby){
      const dx=x-car.x,dz=z-car.z,sn=Math.sin(car.s),cs=Math.cos(car.s);
      if(Math.abs(dx*sn+dz*cs)<2.6+gap&&Math.abs(dx*cs-dz*sn)<1.2+gap)return false;
    }
    return true;
  }
  // Large trees lean over both ends of every street and close the view, as at
  // 09004800121705021616127749B and 09004800121705021639199739B.
  const closes=u=>u<0?site.first&&site.x<436:site.last&&site.x>570;
  function place(u,v,k,s,c,azimuth){
    const bed=vergeKerb(site);
    if(bed&&k===0){
      if((seed*3+(u>0?5:0))%9===0&&!closes(u))return true;
      // Trunks rise from the verge and lean out over the road, as they do
      // along the whole of 五街 to 十七街. Half a metre of crown may brush
      // the balconies.
      const U=.4*u+.6*Math.sign(u)*Math.max(2.12,a/2),lean=(closes(u)?.06:0)+.13+.11*((seed+(u>0?7:0))%11)/10;
      const [x,z]=cquPoint(site,U,bed-.55);
      const t={x,z,k,s:Math.min(s+.09,(bed-.55-site.depth+.5+6*lean)/6.4),c,azimuth,lift:.2,lean:[0,lean*site.side]};
      streetCrown(t,site,Math.sign(u));
      plants.push(t);
      return true;
    }
    let p=cquPoint(site,u,v);
    const gap=k===0 ? .64 : s*.92;
    if(!clear(p,gap))return false;
    if(k===0){
      // Use the kerb edge where possible to give the canopy more room.
      // Ease close pairs apart while keeping the original parking gaps.
      const U=.4*u+.6*Math.sign(u)*Math.max(2.12,a/2);
      const V=kerb(U)-(road===4?2.1:0)-.69;
      const q=cquPoint(site,U,V);
      if(clear(q,gap)){
        p=q;
        s=Math.min((V-site.depth-.08)/6.4,s+.09);
      }
    }
    const [x,z]=p,t={x,z,k,s,c,azimuth,lift:bed?.2:.07};
    if(k===0){
      streetCrown(t,site,Math.sign(u));
      // Store the adjusted point in the same axes as the paving.
      const dx=x-site.x;
      treeWells.set(2*site.index+(dx>0?1:0),{u:dx,v:(z-site.z-dx*site.slope)*site.side});
    }
    else t.s*=1.08;
    plants.push(t);
    return true;
  }
  for(const sign of [-1,1]){
    const edge=a-.68;
    if(random()<(shade ? .98 : .72)||vergeKerb(site)&&closes(sign)){
      const u=sign*(2.18+random()*(edge-2.18));
      const v=kerb(u)-(road===4?2.1:0)-.86-random()*.38;
      const s=Math.min((v-site.depth-.08)/6.4,(shade ? .75 : .62)+random()*.24);
      if(!place(u,v,0,s))place(sign*2.08,v,0,s);
    }
    if(random()>.58)continue;
    const shrub=shades[Math.floor(random()*shades.length)],tint=vergeKerb(site)?shrub.map(c=>c*.58):shrub;
    // Fill the base of each continuous run with a darker second row.
    // Use its own bearings so the rest of the estate keeps its colours.
    let last;
    // The clipped hedge already closes the narrow beds. Leave a few shoulders.
    for(let u=2.04;u<=edge;u+=(vergeKerb(site)?1.9:.88)+.13*random()){
      const ok=place(sign*u,wall+.71+.08*random(),2,.53+.14*random(),tint);
      if(ok&&last){
        const tone=.71+.2*hedge();
        place(sign*(last+u)/2,wall+.53+.08*hedge(),2,.57+.14*hedge(),
          tint.map(c=>c*tone),hedge()*Math.PI*2);
      }
      last=ok?u:undefined;
    }
  }
}

for(const site of cquSites){
  if(site.road===4)avenue(site);
  else if(site.road===709)eighteenth(site);
  else diagonal(site);
}
for(const site of cquSites)plant(site);

// The one-metre street fixture at x547.60 sits directly behind a bay.
// Keep both the planting sequence and the gates, shifting this one car
// west along the frontage after the original trees have been placed.
for(const car of cars)if(Math.abs(car.x-547.333)<.01&&Math.abs(car.z-78.69)<.01){
  const dx=545.86-car.x;
  car.x+=dx;
  car.z+=dx*cquSites[456].slope;
}

export const cquTrees=()=>plants;
export const cquCars=()=>cars;
// Filter legacy props before adding the detailed frontages. Leave both
// avenues and the far sides of the outer streets intact. A single pole
// stands in the gate approach on the north side of 绿怡南路.
export function cquBlocked(t0){
  const {x,z,k}=t0;
  if(k===3&&x===500.3&&z===83.3)t0.x=502.25;
  if(z< -583.3||z>293.6||x<418||x>598)return false;
  if(k===3)return Math.abs(x-564.3)<.1&&Math.abs(z-83.3)<.1;
  if(k>4)return false;
  const t=(z+583)/876.5;
  return x>419.6+2.9*t&&x<595+2.7*t;
}
