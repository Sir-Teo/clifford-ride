import {onRestPad} from './qianse-rest.js';
import {southPaving,southLift} from './qianse-south.js';
import {underFrame} from './qianse-frames.js';
import {onOutlet,onShadePad,outlet} from './qianse-playcourt.js';
import {parkBoughs} from './qianse-boughs.js';
import {brickLook,brickPaving,brickPlants,brickWalk,northRoute} from './qianse-brick.js';
// The photographer identified the sculptures in photo 4 as 千色园.
// Two bearings along 绿怡东路 put it in the northern grove. See docs/park-walk.md.
import {seg} from './navigation.js';
import {bakeGardenLight,gardenReceiver} from './garden-lighting.js';
import {parkBackdrop} from './park-backdrop.js';
import {gardenShoot} from './garden-plants.js';
import {parkVerge} from './park-verge.js';
import {parkAggregate,parkFinish,fallenLeaf,flagUV} from './park-paving.js';
import {animals,tortoise,rabbit,castContact,parkCentre} from './park-animals.js';
import * as T from './lib/three.module.min.js';

// Face south along the garden. Forward d increases world z, while
// viewer-right u points west. Keep the curved court clear of the medallion.
export {parkCentre};
const [X,Z]=parkCentre;
const begin=-27,end=21;
const width=d=>1.06+4.6*T.MathUtils.smoothstep(d,-7,-2)*(1-T.MathUtils.smoothstep(d,5,10));
const bend=d=>-.48+1.13*Math.sin(.505*d+.37)*T.MathUtils.smoothstep(Math.abs(d),4,9);
// At the north lip the earth comes right up to the slanting pale walk.
// Open the west side later, leaving room for the green pad at d=-.18.
const span=(d,side)=>side>0&&d<0?1.06+4.6*T.MathUtils.smoothstep(d,-3.54,-1.1):width(d);
const sweep=d=>-.48*T.MathUtils.smoothstep(d,-6.86,-4.3)*(1-T.MathUtils.smoothstep(d,-4.3,-.7));
function warped(d,offset){
  const old=offset+sweep(d)*(1-T.MathUtils.smoothstep(Math.abs(offset),.74,3.84));
  // The pale ribbon veers left of the ride line before reaching the
  // rabbit. Widen the clipped right-hand flags up to the existing kerb.
  const flare=.38*Math.exp(-((d+3.52)**2)/.59);
  const drift=T.MathUtils.smoothstep(d,-6.52,-4.75)*(1-T.MathUtils.smoothstep(d,-2.38,3.81))*(1-flare);
  const correction=offset<=.96?1-T.MathUtils.smoothstep(-offset,.96,4.6):
    1-T.MathUtils.smoothstep(offset,.96,Math.min(span(d,1),3.76));
  return old-(1.18*drift+sweep(d))*correction;
}
const edgeOffset=(d,side)=>warped(d,side*span(d,side));
export function parkCourtEdge(d,side){
  return [X-bend(d)-edgeOffset(d,side),Z+d];
}
const within=(x,z,pad)=>{
  const d=z-Z,u=X-x-bend(d);
  return d>=begin&&d<=end&&u>=edgeOffset(d,-1)-pad&&u<=edgeOffset(d,1)+pad;
};
const path=d=>[X-bend(d),Z+d];
// Connect the confirmed pedestrian opening immediately south of the
// barrier to the former brick loop, then to the plaza. Keep a clear
// straight run beside the arches. Between the court and the turn, stay
// on the garden side of the covered shelters seen from 绿怡东路.
const link=(points,n)=>new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  .getSpacedPoints(n).map(v=>[v.x,v.z]);
const turn=136;
const approach=link([path(begin),[115.85,-531.42],[118.92,-539.61],[119.48,-546.1],
  [119.4,-559.28],[118.83,-562.53],[117.02,-564.07],[112,-564.265],[105.99,-564.265]],78);
// The two long roof ridges lie on the old inferred centreline. Keep
// the link east of the roofs and ease back onto the photographed loop.
const middle=link([path(end),[115.29,-475.58],[117.68,-469.61],[118.92,-461.07],
  [118.53,-448.25],[123.36,-435.93],[123.68,-428.6],[123.27,-416.73],
  [123.83,-405.26],[123.96,-395.15],[123.32,-390.46],[117.98,-380.91],
  [117.12,-377.57],northRoute[turn]],158);
