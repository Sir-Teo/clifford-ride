// 湖景居. The white tiled piers, shallow entrance roofs, smoked panels
// and paired lanterns follow the ground photographs. Individual garden
// alterations, planting and the precise position of each gate are inferred.
import * as T from './lib/three.module.min.js';
import {hujingPoint} from './hujing-site.js';
import {spatialHash} from './navigation.js';

const door=8.22,wall=9.55,half=.93,apron=.07;
const white='#eeeae1',cool='#e1e1dc',stone='#bcb8a9',bronze='#3b3935',shade='#736e64';
const gridCache=new WeakMap();
const mix=(a,b,t)=>a+(b-a)*t;
const at=(s,ground,u,v)=>ground(...hujingPoint(s,u,v));

const gateLine=s=>s.road===647?9.32:wall;
const limit=(s,u)=>s.kerb(u)-(s.road===647?2.1:0);
export const hujingGate=s=>({v:gateLine(s),half,reach:limit(s,0)});

// Level threshold, short ramp or flight, then a flared join to the kerb.
// On steps the wheels follow the line through the nosings. Each side of
// the final joint reaches the elevation of the concrete it abuts.
function access(s,ground){
  const lip=s.road===647?.26:.13;
  const left=limit(s,-half),right=limit(s,half);
  const tight=s.road===647;
  const start=door+(tight?.08:.43),end=Math.min(left,right)-(tight?.085:.54);
  const ends=[at(s,ground,-half,left)+lip,at(s,ground,half,right)+lip];
  const startY=s.base+.008;
  const grade=v=>Math.max(at(s,ground,-half,v),at(s,ground,half,v))+.105;
  const endY=Math.max(grade(end),...ends);
  const rise=endY-startY,run=end-start;
  const steps=Math.abs(rise)>.12*run?Math.ceil(Math.abs(rise)/.168):0;
  const surface=(u,v)=>{
    if(v<=start)return startY;
    if(v<=end)return startY+rise*(v-start)/run;
    const t=(u+half)/(2*half),d=v-end;
    // Diagonal from the left of the landing to the right kerb.
    if(d<=t*(right-end))return endY+(ends[1]-endY)*d/(right-end);
    return mix(endY,ends[1],t)+(ends[0]-endY)*(d-t*(right-end))/(left-end);
  };
  return {s,start,end,steps,surface};
}

function paths(sites,ground){
  const cache=gridCache.get(sites);
  if(cache?.ground===ground)return cache;
  const grid=spatialHash(12),entries=[];
  for(const s of sites){
    const entry=access(s,ground);
    entries.push(entry);
    const a=s.width/2;
    const corners=[-a,a].flatMap(u=>[door,s.kerb(u)].map(v=>hujingPoint(s,u,v)));
    const xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1]);
    grid.put(Math.min(...xs)-.01,Math.min(...zs)-.01,Math.max(...xs)+.01,Math.max(...zs)+.01,entry);
  }
  const value={grid,entries,ground};
  gridCache.set(sites,value);
  return value;
}

export function hujingLift(x,z,sites,ground){
  if(!sites?.length)return 0;
  for(const {s,surface} of paths(sites,ground).grid.get(x,z)){
    const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(Math.abs(u)>s.width/2+1e-6||v<door-1e-6||v>limit(s,u)+1e-6)continue;
    if(Math.abs(u)<=half+1e-6)return Math.max(0,surface(u,v)-ground(x,z));
    if(v>=gateLine(s))return apron;
  }
  return 0;
}

