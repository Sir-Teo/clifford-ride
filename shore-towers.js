// Apartment entrances under the tower banks. See docs/shore-evidence.md.
// Use the same surveyed rings and inferred entrance edge in both profiles.
import {DoubleSide,MeshStandardMaterial,RepeatWrapping} from './lib/three.module.min.js';
import {parterreClear} from './horizon-pergola-plan.js';
import {atriumGarden} from './horizon-thirteen.js';
import {forkGarden} from './horizon-fork.js';
import {joinedCourt} from './horizon-join.js';
import {southPaths,southClears,southCourt} from './horizon-south.js';
import {eastOutline,eastHall,eastClears} from './horizon-east.js';
import {courtOutline,courtClears,towerCourt} from './horizon-courts.js';
import {horizonPortico,horizonApron,horizonGarden} from './horizon-west.js';
import {yihuBase} from './yihu-base.js';
import {oneTower} from './yihu-one.js';
import {lobbyIndex,lobbyPlates,lobbyLight,buildLobby} from './tower-entry.js';
import {roadIndex,spatialHash} from './navigation.js';

const front=(e,u,d)=>[e.x+u*e.dx-d*e.dz,e.z+u*e.dz+d*e.dx];
let clear=spatialHash(8);
export function onShoreWalk(x,z){
  return clear.get(x,z).some(e=>{
    const u=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
    if(e.south&&southClears(e,u,d))return true;
    if(e.east&&(eastClears(e,u,d)||e.stones&&parterreClear(x,z)))return true;
    if(e.court&&courtClears(e,u,d))return true;
    if(e.stair&&Math.abs(u-8.71)<1.55&&d>0&&d<6.8)return true;
    if(e.horizon)return d>0&&Math.abs(u)<5.98&&d<Math.max(3.7,e.apron+1.8);
    return d>0&&d<e.apron+.14&&Math.abs(u)<1.54;
  });
}

// The common tower landing ends at 5.45 m. On these deeper lawns the
// pedestrian pavement continues to the kerb. Stop at the nearer edge
// where the wall and kerb diverge. Clip the short aprons on bends.
export function shoreEntries({D,roads,ground,pts,inside,tops,towerTops,compact,entryFor}){
  let entries;
  if(compact){
    const entry=entryFor??lobbyIndex(D,roads,{ground,pts,inside});
    const byPoint=new Map(towerTops.filter(t=>t.st===2).map(t=>[t.p[0].join(','),t]));
    entries=[];
    for(let i=1124;i<=1153;i++){
      if(i>1137&&i<1142)continue;
      const b=D.buildings[i],p=pts(b[4]);
      const t=p.map(q=>byPoint.get(q.join(','))).find(t=>t?.name===b[3]&&t.floors===b[1]);
      if(!t||p.length!==t.p.length||!t.p.every(([x,z])=>p.some(([X,Z])=>X===x&&Z===z)))continue;
      const lobby=entry(i,t.p,t.lo);
      if(!lobby)continue;
      t.lobby=lobby;
      entries.push(t);
    }
  }else entries=tops.filter(t=>t.lobby&&(t.lake==='yihu'||t.lake==='tianhu'));
  const {nearRoad}=roadIndex(roads.filter(r=>[19,240,241,331,623].includes(r.i)));
  clear=spatialHash(8);
  for(const {lobby:e} of entries){
    {
      let d=e.depth;
      while(d<20&&[-1.38,0,1.38].every(u=>{
        const hit=nearRoad(...front(e,u,d+.08));
        return hit&&hit.e>.1;
      }))d+=.08;
      if(d<20)e.apron=e.apron>5.4?d:Math.min(d,e.apron);
    }
    if(e.horizon){
      e.outline=e.east?eastOutline(e,roads[241]):horizonApron(e,roads);
      if(e.south)e.paths=southPaths(e,roads[241]);
      if(e.north)e.court=courtOutline(e,roads[241]);
      if(e.name==='1座')e.stair=horizonApron(e,roads,true);
      const [x,z]=front(e,0,e.apron);
      const r=e.stones?46:e.north||e.east||e.south?30:12;
      clear.put(Math.min(x,e.x)-r,Math.min(z,e.z)-r,Math.max(x,e.x)+r,Math.max(z,e.z)+r,e);
      continue;
    }
    const [x,z]=front(e,0,e.apron);
    clear.put(Math.min(x,e.x)-2,Math.min(z,e.z)-2,Math.max(x,e.x)+2,Math.max(z,e.z)+2,e);
  }
  return entries;
}