const branch=link([northRoute[0],[110.77,-334.96],[112.32,-334.37],[116.37,-334.46],
  [118.86,-334.47],northRoute.at(-1)],25);
const plaza=link([northRoute.at(-1),[120.75,-331.36],[120.49,-312.85],[120.17,-300],
  [120.54,-286.5],[121.42,-280],[120.56,-276.8],[120.49,-273.41]],99);
const links=[approach,middle,branch,plaza];
export const parkRoute=[...approach.slice(1).reverse(),...Array.from({length:49},(_,i)=>path(begin+i)),
  ...middle.slice(1),...northRoute.slice(turn+1),...plaza.slice(1)];
export const parkBranch=[...northRoute.slice(0,turn+1).reverse(),...branch.slice(1)];

// Index by northing so tyre and vegetation checks need only sample
// nearby edges. Four metres of padding covers the tree relocation pass.
const bands=new Map();
for(const line of links)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i];
  for(let j=Math.floor((Math.min(a[1],b[1])-4)/4);j<=(Math.max(a[1],b[1])+4)/4;j++){
    if(!bands.has(j))bands.set(j,[]);
    bands.get(j).push([a,b]);
  }
}
function onLink(x,z,pad){
  if(x<105.9||x>128||z< -567||z> -272.9)return false;
  const band=bands.get(Math.floor(z/4));
  if(band)for(const [a,b] of band)if(seg(x,z,a,b)[0]<1.06+pad)return true;
  return false;
}
export const parkPaving=(x,z)=>within(x,z,.24)||onLink(x,z,.05)||underFrame(x,z)||brickPaving(x,z)||
  (z< -493&&z> -497&&onOutlet(x,z))||southPaving(x,z)||onRestPad(x,z);
export function parkLift(x,z){
  if(southPaving(x,z))return southLift(x);
  if(onRestPad(x,z))return .097;
  return .097+(z< -560?.163*(1-T.MathUtils.smoothstep(x,106.58,109.8)):0)+
    .009*T.MathUtils.smoothstep(z,-274.5,-273.5);
}
export function parkLook(hash,ground){
  const pose=(d,u,dist,p,fov,minHorizontalFov,minD,angle=0)=>{
    const x=X-u,z=Z+d;
    // Retain eye height on the south-facing slope.
    const yaw=Math.PI+angle;
    const focus=ground(x+dist*Math.sin(yaw)*Math.cos(p),z+dist*Math.cos(yaw)*Math.cos(p))+
      1.77-ground(x,z)-dist*Math.sin(p);
    return {x,z,focus,yaw,p,d:dist,fov,minHorizontalFov,minD};
  };
  if(hash==='#tortoise')return pose(0,-.005,8.525,-.0165,44,47,3.8,.1198);
  if(hash==='#brickwalk')return brickLook(ground);
}

