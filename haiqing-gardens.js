// 海晴居. Low, broken planting beds in front of the canted windows.
// Existing street planting remains in place. Only fill gaps where the
// back garden has room between the projecting bays and the next path.
import {fourth} from './haiqing-fourth.js';
import {westCourt,gardenDepth} from './haiqing-end-gardens.js';
import {D,rng} from './world.js';
import {channelGround,channelWall} from './haiqing-channel-plan.js';
import {gardenWall} from './haiqing-circle-plan.js';
import {roadIndex,spatialHash,segmentDistance} from './navigation.js';
import {walkClearance} from './haiqing-walk.js';
import {haiqingBlocked} from './haiqing-site.js';

const greens=[[.86,1.18,.98],[1.14,1.33,.84],[1.49,1.51,.74],
  [.87,1.12,.81],[1.31,1.43,.97],[1.05,1.18,.79]];
const accents=[[2.86,.64,1.07],[3.18,.86,1.54],[1.95,1.89,.74]];

export function haiqingGardens(sites,roads,items,bays=D?.bays??[]){
  if(!sites.length)return [];
  const rails=[],plants=[],occupied=spatialHash(7),lots=spatialHash(10),beds=spatialHash(8);
  for(const s of sites){
    const wall=gardenWall(s)||channelWall(s);
    if(wall)rails.push(wall.map(([u,v])=>[s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz]));
    lots.put(s.x-21,s.z-37,s.x+21,s.z+37,s);
    const a=s.width/2,z=s.z-s.fz*(s.depth/2+4);
    beds.put(s.x-a-12,z-14,s.x+a+12,z+14,s);
  }
  const {nearRoad}=roadIndex(roads.filter(r=>r.p.some(([x,z])=>
    x>-995&&x<-435&&z>40&&z<415)));
  function reserve(x,z,r){
    const d=r+3.8;
    occupied.put(x-d,z-d,x+d,z+d,{x,z,r});
  }
  function retained(x,z,k,s,r){
    // Avoid a full estate clearance check for remote props. All beds
    // run roughly east-west, with at most a two-percent skew.
    const close=beds.get(x,z).some(q=>Math.abs(x-q.x)<q.width/2+r+3.9&&
      Math.abs(z-q.z+q.fz*(q.depth/2+4))<r+6.3);
    if(close&&!haiqingBlocked({x,z,k,s}))reserve(x,z,r);
  }
  for(const item of items){
    if(item[0]<-9450||item[0]>-4850||item[1]<750||item[1]>3700)continue;
    const k=item[2],s=item[3]/100;
    retained(item[0]/10,item[1]/10,k,s,k===0?6.25*s:k===1?3.11*s:k===2?s:k===4?3.16:.45);
  }
  for(const [X,Z,A] of bays)retained(X/10,Z/10,4,A/100,3.56);

  // Inset each bed from the lane, its pavement, the lagoon coping
  // and the forecourt of the shell sign. Leave the fountain's radial
  // parking, the colonnade and the wave paving free of new planting.
  function space(x,z){
    const road=nearRoad(x,z);
    let radius=Math.min(3.6,Math.hypot(x+706,z-148.3)-21);
    if(road)radius=Math.min(radius,road.e-(road.r.s?2.1:0)-.22);
    const avoid=(l,r,b,t)=>Math.hypot(Math.max(l-x,x-r,0),Math.max(b-z,z-t,0));
    radius=Math.min(radius,avoid(-771,-662,92,134),avoid(-667,-513,92,116),
      avoid(-735,-683,158,195));
    // The grass bank returns alongside the first stall near section 17.
    if(x< -775&&x> -787&&z>157&&z<175)
      radius=Math.min(radius,avoid(-783.46,-777.63,160.54,171.51));
    for(const s of lots.get(x,z)){
      const dx=x-s.x,dz=z-s.z;
      const u=Math.abs(dx*s.fz-dz*s.fx),v=dx*s.fx+dz*s.fz,b=s.depth/2;
      // Bound the outer ends of all wings and the flared kerb cuts.
      const building=Math.hypot(Math.max(0,u-s.width/2-.55),Math.max(0,Math.abs(v)-b-.71));
      const walk=Math.hypot(Math.max(0,u-1.45),Math.max(0,b-v,v-s.reach-1.3));
      radius=Math.min(radius,building,walk);
    }
    if(x>-617&&x<-569&&(z>167&&z<204||z>250&&z<292))
      for(const p of rails)for(let j=1;j<p.length;j++)
        radius=Math.min(radius,segmentDistance(x,z,p[j-1],p[j])-.221);
    for(const p of occupied.get(x,z))radius=Math.min(radius,Math.hypot(p.x-x,p.z-z)-p.r);
    if(D?.channelBays&&radius>0&&channelGround(x,z,radius+.25))return 0;
    if(D?.haiqingWalk&&radius>0&&walkClearance(x,z,radius))return 0;
    return radius-.08;
  }

  for(const s of sites){
    // These two roofs have enclosed, raised terraces above the grass.
    const offset=westCourt(s)?gardenDepth(s)-.5:0;
    const r=rng(s.seed+709),pick=palette=>palette[Math.floor(r()*palette.length)];
    const a=s.width/2,b=s.depth/2;
    // The short screened porch on the fourth row ends at the party wall.
    const screen=fourth(s);
    const point=(u,d)=>{
      const v=b+d+(screen&&u>0?3.166:offset);
      return [s.x+u*s.fz-v*s.fx,s.z-u*s.fx-v*s.fz];
    };
    // Give the tree first choice of the wider gaps towards an outside
    // corner. Use the whole rotating crown, including middle LOD cards.
    if(r()<.69&&!offset){
      let best=0,spot;
      for(let j=0;j<12;j++){
        const q=point((r()<.5?-1:1)*(a-1.12-r()*3.35),2.65+r()*3.34);
        const room=space(...q);
        if(room>best){best=room;spot=q}
      }
      if(best>1.41){
        const [x,z]=spot,palm=best<2.32||r()<.36,spread=palm?3.11:6.25;
        const radius=Math.min(best,palm?1.77+r()*.83:2.51+r()*.99);
        plants.push({x,z,k:palm?1:0,s:radius/spread});
        reserve(x,z,radius);
      }
    }

    for(const side of [-1,1]){
      const main=pick(greens),accent=r()<.32?pick(accents):pick(greens);
      const start=s.half-.4+r()*.81,stop=a-.36-r()*.77,phase=r()*6.28;
      for(let u=start;u<stop;u+=1.13+r()*.48){
        const d=2.02+.21*Math.sin(phase+u*1.25)+r()*.31;
        const [x,z]=point(u*side,d);
        const size=Math.min(space(x,z),.89+r()*.66);
        if(size<.52)continue;
        const c=r()<.7?main:r()<.53?accent:pick(greens);
        plants.push({x,z,k:2,s:size,c});
        // Allow neighbouring shrubs within a bed to knit together.
        reserve(x,z,size*.49);
      }
    }
  }
  return plants;
}