// Small limestone and grey facing blocks, with the occasional darker
// slab and recessed grey mortar as in the two photographed tower bases.
function stone({cv,tx,rng,mats}){
  const [canvas,g]=cv(256,256),r=rng(1148);
  g.fillStyle='#908577';g.fillRect(0,0,256,256);
  for(let j=0;j<10;j++){
    let x=0;
    while(x<256){
      const w=Math.min(256-x,21+Math.floor(r()*38));
      g.fillStyle=['#cabca8','#cab9a1','#ada79c','#dacbae','#e2d3bc','#aca293','#d1cec0'][r()*7|0];
      g.fillRect(x+.5,j*25.6+.55,w-1,24.5);
      x+=w;
    }
  }
  for(let i=0;i<8500;i++){
    g.fillStyle=i%3?'#38322f12':'#ffffff33';
    g.fillRect(r()*256,r()*256,1+r()*3,1);
  }
  const map=tx(canvas);
  map.wrapS=map.wrapT=RepeatWrapping;
  mats.shoreStone=new MeshStandardMaterial({map,roughness:.83,vertexColors:true,side:DoubleSide});
}

// The compact profile needs fourteen different numbers. Crop the shared
// lettering layout to its first four rows before scaling it down.
function compactLetters({cv,tx,night,mats},entries){
  const [c,g]=cv(384,192);
  g.scale(.375,.375);
  const uv=lobbyPlates(entries.map(t=>t.name),g);
  for(const cell of uv.values())for(const p of cell)p[1]=1-(1-p[1])*4;
  const map=tx(c);
  mats.shorePlate=new MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
    emissiveIntensity:0,side:DoubleSide,roughness:.54});
  const [hall,pen]=cv(64,128);
  pen.scale(.25,.25);
  lobbyLight(pen);
  const glass=mats.shoreGlass=mats.foyer.clone();
  glass.emissive.set(0xfff2de);
  glass.emissiveMap=tx(hall);
  glass.emissiveIntensity=0;
  night.push([mats.shorePlate,.82],[glass,.68]);
  return uv;
}

// Clipped privet and broadleaf shade beside the long, paved walks.
// Sample the soil at every station to keep the hedge grounded on bends.
function planting({buf,ground,lin},e,items){
  const hedge=buf('hedge',e.x,e.z);
  const rows=w=>[[-w,-.12],[-w,.416],[-w*.69,.521],[w*.69,.521],[w,.416],[w,-.12]];
  function edge(x,z,X,Z,w){
    const len=Math.hypot(X-x,Z-z),dx=(X-x)/len,dz=(Z-z)/len,steps=Math.ceil(len/1.35);
    const station=i=>rows(w).map(([a,h])=>{
      const u=x+dx*len*i/steps-dz*a,v=z+dz*len*i/steps+dx*a;
      return [u,ground(u,v)+h+.046*Math.sin(i*2.76+x),v];
    });
    const cap=(p,sign)=>{
      const uv=[[0,0],[0,.48],[.65,.48],[.65,0]];
      const n=[dx*sign,0,dz*sign];
      hedge.quad(p[0],p[1],p[4],p[5],n,uv,lin('#9aa888'));
      hedge.quad(p[1],p[2],p[3],p[4],n,uv,lin('#b9c68f'));
    };
    let prev=station(0);
    cap(prev,-1);
    for(let i=1;i<=steps;i++){
      const next=station(i),u=(i-1)*len/steps,U=i*len/steps;
      for(let j=0;j<5;j++){
        const angle=j*Math.PI/4,c=Math.cos(angle);
        hedge.quad(prev[j],prev[j+1],next[j+1],next[j],[dz*c,Math.sin(angle),-dx*c],
          [[u,j*.376],[u,(j+1)*.376],[U,(j+1)*.376],[U,j*.376]],lin('#afc591'),
          undefined,[j?.97:.29,j===4?.35:1,j===4?.35:1,j?.97:.29]);
      }
      prev=next;
    }
    cap(prev,1);
  }
  for(const side of [-1,1]){
    if(e.length>14)edge(...front(e,side*3.67,1.14),...front(e,side*(e.length*.5-.57),1.14),.336);
    if(e.apron>6.25)edge(...front(e,side*1.98,2.57),...front(e,side*1.98,e.apron-.98),.285);
    if(e.length<16||e.apron<8)continue;
    const [x,z]=front(e,side*6.1,4.81);
    items.push({x,z,k:0,s:.823,stretch:1.08,azimuth:side*1.07,crown:1,c:[.83,.97,.73]});
  }
}