// Keep the planted border in the narrow garden, away from the two lanes.
export function parkPlants(items){
  for(const t of items)if(t.k<4){
    // Keep the view over the short planting at the animal court. Preserve
    // the two street-side trees, staggering the northern one a little.
    if(t.x===106.5&&t.z===-502.5&&t.k===0)t.z=-505.74;
    if(within(t.x,t.z,1.25)){
      const d=t.z-Z,centre=X-bend(d),side=t.x>centre?1:-1;
      t.x=centre+side*(width(d)+1.9+Math.cos(d)*.42);
    }
    if(onLink(t.x,t.z,.88)){
      if(t.z< -561.4)t.z=-567.56;
      else if(t.z<Z)t.x=122.28;
      else if(t.z< -379)t.x=t.x<117?113.7:122.15;
      else if(t.z< -328)t.z=-338.68;
      else t.x=t.x<120?116.95:125.45;
    }
  }
  function plant(d,u,detail){items.push({x:X-u,z:Z+d,...detail})}
  // In the photo two low runs of clipped foliage recede towards the
  // crossing path. Keep their ends outside the pale walk and the signs.
  for(let j=0;j<9;j++){
    plant(8.68+.06*j,-4.09-.39*j,{k:2,s:.79+.04*Math.cos(j),c:[1.23,1.28,.85]});
    plant(9.08+.08*j,2.59+.41*j,{k:2,s:.81+.05*Math.sin(j),c:[1.11,1.23,.84]});
  }
  // Lift the pair of crowns behind the ears above the diagonal forks.
  plant(7.92,-4.79,{k:0,s:.92,growth:1.52,crown:1,c:[.76,.98,.51]});
  plant(9.35,-3.56,{k:0,s:.83,growth:1.71,crown:1,c:[1.02,1.18,.65]});
  // Keep a break in the high canopy over the approach to the opening.
  plant(-5.82,-2.47,{k:0,s:1.35,growth:1.35,crown:1,c:[.78,.88,.66]});
  plant(-4.2,-5.08,{k:0,s:1.02,crown:0,c:[.67,.71,.65]});
  // A clipped run of shrubs makes a low backdrop across the bend.
  for(let j=0;j<8;j++){
    plant(8.69+.06*j,-.17+.36*j,{k:2,s:.83+.046*Math.sin(j),c:[1.13,1.24,.72]});
    plant(9.12+.06*j,-.095+.36*j,{k:2,s:.92+.044*Math.cos(j),c:[1.16,1.28,.78]});
  }
  // Palms rise behind the rocks on the right of the photographed court.
  for(const [d,u,s] of [[12.24,2.34,.69],[13.21,3.12,.76],[13.5,5.52,.93],
      [12.66,6.75,.77],[15.34,4.91,.94],[15,6.17,.82]]){
    plant(d,u,{k:1,s,c:[.74,.82,.66]});
  }
  // Low cover in the gaps between the more widely spaced palms.
  for(let i=0;i<41;i++){
    const d=-4+i*.79;
    plant(d,7+.46*Math.sin(i**2),{k:2,s:d<10?.85+.24*Math.cos(i*2.7):1.95+.85*Math.cos(i*2.7),
      c:[.69,.79,.62]});
  }
  for(let i=0;i<24;i++){
    const d=-19.5+1.48*i;
    plant(d,-7.12-.62*Math.cos(i),{k:2,s:d> -4&&d<8?.87+.33*Math.sin(i*2.):2.19+.65*Math.sin(i*2.),
      c:[.81,.92,.73]});
  }
  for(const side of [-1,1]){
    for(const d of [-26,-21.4,-16.3,-11,-6.5,1.2,7,12.8,18.4]){
      const v=d+side*(.76+.85*Math.sin(2.49*d));
      const u=side*(width(v)+1.25+Math.abs(Math.sin(v)))+bend(v);
      const reach=side>0&&d===-6.5;
      plant(v,u,{k:0,s:reach?1.25:1.08+.29*Math.sin(v),growth:reach?1.42:1.16,
        crown:d>11||Math.sin(v*2)>.35?1:0,c:[.58,.65,.63]});
    }
    for(let i=0;i<100;i++){
      const d=begin+.47*i;
      if(i%3===1)plant(d,bend(d)+side*(width(d)+2.42+Math.sin(d*.4)),
        {k:2,s:1.1+.38*Math.sin(d*.77),c:[.78,.92,.85]});
      plant(d,bend(d)+side*(width(d)+.69+.15*Math.sin(i)),
        {k:2,s:.45+.19*Math.cos(2*d),c:[1.18,1.12,.88]});
    }
  }
  // Low shrubs beyond the mesh break the roofline into small glimpses.
  for(let j=0;j<10;j++)plant(.5+j*1.05,-8.7-.52*Math.cos(j),
    {k:2,s:2.86+.66*Math.cos(j*2),c:[.68,.85,.72]});
  // Do not allow outer shrubs to project through the roadside wall.
  for(const t of items)if(t.k===2&&t.x>105&&t.x<107.6&&t.z>Z-6&&t.z<Z+29){
    t.x=Math.max(106.95,t.x);
    t.s=Math.min(t.s,1);
  }
  brickPlants(items);
  for(const t of items)if(t.k<=2&&onLink(t.x,t.z,.64)){
    if(t.z< -533)t.x=122.71;
    else if(t.z< -515)t.x-=2.24;
    else if(t.z< -380)t.x+=2.5;
    else if(t.z< -373)t.z-=3.6;
    else if(t.z< -331)t.z-=3.43;
    else t.x+=3.42;
  }
}
const up=[0,1,0];
const uv=[[0,0],[0,1],[1,1],[1,0]];
// Looking south, a high fork enters the portrait above the shell and
// crosses over the pale path. Use the folded leaf atlas after the villa
// materials have loaded, keeping the mottled shadow as the rider passes.
export function parkCanopy(W,compact){
  parkBoughs(W,compact);
  const r=W.rng(45081),bark=W.lin('#665544');
  const {root,woodPath,branch,spray}=gardenShoot({...W,x:X+2.47,z:Z-5.82,dx:1,dz:0},r);
  const leaves=['#465a32','#657935','#819441','#859846','#b0b54c'].map(W.lin);
  const fork=woodPath(root(0,0),bark,[
    [0,0,0,.163],[-.08,2.13,.11,.141],[-.55,3.12,1.17,.136],
    [-1.16,4.36,2.59,.088],[-1.81,4.95,4.32,.061],
    [-2.34,5.32,5.83,.041],[-3.87,5.53,7.81,.011]
  ],8,4);
  const arms=compact?9:15;
  for(let i=0;i<arms;i++){
    const t=(i+.5)/arms,a=i*2.4,base=fork.getPoint(.56+t*.42);
    const joint=base.clone().add(new T.Vector3(.71*Math.cos(a),.35+.35*r(),.62*Math.sin(a)));
    const tip=joint.clone().add(new T.Vector3(1.17*Math.cos(a+.32),.1+.69*r(),.55+.64*Math.sin(a)));
    branch(base,joint,.043-.023*t,.019,bark,6);
    branch(joint,tip,.02,.006,bark);
    for(let j=0;j<9;j++){
      const p=joint.clone().lerp(tip,(j+1)/9),angle=a+j*2.4;
      const q=p.clone().add(new T.Vector3(.51*Math.cos(angle),-.14+.44*r(),.53*Math.sin(angle)));
      branch(p,q,.009,.002,bark,3);
      for(let k=0;k<7;k++){
        const az=k*2.4+angle,l=.28+.39*r();
        const end=q.clone().add(new T.Vector3(l*Math.cos(az),-.32+.57*r(),l*Math.sin(az)));
        spray(q,end,.16+.19*r(),r()*2.7-1.35,leaves[Math.floor(r()*5)],.69+.47*r(),true);
      }
    }
  }
}