// Work in the same local frame as the building. U increases east for
// both sides. V points towards the road. Heights are absolute.
function kit({ground,buf,lin,walls,rng,mats},entry){
  const {s}=entry;
  const grade=(u,v)=>at(s,ground,u,v);
  const point=([u,y,v])=>{const [x,z]=hujingPoint(s,u,v);return [x,y,z]};
  const collision=(u,v,U,V)=>walls.push([...hujingPoint(s,u,v),...hujingPoint(s,U,V)]);
  const random=rng(s.seed+181);
  const batch={};
  const palette=new Map();
  const quad=(m,p,c,uv)=>{
    const [a,b,q,d]=p.map(point);
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,l=Math.hypot(nx,ny,nz);
    if(l<1e-9)return;
    if(m==='plain'&&(c===white||c===cool)&&mats.hujingTile)m='hujingTile';
    const B=batch[m]??=buf(m,s.x,s.z);
    const scale=m==='hujingTile'?1/3.2:.52;
    const u=Math.hypot(x,y,z)*scale,v=Math.hypot(X,Y,Z)*scale;
    const N=ny<0&&(m==='pave'||m==='lane')?-l:l;
    if(!palette.has(c))palette.set(c,lin(c));
    B.quad(a,b,q,d,[nx/N,ny/N,nz/N],uv??[[0,0],[u,0],[u,v],[0,v]],palette.get(c));
  };
  function face(u,U,v,y,Y,c,m='plain',uv){
    quad(m,[[u,y,v],[U,y,v],[U,Y,v],[u,Y,v]],c,uv);
  }
  // Restrict the box to exposed surfaces. A freestanding cap needs
  // returns, but the wall below it meets piers at both ends.
  function solid(u,v,y,w,d,h,c,ends=true,m='plain'){
    const l=u-w/2,r=u+w/2,a=v-d/2,b=v+d/2,Y=y+h;
    face(l,r,b,y,Y,c,m);
    face(r,l,a,y,Y,c,m);
    if(ends){
      for(const i of [r,l])quad(m,[[i,y,a],[i,y,b],[i,Y,b],[i,Y,a]],c);
    }
    quad(m,[[l,Y,a],[l,Y,b],[r,Y,b],[r,Y,a]],c);
  }
  return {...entry,grade,quad,solid,face,collision,random,screen:mats.yueGuard?'yueGuard':'metal'};
}

function driveway({s,grade,quad,steps,start,end,surface},compact=false){
  const gate=gateLine(s),a=s.width/2;
  // Unmarked concrete verge. Avoid a second surface below the stair.
  for(const sign of [-1,1]){
    const n=Math.ceil((a-half)/3.35);
    const corner=(i,outer)=>{
      const u=sign*mix(half,a,i/n),v=outer?limit(s,u):gate;
      return [u,grade(u,v)+apron,v];
    };
    for(let i=0;i<n;i++){
      const p=[corner(i,false),corner(i,true),corner(i+1,true),corner(i+1,false)];
      quad('lane',p,'#c7c4be',p.map(([u,,v])=>[u*.29,v*.29]));
      if(i===n-1&&(sign>0?s.last:s.first)){
        const foot=([u,y,v])=>[u,y-.36,v];
        quad('plain',[foot(p[2]),foot(p[3]),p[3],p[2]],stone);
      }
    }
  }
  const foot=([u,y,v])=>[u,Math.min(grade(u,v),y)-.21,v];
  const returnWall=(p,q)=>quad('plain',[foot(p),foot(q),q,p],stone);
  function tread(v,V,h,H,c,join=false){
    const edge=u=>[u,join?surface(u,limit(s,u)):H,join?limit(s,u):V];
    const p=[[-half,h,v],edge(-half),edge(half),[half,h,v]];
    quad('pave',p,c,p.map(([u,,v])=>[u*.61,v*.61]));
    if(!compact){returnWall(p[0],p[1]);returnWall(p[2],p[3])}
    if(join)returnWall(p[1],p[2]);
    return p;
  }
  if(compact)steps=0;
  const startY=surface(0,start),endY=surface(0,end);
  const sill=tread(door,start,startY,startY,'#beb9ad');
  if(!steps)tread(start,end,startY,endY,'#d5cdbc');
  for(let i=0;i<steps;i++){
    const v=mix(start,end,i/steps),V=mix(start,end,(i+1)/steps);
    const h=surface(0,v),H=surface(0,V),top=Math.max(h,H),lip=H>h?v:V;
    tread(v,V,top,top,'#e0d5bf');
    quad('plain',[[-half,h,lip],[half,h,lip],[half,H,lip],[-half,H,lip]],'#a8a093');
  }
  const kerb=tread(end,0,endY,0,'#b4b0a3',true);
  // The compact wall meets the exposed landing at 8.22 m. Keep all
  // four upper corners per side but join the buried edge in one span.
  if(compact)for(const [i,j] of [[0,1],[3,2]]){
    const a=sill[i],b=sill[j],c=kerb[i],d=kerb[j];
    const y=Math.min(...[a,b,c,d].map(p=>foot(p)[1]));
    const base=[a[0],y,a[2]],toe=[d[0],y,d[2]];
    const panel=p=>{
      if(a[0]*s.side>0)p=[p[0],p[3],p[2],p[1]];
      quad('plain',p,stone,p.map(([,h,v])=>[v*.52,h*.52]));
    };
    panel([toe,b,a,base]);
    panel([toe,d,c,b]);
  }
}

