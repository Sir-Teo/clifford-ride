import {insetTrees} from './kornville-inset.js';
import {inBlueGarden} from './kornville-garden.js';
// 康怡雅园. The aerial shows a low red ring around the fountain, mature
// canopy outside the drive and narrow strips of planting inside the gates.
import {gardenPoint,oldKangyiPlant} from './kangyi-site.js';
import {rng} from './world.js';
import {islandLift} from './kornville-island.js';
import {roadIndex,spatialHash} from './navigation.js';

const leaves=[[1.14,1.36,.96],[1.53,1.61,.78],[.86,1.09,.81],[1.04,1.27,.85],[1.64,1.53,.81]];
const crimson=[[5.3,.37,.86],[4.7,.33,.61],[5.1,.44,1.07]];
const pick=(palette,r)=>palette[Math.floor(r()*palette.length)];

export function kangyiTrees(sites,lanes){
  if(!sites.length)return [];
  const plants=[],homes=spatialHash(14),trees=spatialHash(8);
  const X=-593.35,Z=511;
  // Index only the roads around the plots and the central garden.
  const xs=sites.map(s=>s.x),zs=sites.map(s=>s.z);
  const left=Math.min(X-42,...xs)-30,right=Math.max(X+42,...xs)+30;
  const top=Math.min(Z-42,...zs)-30,bottom=Math.max(Z+42,...zs)+30;
  const {nearRoad}=roadIndex(lanes.filter(r=>r.p.some(([x,z],i)=>{
    const [u,v]=r.p[i+1]??[x,z];
    return Math.min(x,u)<right&&Math.max(x,u)>left&&Math.min(z,v)<bottom&&Math.max(z,v)>top;
  })).map(r=>{
    // Sample the original broad edge first so the random sequence in
    // the other gardens is independent of the short taper by building A.
    if(!r.widths||r.i!==474)return r;
    const p=[...r.p.slice(0,8),r.p.at(-1)];
    const len=r.L[7]+Math.hypot(p[8][0]-p[7][0],p[8][1]-p[7][1]);
    return {...r,widths:null,p,len,L:[...r.L.slice(0,8),len]};
  }));
  for(const s of sites)homes.put(s.x-25,s.z-25,s.x+25,s.z+25,s);
  // Bound crowns by the widest horizontal extent of the rotating meshes
  // in models.js, including the larger leaf cards in the middle LOD.
  function room(x,z,owner){
    const road=nearRoad(x,z);
    const edge=road?road.e-(road.r.s?2.1:0):Infinity;
    let crown=12,root=edge-.16;
    for(const s of homes.get(x,z)){
      const u=(x-s.x)*s.fz-(z-s.z)*s.fx,v=(x-s.x)*s.fx+(z-s.z)*s.fz;
      const a=s.width/2,b=s.depth/2,dx=Math.abs(u)-a;
      crown=Math.min(crown,Math.hypot(Math.max(0,dx),Math.max(0,Math.abs(v)-b))-.35);
      // Other lots exclude the full front path to the lane, even where
      // the fence has stepped back from a bend or a junction.
      if(s!==owner)root=Math.min(root,Math.hypot(Math.max(0,dx),
        Math.max(0,-b-1.8-v,v-s.reach))-.22);
    }
    return {root,crown};
  }
  function tree(x,z,k,max,owner,space=room(x,z,owner)){
    const {root,crown}=space;
    if(root<.56)return false;
    const spread=k===1?3.11:6.25;
    let radius=Math.min(crown,max*spread);
    // The outermost cards can overlap. Keep trunks distinct through
    // the understory, even where crowns merge above a garden path.
    for(const t of trees.get(x,z))
      radius=Math.min(radius,Math.hypot(x-t.x,z-t.z)*1.92-t.r);
    if(radius<spread*(k===1?.42:.19))return false;
    trees.put(x-13,z-13,x+13,z+13,{x,z,r:radius});
    plants.push({x,z,k,s:radius/spread});
    return true;
  }
  function bush(x,z,s,c,owner){
    const {root,crown}=room(x,z,owner);
    s=Math.min(root,crown+.15,s);
    if(s>=.42)plants.push({x,z,k:2,s,c});
  }
  const random=rng(59511);
  // Offset the two rows so that the clipped border has no radial gaps.
  for(const [radius,count] of [[12.79,98],[13.59,105]]){
    for(let i=0;i<count;i++){
      const t=(i+.5)*Math.PI*2/count,r=radius+random()*.065-.0325;
      bush(X+Math.cos(t)*r,Z+Math.sin(t)*r,.54+random()*.09,pick(crimson,random));
    }
  }
  for(const [radius,count] of [[28,19],[38,25],[48,32],[58,38]]){
    for(let j=0;j<count;j++){
      const a=(j+random()*.7)*Math.PI*2/count,r=radius+random()*3-1.5;
      if(Math.cos(a)>.88)continue; // avenue and the entrance sign
      const palm=random()<.08;
      tree(X+Math.cos(a)*r,Z+Math.sin(a)*r,palm?1:0,palm?1.13:1.52+random()*.36);
    }
  }

  const fronts=[];
  for(const s of sites){
    const a=s.width/2,b=s.depth/2,rand=rng(s.seed+637);
    const bed=s.gate-b,point=(u,v)=>gardenPoint(s,s.mirror*u,v);
    const shade=pick(leaves,rand),blossom=rand()<.24;
    // The positive half (before reflection) is opposite the garage.
    // Shrubs stop at the gate piers. Taller crowns overhang the garden
    // fence and shade the lane, keeping the trunks inside the fence.
    if(bed>2.18){
      const u=2.51+rand()*(a-3.32),v=s.gate-.78-rand()*.49;
      // The narrow lane photograph has a row of leafy clipped crowns,
      // with only occasional palms visible above them.
      const k=bed<3.82?(s.seed%4===1?1:0):(rand()<.27?1:0);
      if(tree(...point(u,v),k,.65+rand()*.29,s)&&!k&&'ABCD'.includes(s.row))
        fronts.push([plants.at(-1),...point(u,s.gate-.74),s]);
    }
    const n=Math.min(5,Math.floor(bed/.94));
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      const u=a-.91-rand()*.31,v=b+.46+t*(bed-.92);
      const r=Math.min(u-1.65,a-u-.19,s.gate-v-.21,.68+rand()*.37);
      bush(...point(u,v),r,j===0&&blossom?pick(crimson,rand):shade,s);
    }
    if(bed>3.1){
      bush(...point(2.36,s.gate-1.03),.67,blossom?pick(crimson,rand):pick(leaves,rand),s);
    }
    // A broken border inside the rear wall. Where two rows back onto
    // a wide shared green strip, use it for the larger shade trees.
    for(const side of [-1,1]){
      if(side===1&&s.variant===177)continue;
      const u=side*(a-.93-rand()*.78);
      bush(...point(u,-b-.97),.54+rand()*.09,pick(leaves,rand),s);
    }
    if(s.row!=='outer'&&s.row!=='inner'&&s.row!=='A'&&rand()<.81){
      const u=(rand()-.5)*a;
      tree(...point(u,-b-3.71-rand()*1.64),rand()<.14?1:0,.79+rand()*.13);
    }
  }
  // The triangular green strips are widest on the inside of the
  // crescent. Prioritise big crowns there before filling smaller gaps
  // among the rear gardens and on either side of the frontage walls.
  const openings=[];
  for(let Z0=top;Z0<bottom;Z0+=3.7)for(let X0=left;X0<right;X0+=3.7){
    const x=X0+random()*3.7,z=Z0+random()*3.7;
    if(!oldKangyiPlant({x,z,k:0})||Math.hypot(x-X,z-Z)<24)continue;
    if(x>X&&Math.abs(z-Z)<20)continue; // parked cars beside the avenue
    const space=room(x,z);
    if(space.root<.73||space.crown<1.6)continue;
    const size=Math.min(space.crown/6.25,1.18+random()*.53);
    openings.push({x,z,size,space});
  }
  openings.sort((a,b)=>b.size-a.size);
  for(const {x,z,size,space} of openings){
    if(plants.length>=3200)break;
    tree(x,z,0,size,null,space);
  }
  // A narrow strip between neighbouring gable ends may miss every
  // sample above. Plant one small tree if both façades stay clear.
  for(const s of sites){
    if(plants.length>=3200)break;
    const side=s.width/2+1.58;
    const [x,z]=gardenPoint(s,s.fz>=0?side:-side,(random()-.5)*s.depth*.55);
    tree(x,z,0,.39);
  }
  // Move the tree on the closed drive after filling the rest of the
  // gardens. Keep the same number and order of trees and crown colours.
  if(lanes[1094]?.p.at(-1)?.join()==='-514.2,425.1')for(const t of plants){
    if(t.k!==0||t.x<=-513||t.x>=-505||Math.abs(t.z-425.1)>2.25)continue;
    t.z=429.31;
    t.s=Math.min(t.s,.842,room(t.x,t.z).crown/6.25);
  }
  if(lanes[1093]?.p.at(-1)?.join()==='-514.2,381.1')for(const t of plants){
    if(t.k!==0)continue;
    // Keep the large crown above the new drive, growing from its north verge.
    if(t.x> -510&&t.x< -509&&Math.abs(t.z-381.36)<.1){
      t.x=-507.22;t.z=377.53;t.s=Math.min(t.s,room(t.x,t.z).crown/6.25);
    }
    if(t.x< -516&&t.x> -516.4&&Math.abs(t.z-391.2)<.1)t.x=-514.61;
    if(t.x< -516&&t.x> -516.4&&Math.abs(t.z-370.63)<.1){
      t.x=-513.19;t.z=365.02;
    }
    if(t.x> -511.7&&t.x< -511.3&&Math.abs(t.z-369.95)<.1){
      t.x=-510.275;t.z=371.37;
      t.s=Math.min(t.s,.63);
    }
  }
  // A tall palm row follows the E lane south verge. Preserve the old
  // broadleaf's position in the draw list, moving its roots off the apron.
  if(lanes[1101]?.p.at(-1)?.join()==='-514.2,478.2'){
    for(const t of plants)if(t.k===0&&t.x> -513&&t.x< -504&&Math.abs(t.z-478.2)<2.45){
      t.x=-507.19;t.z=473.26;t.s=Math.min(t.s,1.06,room(t.x,t.z).crown/6.25);
    }
    for(const [x,z,s] of [[-515.11,482.36,1.06],[-510.57,482.16,1.18],[-506.04,482.26,.98]])
      plants.push({x,z,k:1,s});
  }
  // Keep the two outermost trunks between the shifted kerb and rail.
  if(lanes[474]?.widths)for(const t of plants){
    if(t.k!==0||t.x<=-550||t.x>=-526||t.z<355||t.z>=356.5)continue;
    t.z=356.53;
    t.s=Math.min(t.s,room(t.x,t.z).crown/6.25);
  }
  // Keep the trees lining the inside of the I/J return, away from
  // the paved aisle and its four parked cars. Preserve their draw order.
  if(lanes[1097]?.p.at(-1)?.join()==='-514.2,592')for(const t of plants){
    if(t.k!==0||t.x<=-511.88||t.x>=-504||t.z<550||t.z>594)continue;
    t.x=t.z<588?-512.14:-512.36;
    if(t.z>588)t.z=588.32;
    t.s=Math.min(t.s,room(t.x,t.z).crown/6.25);
  }
  // K/L's blind return is on the south side of the drive. Reuse
  // mature crowns from the old lawn along the west planting strip.
  if(lanes[1098]?.p.at(-1)?.join()==='-514.2,657.6')for(const t of plants){
    if(t.k!==0||t.x< -511.8||t.x> -504||t.z<655||t.z>692.6)continue;
    t.x=-512.16;
    if(t.z<660)t.z=653.18;
    t.s=Math.min(t.s,room(t.x,t.z).crown/6.25);
  }
  // The southern court occupies part of the old gap between the
  // drive ends. Keep seeded order and move its grove to the verges.
  if(lanes[1099]?.p.at(-1)?.join()==='-515.3,710.7'&&lanes[1104]?.p.at(-1)?.join()==='-514.2,745.9'){
    const slots=[[-508.11,708.91],[-523.64,732.02],[-504.06,714.31],[-509.13,742.17],
      [-537.27,714.53],[-515.28,722.11],[-538.1,721.92],[-530.95,727.26],[-517.69,738.65],[-526.8,727.6]];
    let j=0;
    for(const t of plants){
      if(t.k!==0||!islandLift(t.x,t.z)||j>=slots.length)continue;
      [t.x,t.z]=slots[j++];
      t.s=Math.min(t.s,.94,room(t.x,t.z).crown/6.25);
    }
  }
  // On 1093/1094 the clipped crowns rise above the gate lamps. Move the
  // existing broadleaf trunks towards the inside edge of the front hedge,
  // keeping their position in the seeded planting order and their lot.
  for(const [t,x,z,s] of fronts){
    const {root,crown}=room(x,z,s);
    if(root<.56)continue;
    t.x=x;t.z=z;
    t.s=Math.min(.59,crown/6.25);
    t.growth=Math.min(1.84,(.59+s.seed%7*.016)/t.s);
  }
  if(sites[29]?.row==='B'&&sites[54]?.row==='C')insetTrees(plants);
  return plants.filter(t=>!inBlueGarden(t.x,t.z));
}