export function parkWalk(W){
  const {ground,lin,rng,mats,walls}=W,random=rng(4545);
  const sources=[],receivers=new Map();
  const buf=(name,x,z)=>{
    const b=W.buf(name,x,z);
    if(name!=='walkLens')receivers.set(b,name);
    return b;
  };
  animals({...W,buf},X,Z);
  if(mats){
    mats.parkStone=mats.kerb.clone();
    mats.parkStone.roughness=.95;
    mats.qianseLeaves=mats.white.clone();
    mats.walkPlaster=mats.plain.clone();
    mats.walkPlaster.onBeforeCompile=mats.plain.onBeforeCompile;
    mats.walkPlaster.customProgramCacheKey=mats.plain.customProgramCacheKey;
    mats.walkIron=mats.metal.clone();
    const texture=parkAggregate(rng);
    parkFinish(mats.parkStone,texture,parkCentre,true);
    parkFinish(mats.walkPlaster,texture,parkCentre);
  }
  const floor=(d,u,h=.095)=>[X-u,ground(X-u,Z+d)+h,Z+d];
  const part=(name,p,c,n=up)=>buf(name,p[0][0],p[0][2]).quad(...p,n,uv,lin(c));
  const point=(d,offset,h)=>floor(d,bend(d)+warped(d,offset),h);
  const edge=(d,side,o,h)=>floor(d,bend(d)+edgeOffset(d,side)+o*side,h);
  const limit=(d,u)=>T.MathUtils.clamp(u,-span(d,-1),span(d,1));
  const flag=(d,l,h)=>point(d,limit(d,l),h);
  // Keep the mortar close to the ground triangle beneath each stone.
  // A single chord across the plaza rises above the pavers on this slope.
  const stone=['#b59781','#c3aa99','#bfa793','#b79d89','#b49a83','#ac9580'];
  // The walk widens into a continuous pale centre with square stone
  // flags to either side. Clip the last flag at the curved drainage slot.
  const flags=['#999387','#948b80','#998f86','#96968e','#a1998d'];
  function shade([x,,z]){
    const d=z-Z,u=X-x-bend(d);
    const distance=Math.min(u-edgeOffset(d,-1),edgeOffset(d,1)-u);
    const edge=.59+.41*T.MathUtils.smoothstep(distance,0,.6);
    // Soft light between overlapping crowns, mottled in the open centre.
    const gap=.5+.21*Math.sin(x*2.25+z*3.3)+.16*Math.sin(z*1.7-x*1.37)+
      .12*Math.cos(x*10+z*5.8)+.09*Math.cos(z*13-x*7.4);
    return edge*(.8+.42*T.MathUtils.smoothstep(gap,.17,.82));
  }
  for(let i=0;i<300;i++){
    const a=begin+i*.16,b=a+.16;
    const court=a>=-7.16&&a<10.1;
    const slab=(left,right,h,c,gap,joint,clip=flag,seam=.003)=>{
      const v=a+gap,w=b-joint;
      const p=[clip(v,left+seam,h),clip(v,right-seam,h),clip(w,right-seam,h),clip(w,left+seam,h)];
      const mesh=buf('parkStone',p[0][0],p[0][2]);
      mesh.quad(...p,up,court?flagUV[i%2]:p.map(([x,,z])=>[x*1.4,z*1.4]),lin(c),undefined,p.map(shade));
    };
    // Unlike the jointless centre strip, the grey flags form a square
    // grid. Trim the edge stones against the bend instead of stretching
    // them around it. Each stone has two rows following the terrain.
    if(court)for(const side of [-1,1]){
      const inner=d=>bend(d)+warped(d,side*.96),outer=d=>bend(d)+edgeOffset(d,side);
      const clip=(d,l,h)=>floor(d,side*T.MathUtils.clamp(side*l,side*inner(d),side*outer(d)),h);
      const bounds=[inner(a),inner(b),outer(a),outer(b)];
      const block=Math.floor(i/2);
      const boundary=j=>j*.329+.013*Math.sin(12.43*block+4.78*j);
      for(let j=Math.floor(Math.min(...bounds)/.329)-1;j<=Math.ceil(Math.max(...bounds)/.329);j++){
        const l=boundary(j),r=boundary(j+1);
        if(l>=Math.max(...bounds)||r<=Math.min(...bounds))continue;
        const id=Math.floor(100*Math.abs(Math.sin(block*12.49+j*4.71)))%flags.length;
        slab(l,r,.095+id*.002,flags[id],i%2?0:.005,i%2?.005:0,clip,.005);
      }
    }
    const n=court?24:14;
    for(let j=0;j<n;j++){
      const f=k=>court?(k-12)*.48:(k-7)*1.06/7;
      const l=f(j),r=f(j+1);
      if(l>=Math.max(span(a,1),span(b,1))||r<=-Math.max(span(a,-1),span(b,-1)))continue;
      const paving=(d,l)=>flag(d,l,.083);
      part('walkPlaster',[paving(a,l),paving(a,r),paving(b,r),paving(b,l)],court?'#6c6758':'#504a42');
      if(court){
        if(j>=10&&j<14){
          const p=[flag(a,l,.099),flag(a,r,.099),flag(b,r,.099),flag(b,l,.099)];
          buf('parkStone',X,Z).quad(...p,up,p.map(([x,,z])=>[x*.97,z*.97]),lin('#e3cbb7'),undefined,p.map(shade));
          if(j===10||j===13){
            const sign=j===10?-1:1;
            const edge=(d,o,h)=>point(d,sign*(.96-o),h);
            const band=(a0,h,b0,H,tint)=>part('walkPlaster',
              [edge(a,a0,h),edge(a,b0,H),edge(b,b0,H),edge(b,a0,h)],tint);
            band(-.018,.101,0,.123,'#75604b');
            band(0,.123,.05,.128,'#ccaf91');
            band(.05,.128,.071,.10,'#aa8c70');
          }
        }
      }else{
        const paint=(j===2||j===11)&&i%2?'#8a978b':stone[Math.floor(random()*6)];
        slab(l,r,.097+.002*random(),paint,.003,.003);
      }
    }
    for(const side of [-1,1]){
      // End the channel where a pad reaches the edge of the walk.
      if(side===1){
        const p=parkCourtEdge((a+b)/2,side);
        if(onShadePad(...p,.12)||onOutlet(...p,.12))continue;
      }
      const strip=(l,r,h,c,m='walkPlaster')=>part(m,[edge(a,side,l,h),edge(a,side,r,h),edge(b,side,r,h),edge(b,side,l,h)],c);
      if(side===1&&a>=-6.99&&a<-.1){
        // The channel stops at the exposed clay edge in Photo 4.
        const q=(d,o,h)=>edge(d,1,o,h);
        const panel=(l,r,h,H,c)=>part('walkPlaster',[q(a,l,h),q(a,r,H),q(b,r,H),q(b,l,h)],c);
        panel(-.003,.038,.098,.097,'#a19182');
        panel(.038,.039,.097,.031,'#756656');
        panel(.039,.17,.032,.025,'#bb8562');
        panel(.17,.51,.025,.008,'#b78460');
        continue;
      }
      strip(0,.31,.09,'#a2927b');
      strip(.04,.215,.099,'#463e37','walkIron');
      for(let k=0;k<4;k++){
        const v=a+.04*k;
        part('walkIron',[edge(v,side,.044,.104),edge(v,side,.211,.104),
          edge(v+.023,side,.211,.104),edge(v+.023,side,.044,.104)],'#806a57');
      }
      part('walkPlaster',[edge(a,side,.31,.091),edge(a,side,.31,-.08),
        edge(b,side,.31,-.08),edge(b,side,.31,.091)],'#988572',[-side,0,0]);
    }
  }
  for(const line of links){
    const row=(i,v,h)=>{
      const [x,z]=line[i],a=line[i-1]||line[0],b=line[i+1]||line[i];
      let dx=b[0]-a[0],dz=b[1]-a[1];
      // Match the transverse rows of the court and the brick walk. The
      // incoming path narrows into the angled northern turn of the loop.
      if(!i&&line!==branch){dx=0;dz=1}
      else if(line===approach){dx=-dx;dz=-dz}
      else if(line===middle&&i===line.length-1){
        dx=northRoute[turn+1][0]-northRoute[turn-1][0];
        dz=northRoute[turn+1][1]-northRoute[turn-1][1];
        v*=.81/1.06;
      }
      const k=v/Math.hypot(dx,dz),X0=x-k*dz,Z0=z+k*dx;
      return [X0,ground(X0,Z0)+parkLift(X0,Z0)+h,Z0];
    };
    for(let i=1;i<line.length;i++)for(let j=0;j<7;j++){
      const l=2.12*(j/7-.5),r=l+2.12/7;
      const tile=[row(i-1,l,0),row(i-1,r,0),row(i,r,0),row(i,l,0)];
      const color=(j===1||j===5)&&i%2?'#8a978b':stone[Math.floor(random()*6)];
      buf('parkStone',...line[i]).quad(...tile,up,uv,lin(color),undefined,[.69,.81,.9,.92]);
      if(j===0||j===6){
        const v=j===0?l:r;
        part('walkPlaster',[row(i-1,v,0),row(i-1,v,-.33),row(i,v,-.33),row(i,v,0)],'#867966',[0,0,1]);
      }
    }
  }
  const disc=(model,w,l)=>{
    const {u,d}=model;
    const mesh=buf('walkPlaster',X-u,Z+d);
    // Extend the same green pad around the brow and front toes in Photo 4
    // and as far as the slide exit in the reverse view.
    const rim=Array.from({length:48},(_,k)=>{
      const t=Math.PI*k/24,a=l*Math.cos(t),b=w*Math.sin(t),A=a*a+b*b;
      const extent=(D,U,r)=>{
        const B=a*D+b*U,C=D*D+U*U-r*r;
        return B*B>A*C?(Math.sqrt(B*B-A*C)-B)/A:0;
      };
      const m=u>0?Math.max(1,extent(1.66,1.04,1.39),
        extent(Z+d-outlet.z,outlet.x-X+u,outlet.r)):1;
      return [m*a,m*b];
    });
    for(let j=0;j<10;j++)for(let i=0;i<48;i++){
      const v=(k,r)=>{
        const [a,b]=rim[k%48];
        return floor(d+r*a/10,u+r*b/10,.129);
      };
      const p=[v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)];
      const shadow=p.map(q=>{
        return shade(q)*castContact(model,X-q[0]-u,q[2]-Z-d);
      });
      mesh.quad(...p,up,uv,lin(j===9?'#778a73':'#809680'),undefined,shadow);
      if(u>0&&j===9&&p.slice(2).some(([x,,z])=>onOutlet(x,z,.18))){
        const low=([x,h,z])=>[x,h-.187,z];
        const t=(i+.5)*Math.PI/24;
        mesh.quad(p[2],p[3],low(p[3]),low(p[2]),[-Math.sin(t),0,Math.cos(t)],uv,lin('#536351'));
      }
    }
  };
  disc(tortoise,2.44,2.94);disc(rabbit,1.61,1.85);
  // Small recessed spotlights sit flush with the front lip of each pad.
  // Offset them to one side so the faces still have a shaded cheek.
  for(const [u,d] of [[1.31,.06],[-2.93,2.39]]){
    sources.push(floor(d,u,.15));
    const rim=(i,r,h)=>floor(d+r*Math.cos(i*Math.PI/6),u+r*Math.sin(i*Math.PI/6),h);
    for(let i=0;i<12;i++){
      part('walkIron',[rim(i,.082,.134),rim(i+1,.082,.134),
        rim(i+1,.056,.142),rim(i,.056,.142)],'#726655');
      if(i%2===0)part('walkLens',[rim(i,.056,.141),rim(i+1,.056,.141),
        rim(i+2,.056,.141),rim(i,0,.141)],'#e6daca');
    }
  }
  // Rough courses in the retaining wall, with a thin coping.
  for(let j=0;j<4;j++)for(let i=0;i<19;i++){
    const d=-4+.69*i+(j%2)*.34,u=-6.41;
    const h=j===3?1.08:j*.36-.05,r=j===3?.45:.36;
    const a=d+.006,b=d+.684;
    const c=j===3?'#928673':['#74695c','#686659','#827567'][i%3];
    for(const s of [-1,1]){
      const x=s<0?a:b;
      part('walkPlaster',[floor(x,u-.5*r,h),floor(x,u+.5*r,h),
        floor(x,u+.5*r,h+.365),floor(x,u-.5*r,h+.365)],c,[0,0,s]);
      const z=u+s*r*.5;
      part('walkPlaster',[floor(a,z,h),floor(b,z,h),floor(b,z,h+.365),floor(a,z,h+.365)],c,[-s,0,0]);
    }
    part('walkPlaster',[floor(a,u-.23,h+.366),floor(b,u-.23,h+.366),
      floor(b,u+.23,h+.366),floor(a,u+.23,h+.366)],c);
  }
  walls.push([X+6.41,Z-4,X+6.41,Z+9.4]);
  // Low ribbed garden lights and arching strap leaves along the drain.
  if(mats){
    const lamp=mats.walkLens=new T.MeshStandardMaterial({vertexColors:true,emissive:0xffd79b});
    W.night.push([lamp,1.86,.06]);
  }
  const lights=Array.from({length:11},(_,j)=>{
    const d=-24+j*4.1,s=j%3===0?-1:1;
    // Stay on the garden side of the retaining wall beside the rabbit.
    const u=Math.max(-5.85,bend(d)+s*(width(d)+.56));
    return [d,onOutlet(X-u,Z+d,.23)?u+.91:u];
  });
  for(const [d,u] of lights){
    sources.push(floor(d,u,.70));
    const b=buf('walkIron',X-u,Z+d);
    for(let k=0;k<10;k++){
      const a=k*Math.PI/5,t=a+Math.PI/5;
      const p=(a,y,r=.063)=>floor(d+r*Math.cos(a),u+r*Math.sin(a),y);
      const n=[-Math.sin(a+.314),0,Math.cos(a+.314)];
      b.quad(p(a,-.1),p(t,-.1),p(t,.61),p(a,.61),n,uv,lin('#333932'));
      part('walkLens',[p(a,.61),p(t,.61),p(t,.79),p(a,.79)],'#dbbd8e',n);
      for(let h=0;h<=5;h++){
        const y=.61+h*.035;
        b.quad(p(a,y,.078),p(t,y,.078),p(t,y+.019,.078),p(a,y+.019,.078),n,uv,lin('#313833'));
      }
      part('walkIron',[p(a,.805,.078),p(t,.805,.078),p(t,.831,.012),p(a,.831,.012)],'#394038');
    }
  }
  // Dry leaves gather against the curb, with a few over the walk itself.
  const litter=rng(9407),leaf=buf('qianseLeaves',X,Z);
  for(let i=0;i<110;i++){
    const d=-5+litter()*13,s=i%2?1:-1;
    const u=bend(d)+warped(d,s*(.79-litter()**2*.79));
    fallenLeaf(leaf,(u,d,h)=>floor(d,u,h),u,d,.103,.035+litter()**2*.077,
      litter()*Math.PI*2,lin(['#bb9a47','#85663b','#6d7240','#b9aa42'][i%4]),litter()*.31-.155);
  }
  // Small flecks across the more distant stretches of paving.
  for(let i=0;i<332;i++){
    const d=begin+random()*(end-begin),a=random()*Math.PI*2;
    const u=bend(d)+edgeOffset(d,i%2?1:-1)*(1-random()**2);
    const X0=.04+random()*.071;
    const p=(l,r,h)=>floor(d+Math.cos(a)*l-Math.sin(a)*r,u+Math.sin(a)*l+Math.cos(a)*r,h);
    const color=lin(['#a67a39','#766229','#7b532c','#d1974b'][i%4]);
    if(onShadePad(X-u,Z+d,.07)||onOutlet(X-u,Z+d,.07))continue;
    buf('qianseLeaves',X-u,Z+d).quad(p(-X0,0,.116),p(0,-.026,.104),p(X0*.62,0,.109),p(0,.024,.104),
      up,uv,color,undefined,[.91,.62,1,.86]);
  }
  for(let i=0;i<430;i++){
    const d=begin+random()*(end-begin),s=i%2?1:-1,u=bend(d)+s*(width(d)+.51+random()*.8);
    const tall=i%16===0,L=tall?.92:.45;
    const skip=onShadePad(X-u,Z+d,.57)||onOutlet(X-u,Z+d,.58),A=buf('qianseLeaves',X-u,Z+d);
    for(let j=0;j<12;j++){
      const a=j*2.4+d,x=Math.cos(a),z=Math.sin(a),l=L*(.65+random()*.6);
      const w=tall?.038:.015,h=l*(.59+random()*.46);
      if(skip)continue;
      // A tapered strip with an arched spine. Cutting each leaf across
      // its width avoids filling the space underneath its curled tip.
      const blade=(t,side)=>{
        const f=t*l*.49,b=side*w*(.14+.86*Math.sin(t*2.87));
        return floor(d+x*f-z*b,u+z*f+x*b,h*(1.65*t-.88*t*t+.11*Math.sin(t*Math.PI)));
      };
      const tone=lin(tall?['#759540','#607438','#93a349'][j%3]:['#4a643e','#496037','#3b5233'][j%3]);
      for(let n=0;n<3;n++){
        const t=n/3,q=(n+1)/3;
        A.quad(blade(t,-1),blade(t,1),blade(q,1),blade(q,-1),[-z*.67,.73,x*.67],
          uv,tone,undefined,[.18+t,.12+.73*t,.12+.73*q,.18+q]);
      }
    }
  }
  brickWalk({...W,buf},sources);
  parkBackdrop({floor,buf,lin,rng,walls});
  parkVerge({floor,margin:d=>bend(d)+edgeOffset(d,1),lin,rng,buf});
  for(const b of receivers.keys())bakeGardenLight(b,sources);
  if(mats)for(const name of new Set(receivers.values()))
    gardenReceiver(mats[name],W.night,name==='walkIron'?.34:.93);
}