function entrance({s,grade,solid,face,quad,collision,surface}){
  const g=gateLine(s),lo=Math.min(grade(-1,g),grade(1,g))-.32;
  const y=Math.max(surface(0,g)+2.36,s.base+2.34);
  for(const sign of [-1,1]){
    const u=sign*1.16;
    solid(u,g,lo,.46,.53,y-lo,white);
    solid(u,g,y-.25,.54,.61,.084,stone);
    // The paired plaques carry the estate name, not guessed addresses.
    const uv=s.side>0?[[0,0],[1,0],[1,1],[0,1]]:[[1,0],[0,0],[0,1],[1,1]];
    face(u-.155,u+.155,g+.273,y-1.01,y-.815,white,'hujingPlaque',uv);
    // Boxed dark wall lights sit proud of the plaque, under the cap.
    const h=y-.74;
    solid(u,g+.32,h,.137,.119,.24,bronze,true,'metal');
    face(u-.047,u+.047,g+.383,h+.029,h+.2,'#ffe3ae','white');
    face(u-.098,u+.098,g+.387,h+.202,h+.247,bronze,'metal');
    // Each narrow metal leaf folds against the side of the entry.
    const U=sign*.905,V=g-.84;
    quad('walkupIron',[[U,surface(U,V)+.085,V],[U,surface(U,g)+.085,g],
      [U,s.base+1.85,g],[U,s.base+1.85,V]],bronze,[[0,0],[1,0],[1,1],[0,1]]);
    collision(U,V,U,g);
  }
  const rear=door+.01,front=g+.3;
  solid(0,(rear+front)/2,y,2.89,front-rear,.439,cool);
  solid(0,(rear+front)/2,y+.439,3.02,front-rear+.11,.089,stone);
  face(-1.445,1.445,front+.006,y+.36,y+.394,shade);
  quad('plain',[[-1.445,y,rear],[1.445,y,rear],[1.445,y,front],[-1.445,y,front]],stone);
}