export function shoreLobbies(env,items,scooters=[],forecourts=[]){
  const {buf,box,ground,lin,compact}=env,entries=shoreEntries(env);
  env.mats.shoreLens=new MeshStandardMaterial({emissive:0xffe4b9,emissiveIntensity:0,vertexColors:true});
  env.night.push([env.mats.shoreLens,1.85]);
  if(!entries.length)return;
  stone(env);
  for(const t of entries)yihuBase(env,t);
  const letters=compact&&compactLetters(env,entries);
  for(const tower of entries){
    const e=tower.lobby;
    if(e.horizon||e.yihuOne||e.yihuDrive){
      if(e.east)eastHall(env,e,items,scooters);
      else if(e.horizon){
        horizonPortico(env,e);
        if(e.south)southCourt(env,e,items,scooters);
        else horizonGarden(env,e,items,scooters);
        if(e.court)towerCourt(env,e,items,scooters);
        if(e.court&&e.name==='13座')atriumGarden(env,e,items,scooters);
        if(e.court&&e.name==='12座')forkGarden(env,e,items);
        if(e.court&&e.name==='11座')joinedCourt(env,e,items);
      }else oneTower(env,tower,items);
      if(e.horizon)forecourts.push(e);
      if(compact)buildLobby(e,(m,...args)=>box(m==='lobbyGlass'?'shoreGlass':m,...args),
        (m,...args)=>buf(m==='blockNumber'?'shorePlate':m,...args),letters,ground);
      continue;
    }
    // Compact's existing tower fins project 36 cm. The stone face and
    // glazing must clear them, while the stair still ends at the same spot.
    const offset=compact?.394:0,[x,z]=front(e,0,offset);
    const angle=Math.atan2(-e.dz,e.dx),half=e.length*.5;
    const point=(s,y,d)=>{const [x,z]=front(e,s,d);return [x,y,z]};
    if(compact){
      const face={...e,x,z,apron:e.apron-offset,depth:e.depth-offset};
      buildLobby(face,(m,...args)=>box(m==='lobbyGlass'?'shoreGlass':m,...args),
        (m,...args)=>buf(m==='blockNumber'?'shorePlate':m,...args),letters,ground);
    }
    const h=e.base+3.025;
    if(compact){
      const base=e.low-2.6;
      box('shoreStone',x+e.dz*.204,base,z-e.dx*.204,e.length-.025,h-base,.401,'#ffffff',angle);
    }
    for(const sign of [-1,1]){
      const u=sign*(e.half-.35);
      box('shoreStone',...point(u,e.y+.246,offset+.743),.526,1.968,.047,'#fffaf4',angle);
      for(const v of [-1,1]){
        box('shoreStone',...point(u+v*.264,e.y+.246,offset+.376),.017,1.968,.71,'#e1d9c8',angle);
      }
      const edge=sign*(half-.323);
      const base=ground(...front(e,edge,offset+.29))-.32;
      box('shoreStone',...point(edge,base,offset+.137),.555,h-base,.317,'#fffdf1',angle);
      box('plain',...point(edge,h-.165,offset+.153),.616,.167,.355,'#efe9de',angle);
    }
    planting(env,e,items);
    // Pale tiled approach with a contrasting border on either side.
    const tile=buf('pave',x,z),colour=lin('#917d66');
    const strip=(u,d)=>{
      const [x,z]=front(e,u,d);
      return [x,ground(x,z)+.067,z];
    };
    const n=Math.ceil((e.apron-e.depth+.26)/.6);
    for(const sign of [-1,1])for(let j=0;j<n;j++){
      const band=(u,k)=>strip(u*sign,e.depth-.26+(e.apron-e.depth+.26)*k/n);
      const p=[band(1.24,j),band(1.36,j),band(1.36,j+1),band(1.24,j+1)];
      tile.quad(...p,[0,1,0],p.map(([X,,Z])=>[X*.62,Z*.62]),colour);
    }
  }
}