function fence({s,grade,quad,face,solid,collision,random,screen},side,plants){
  const g=gateLine(s),a=s.width/2;
  const count=Math.round((a-1.39)/4.6),end=side<0?s.first:s.last;
  const split=i=>side*mix(1.39,a,i/count);
  const capAt=u=>Math.max(grade(u,g)+1.18,s.base+.76);
  const fine=random(),glass=fine>.24;
  const tint=['#62736d','#758780','#596964','#859990'][Math.floor(random()*4)];
  for(let i=0;i<count;i++){
    const u=split(i),U=split(i+1),w=Math.abs(U-u);
    const y=capAt(u),Y=capAt(U),v=g+.09;
    const bottom=Math.min(grade(u,g),grade(U,g))-.36;
    quad('plain',[[u,bottom,v],[U,bottom,v],[U,Y,v],[u,y,v]],cool);
    quad('plain',[[U,bottom,g-.09],[u,bottom,g-.09],[u,y,g-.09],[U,Y,g-.09]],cool);
    quad('plain',[[u,y-.034,g+.13],[U,Y-.034,g+.13],[U,Y+.058,g+.13],[u,y+.058,g+.13]],stone);
    quad('white',[[u,y+.058,g-.13],[U,Y+.058,g-.13],[U,Y+.058,g+.13],[u,y+.058,g+.13]],white);
    const h=glass?.72:.89;
    const panel=(d,H,V)=>[[u,y+d,V],[U,Y+d,V],[U,Y+H,V],[u,y+H,V]];
    quad(glass?(fine>.82?'metal':screen):'walkupIron',panel(.055,h,g),glass?tint:bronze,
      [[0,0],[w,0],[w,1],[0,1]]);
    quad('metal',panel(h,h+.045,g+.021),glass?'#acb8b0':bronze);
    if(glass)for(let j=1;j<=3;j++){
      const k=j/4,x=mix(u,U,k),b=mix(y,Y,k);
      face(x-.017,x+.017,g+.013,b+.058,b+h,'#afbab3','metal');
    }
    if(i<count-1||end||side>0){
      const x=end&&i===count-1?U-.18*side:U;
      solid(x,g,bottom,.34,.34,Y+h+.064-bottom,white);
      solid(x,g,Y+h+.064,.43,.43,.09,stone);
    }
    // Planting stays in the private strip, clear of the loggias and
    // the metal leaves that fold inwards beside each threshold.
    const k=.27+random()*.28,local=mix(u,U,k),d=g-.556;
    // A low trough supports the garden plants above the stone plinth.
    const rear=g-.91;
    quad('plain',[[u,bottom,rear],[U,bottom,rear],[U,Y-.22,rear],[u,y-.22,rear]],stone);
    quad('plain',[[u,y-.22,rear],[U,Y-.22,rear],[U,Y-.22,g-.14],[u,y-.22,g-.14]],'#806c52');
    const [x,z]=hujingPoint(s,local,d);
    const flower=random()<.18;
    plants.push({x,z,y:mix(y,Y,k)-.24,k:2,s:.35+random()*.11,
      c:flower?[2.51,.54,.78]:[1.1,1.31,.8]});
    if(random()<.58){
      const m=mix(u,U,.77),[X,Z]=hujingPoint(s,m,d);
      plants.push({x:X,z:Z,y:mix(y,Y,.77)-.28,k:2,s:.4,c:[1.29,1.48,.66]});
    }
    if(fine>.82){
      // A subset of the ground-floor gardens has an added sun screen.
      const H=s.base+2.69;
      quad('metal',[[u,y+h+.046,g],[U,Y+h+.046,g],[U,H,g],[u,H,g]],'#535957');
      quad('metal',[[u,H,g],[U,H,g],[U,H+.09,8.24],[u,H+.09,8.24]],'#91a398');
      face(u,U,g+.033,H-.058,H+.047,'#563e33','metal');
    }
  }
  collision(side*half,g,side*a,g);
  if(!end&&side<0)return;
  // A tall opaque end wall slopes down to the outer garden pier.
  const u=side*(a-(end?.104:0)),h=capAt(u)+.87;
  const rear=4.05,H=Math.max(h+.77,s.base+2.67);
  const section=(v,V,y,Y)=>{
    const left=grade(u,v)-.34,right=grade(u,V)-.34;
    for(const x of [u-.1,u+.1])quad('plain',[[x,left,v],[x,right,V],[x,Y,V],[x,y,v]],cool);
    quad('white',[[u-.1,y,v],[u+.1,y,v],[u+.1,Y,V],[u-.1,Y,V]],stone);
  };
  section(rear,g-.97,H,H);
  section(g-.97,g,H,h);
  collision(u,rear,u,g);

  // From 祈福大道 a single-storey wall closes the bottom of the slot.
  // Build it once from the south half, leaving both rear façades open
  // to the sky. The two halves need not have the same ground elevation.
  if(end&&s.side>0){
    const d=-3.5,top=Math.max(grade(u,0),grade(u,d))+3.05;
    for(const x of [u-.095,u+.095]){
      quad('plain',[[x,grade(x,d)-.24,d],[x,grade(x,0)-.24,0],[x,top,0],[x,top,d]],cool);
      quad('white',[[x,top,d],[x,top,0],[x,top+.067,0],[x,top+.067,d]],stone);
    }
    quad('white',[[u-.095,top+.067,d],[u-.095,top+.067,0],[u+.095,top+.067,0],[u+.095,top+.067,d]],stone);
    collision(u,d,u,0);
  }
}

// Compact streets share the apron limits and walk profile with the full
// entrances. A ramp through the stair nosings matches the wheel surface.
export function hujingAprons(env,sites){
  if(!sites?.length)return;
  for(const e of paths(sites,env.ground).entries){
    if(env.roads[e.s.road]?.i!==e.s.road)continue;
    driveway(kit(env,e),true);
  }
}

export function makeHujingGardens(env,sites){
  if(!sites?.length)return [];
  const {mats,cv,tx}=env;
  const [c,g]=cv(192,120);
  g.fillStyle='#214b72';g.fillRect(0,0,192,120);
  g.strokeStyle='#d8e8e9';g.lineWidth=4;g.strokeRect(6,6,180,108);
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold 52px "Noto Sans CJK SC",sans-serif';
  g.fillStyle='white';g.fillText('湖景居',96,57);
  mats.hujingPlaque=new T.MeshStandardMaterial({map:tx(c),roughness:.47,side:T.DoubleSide});
  const plants=[];
  for(const entry of paths(sites,env.ground).entries){
    const local=kit(env,entry);
    driveway(local);
    entrance(local);
    for(const side of [-1,1])fence(local,side,plants);
  }
  return plants;
}

export {paths as hujingPaths};
