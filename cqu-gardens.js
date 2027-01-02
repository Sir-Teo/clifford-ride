// 祈福新邨 C区. The two blue plates, porcelain-tile boundary walls,
// decorative ironwork and potted flowers follow the street photographs.
// Street names come from the map. Individual addresses, open gates,
// planting and replacement privacy panels are illustrative.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping} from './lib/three.module.min.js';
import {linkLift,landingLift} from './cqu-links.js';
import {forkLift} from './fuhua-fork.js';
import {cornerLift,mouthCorner} from './cqu-mouths.js';
import {cquPoint,cquRoads,vergeGaps,vergeKerb} from './cqu-site.js';
import {compactLoggias,cquCompactEnds,photographedStreet,porchFront,porchHead,slotStair,streetRelief} from './cqu-compact.js';
import {cquTreeWell} from './cqu-parking.js';
import {wallSeed} from './architecture.js';
import {spatialHash} from './navigation.js';
import {sheetUV} from './cqu-corners.js';

const door=10.8,half=.95,apron=.07,kerbTop=.24;
const mix=(a,b,t)=>a+(b-a)*t;
const limit=(s,u)=>s.kerb(u)-(s.road===4?2.1:0);
const grade=(s,ground,u,v)=>ground(...cquPoint(s,u,v));
const cache=new WeakMap();

export function cquGate(s){
  const a=s.width/2;
  const v=Math.min(12.8,limit(s,-a)-.1,limit(s,a)-.1);
  return {v,half,reach:limit(s,0)};
}

// A level sill, short flight or ramp, and a splayed connection to the
// street. The wheel follows the line of the stair nosings, then the same
// diagonal as the kerb triangle. 绿怡南路 already has a raised sidewalk.
function approach(s,ground){
  const verge=vergeKerb(s),left=verge||limit(s,-half),right=verge||limit(s,half);
  const lip=s.road===4?.26:kerbTop;
  const y=(u,v)=>grade(s,ground,u,v);
  // White tiles run level to the front of the porch. One stained slab
  // crosses the planting from there.
  const start=verge?12.46:door+.54,end=Math.min(left,right)-.36;
  const a=y(-half,left)+lip,b=y(half,right)+lip;
  const H=Math.max(a,b,y(-half,end)+.109,y(half,end)+.109);
  const h=s.base+.007,run=end-start,rise=H-h;
  const steps=Math.abs(rise)>.105*run?Math.ceil(Math.abs(rise)/.164):0;
  function surface(u,v){
    if(v<=start)return h;
    if(v<=end)return h+rise*(v-start)/run;
    const t=(u+half)/(2*half),dz=v-end;
    if(dz<=t*(right-end))return H+(b-H)*dz/(right-end);
    return mix(H,b,t)+(a-H)*(dz-t*(right-end))/(left-end);
  }
  return {s,start,end,steps,surface,gate:cquGate(s).v,verge};
}

export function cquApproaches(sites,ground){
  const cached=cache.get(sites);
  if(cached?.ground===ground)return cached;
  const grid=spatialHash(12),entries=[];
  for(const s of sites){
    const e=approach(s,ground);
    const a=s.width/2,points=[-a,a].flatMap(u=>[door,limit(s,u)].map(v=>cquPoint(s,u,v)));
    const zs=points.map(p=>p[1]);
    grid.put(s.x-a-.01,Math.min(...zs)-.01,s.x+a+.01,Math.max(...zs)+.01,e);
    entries.push(e);
  }
  const gaps=sites.length>400?vergeGaps.map(g=>({...g,gap:true})):[];
  for(const g of gaps){
    const q=[g.u,g.U].flatMap(u=>[gapKerb(g,u)-.6,limit(g.s,u)+.06].map(v=>cquPoint(g.s,u,v))),zs=q.map(p=>p[1]);
    grid.put(q[0][0],Math.min(...zs),q[2][0],Math.max(...zs),g);
  }
  const result={entries,grid,ground,gaps};
  cache.set(sites,result);
  return result;
}

export function cquLift(x,z,sites,ground){
  if(!sites?.length)return 0;
  if(x>590&&z< -240){
    const lift=cornerLift(x,z)||forkLift(x,z);
    if(lift)return lift;
  }
  if(z< -405&&landingLift(x,z))return .145;
  for(const e of cquApproaches(sites,ground).grid.get(x,z)){
    const {s,surface,gate,verge}=e,u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(e.gap){
      if(u<e.u||u>e.U)continue;
      const k=gapKerb(e,u);
      if(v>k&&v<limit(s,u)+.06)return laneTop;
      if(v>k-.13&&v<=k)return Math.max(gapTop,linkLift(x,z));
      continue;
    }
    if(Math.abs(u)>s.width/2+1e-6||v<door-1e-6||v>limit(s,u)+1e-6)continue;
    if(Math.abs(u)<=half+1e-6&&(!verge||v<=verge))return Math.max(0,surface(u,v)-ground(x,z));
    if(v>=gate)return verge?v<=verge?kerbTop:laneTop:apron;
  }
  return linkLift(x,z);
}

export function gardenIron({mats,cv,tx}){
  if(mats.cquIron)return;
  // Open bars with the narrow row of iron rings at the foot and
  // lance-shaped finials. Repeated texture keeps the slim bars legible.
  const [iron,g]=cv(128,256);
  g.fillStyle=g.strokeStyle='#ffffff';
  // The band of rings reads as one dark strip with round holes.
  g.lineWidth=11;
  for(const x of [32,96]){
    g.fillRect(x-5,14,10,190);
    g.beginPath();g.arc(x,228,22,0,2*Math.PI);g.stroke();
    g.fillRect(x+27,204,10,52);
    g.beginPath();g.moveTo(x,0);g.lineTo(x-11,16);g.lineTo(x,26);g.lineTo(x+11,16);g.fill();
    g.fillRect(x-9,34,18,5);
  }
  for(const [y,h] of [[46,5],[196,10],[246,10]])g.fillRect(0,y,128,h);
  const bars=tx(iron);
  // Repeating vertically also brings the bottom bar over the finials.
  if(bars)bars.wrapS=RepeatWrapping;
  // At a grazing angle a pixel straddles several bars. Blend their
  // filtered coverage instead of punching holes through the uprights.
  // Each fence is a single sheet, so a second back-face pass is redundant.
  mats.cquIron=new MeshStandardMaterial({map:bars,vertexColors:true,roughness:.53,
    alphaTest:.125,transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true});
}

function finishes(env){
  const {mats,cv,tx,roads}=env;
  gardenIron(env);
  if(mats.cquPlate)return;
  const [canvas,p]=cv(768,720);
  p.textAlign='center';p.textBaseline='middle';
  for(const [i,id] of cquRoads.entries()){
    const x=i%4*192,y=Math.floor(i/4)*120;
    p.fillStyle='#154077';p.fillRect(x,y,192,120);
    p.lineWidth=3;p.strokeStyle='#bcdff2';p.strokeRect(x+6,y+6,180,108);
    p.fillStyle='#f5f7e9';p.font='bold 25px "Noto Sans CJK SC",sans-serif';
    p.fillText(roads?.[id]?.n||'祈福新邨',x+96,y+31,164);
    p.font='bold 52px "Noto Sans CJK SC",sans-serif';p.fillText('C区',x+96,y+79);
  }
  mats.cquPlate=new MeshStandardMaterial({map:tx(canvas),roughness:.41,side:DoubleSide});
}

function kit({buf,lin,walls,ground,mats,rng},entry){
  const {s}=entry,batches={},palette=new Map();
  const tile=mats.bquTile?'bquTile':'plain';
  const point=([u,y,v])=>{const [x,z]=cquPoint(s,u,v);return [x,y,z]};
  const collision=(u,v,U,V)=>walls.push([...cquPoint(s,u,v),...cquPoint(s,U,V)]);
  const quad=(m,p,c,uv,shade,id)=>{
    const [a,b,q,d]=p.map(point);
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,len=Math.hypot(nx,ny,nz);
    if(len<1e-9)return;
    const scale=m==='bquTile'?1/2.56:.52;
    const u=Math.hypot(x,y,z)*scale,v=Math.hypot(X,Y,Z)*scale;
    const N=ny<0&&(m==='pave'||m==='lane')?-len:len;
    if(!palette.has(c))palette.set(c,lin(c));
    const B=batches[m]??=buf(m,s.x,s.z);
    B.quad(a,b,q,d,[nx/N,ny/N,nz/N],uv??[[0,0],[u,0],[u,v],[0,v]],palette.get(c),id,shade);
  };
  const face=(m,c,u,U,v,y,Y,uv)=>quad(m,[[u,y,v],[U,y,v],[U,Y,v],[u,Y,v]],c,uv);
  function post(u,v,w,d,y,Y,c,m=tile){
    const l=u-w/2,r=u+w/2,a=v-d/2,b=v+d/2;
    face(m,c,l,r,b,y,Y);face(m,c,r,l,a,y,Y);
    for(const i of [r,l])quad(m,[[i,y,a],[i,y,b],[i,Y,b],[i,Y,a]],c);
    quad(m,[[l,Y,a],[l,Y,b],[r,Y,b],[r,Y,a]],c);
  }
  return {...entry,ground,quad,post,face,collision,tile,random:rng(s.seed+61),pots:rng(s.seed+89),
    at:(u,v)=>grade(s,ground,u,v)};
}

// Across a passage the same kerb runs on a little lower, and at the ends of
// a row it turns in to the mouth of the street.
const gapTop=.17;
const gapKerb=({s,u:a,U,t,T},u)=>{
  const k=mix(t,T,(u-a)/(U-a)),c=k*k*(3-2*k);
  return mix(vergeKerb(s),limit(s,u)+.02,c);
};
function passages(W,sites,compact){
  const {ground,buf,lin}=W;
  const lane=lin('#cbc3ba'),stone=lin('#8d908d'),side=lin('#7b7e7b'),soil=lin('#77705a');
  for(const g of cquApproaches(sites,ground).gaps){
    if(!compact&&mouthCorner(W,g,limit,laneTop))continue;
    const {s,u:a,U:b}=g,n=g.end?4:Math.max(1,Math.ceil((b-a)/(compact?5.8:2.9)));
    const P=(u,v,h)=>{const [x,z]=cquPoint(s,u,v);return [x,ground(x,z)+h,z]};
    const quad=(m,p,n,c,shade)=>{
      const uv=p.map(([x,,z])=>[x*.31,z*.31]);
      if(s.side<0&&n[1]>.5){p.reverse();uv.reverse();shade?.reverse()}
      buf(m,s.x,s.z).quad(...p,n,uv,c,undefined,shade);
    };
    for(let i=0;i<n;i++){
      const u=mix(a,b,i/n),U=mix(a,b,(i+1)/n),k=gapKerb(g,u),K=gapKerb(g,U),up=[0,1,0];
      quad('lane',[P(u,k-.01,laneTop),P(u,limit(s,u)+.06,laneTop),P(U,limit(s,U)+.06,laneTop),P(U,K-.01,laneTop)],up,lane,[.82,1,1,.82]);
      quad('kerb',[P(u,k-.13,gapTop),P(u,k,gapTop),P(U,K,gapTop),P(U,K-.13,gapTop)],up,stone);
      quad('kerb',[P(u,k,.1),P(U,K,.1),P(U,K,gapTop),P(u,k,gapTop)],[0,0,s.side],side);
      quad('lane',[P(u,k-.6,0),P(u,k-.13,gapTop-.01),P(U,K-.13,gapTop-.01),P(U,K-.6,0)],up,soil);
    }
  }
}

// Low planted strip against the garden walls behind a worn kerb, and the
// road surface carried out to it. The lane mesh ends at the mapped kerb.
const laneTop=.124;
function roadside({s,gate,at,quad,verge},compact){
  const a=s.width/2,n=Math.ceil((a-half)/(compact?5.8:2.9)),lane='#cbc3ba',stone='#8d908d';
  const P=(u,v,h)=>[u,at(u,v)+h,v];
  const strip=(m,c,u,U,v,V,h,H,shade)=>{
    const p=[P(u,v,h),P(u,V,H),P(U,V,H),P(U,v,h)];
    quad(m,p,c,p.map(([u,,v])=>[u*.31,v*.31]),shade);
  };
  for(const sign of [-1,1])for(let i=0;i<n;i++){
    const u=sign*mix(half,a,i/n),U=sign*mix(half,a,(i+1)/n),inner=verge-.13;
    strip('lane','#6d5c49',u,U,gate,inner,.2,.215,[.6,.9,.9,.6]);
    strip('kerb',stone,u,U,inner,verge,kerbTop,kerbTop);
    quad('kerb',[P(u,verge,.1),P(U,verge,.1),P(U,verge,kerbTop),P(u,verge,kerbTop)],'#7b7e7b',
      [[u*.5,0],[U*.5,0],[U*.5,.06],[u*.5,.06]],[.6,.6,1,1]);
    const far=[limit(s,u)+.06,limit(s,U)+.06];
    const p=[P(u,verge-.01,laneTop),P(u,far[0],laneTop),P(U,far[1],laneTop),P(U,verge-.01,laneTop)];
    quad('lane',p,lane,p.map(([u,,v])=>[u*.31,v*.31]),[.78,1,1,.78]);
    if(i===n-1&&(sign<0?s.first:s.last))quad('kerb',[P(U,gate,-.2),P(U,verge,-.2),P(U,verge,kerbTop),P(U,gate,kerbTop)],stone);
  }
  const p=[[-half,verge-.01],[-half,limit(s,-half)+.06],[half,limit(s,half)+.06],[half,verge-.01]].map(([u,v])=>P(u,v,laneTop));
  quad('lane',p,lane,p.map(([u,,v])=>[u*.31,v*.31]),[.78,1,1,.78]);
}

function path(entry,compact=false){
  const {s,gate,at,quad,steps:flight,start,end,surface,verge}=entry,a=s.width/2;
  let steps=flight;
  const foot=([u,y,v])=>[u,Math.min(at(u,v),y)-.26,v];
  const fascia=(p,q)=>quad('plain',[foot(p),foot(q),q,p],'#a09b8e');
  if(verge)roadside(entry,compact);
  else for(const sign of [-1,1]){
    const pit=cquTreeWell(s,sign),r=.46;
    // Cut the well out of the apron. Both the frame and the verge use
    // its corner heights, with no plane or decal under the soil.
    const point=(u,v)=>[u,at(u,v)+apron,v];
    const ground=(p,c='#c7c3bd',shade)=>quad('lane',p,c,p.map(([u,,v])=>[u*.31,v*.31]),shade);
    const edge=(u,v)=>point(u,v??limit(s,u));
    const strip=(l,h,v=gate,V)=>{
      const p=[point(l,v),edge(l,V),edge(h,V),point(h,v)];
      ground(p);
      if(h===sign*a&&(sign<0?s.first:s.last))fascia(p[2],p[3]);
    };
    if(!pit){
      const n=Math.ceil((a-half)/2.9);
      for(let i=0;i<n;i++)strip(sign*mix(half,a,i/n),sign*mix(half,a,(i+1)/n));
      continue;
    }
    const {u,v}=pit,l=u-sign*r,h=u+sign*r;
    for(const [x,X] of [[sign*half,l],[h,sign*a]]){
      // Keep the edges joined across the two changes in paving grade.
      strip(x,X,gate,v-r);
      strip(x,X,v-r,v+r);
      strip(x,X,v+r);
    }
    strip(l,h,gate,v-r);
    strip(l,h,v+r);
    const ring=w=>[point(u-w,v-w),point(u-w,v+w),point(u+w,v+w),point(u+w,v-w)];
    const outer=ring(r),inner=ring(r-.076);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      ground([outer[j],outer[k],inner[k],inner[j]],'#dad8cd',[1,1,.63,.63]);
    }
    ground(inner,'#806a55');
  }
  const skin=verge?'kerb':'pave',scale=verge?.31:.59;
  function tread(v,V,h,H,c,join=false){
    const rim=u=>verge||limit(s,u),edge=u=>join?[u,surface(u,rim(u)),rim(u)]:[u,H,V];
    const p=[[-half,h,v],edge(-half),edge(half),[half,h,v]];
    quad(skin,p,c,p.map(([u,,v])=>[u*scale,v*scale]));
    fascia(p[0],p[1]);fascia(p[2],p[3]);
    if(join)fascia(p[1],p[2]);
  }
  const h=surface(0,start),H=surface(0,end);
  // The compact stair wall is at 11.335 m, or 11.4 m on flat façades.
  // Extend the existing ramp plane 1 cm under the wall in place of the
  // hidden full-size landing. Its grade from start to end stays identical.
  if(compact)steps=0;
  if(verge){
    const p=[[-half,h,compact?11.33:door],[-half,h,start],[half,h,start],[half,h,compact?11.33:door]];
    // Worn pinkish 30 cm tiles in the porch.
    quad(compact?'plain':'bquTile',p,compact?'#b5a29a':'#bd978a',p.map(([u,,v])=>[u/19.2,v/19.2]),[.55,.95,.95,.55]);
    const y=at(0,start)-.1;
    if(h-surface(0,start+.02)>.01||h>y)quad('plain',[[-half,y,start],[half,y,start],[half,h,start],[-half,h,start]],'#b9b2aa');
  }else if(!compact)tread(door,start,h,h,'#afb9c3');
  if(!steps){
    const back=compact?.01:0;
    tread(start-back,end,h+back*(h-H)/(end-start),H,verge?'#8f918f':'#b5c1ce');
  }
  for(let i=0;i<steps;i++){
    const v=mix(start,end,i/steps),V=mix(start,end,(i+1)/steps);
    const y=surface(0,v),Y=surface(0,V),top=Math.max(y,Y),lip=Y>y?v:V;
    tread(v,V,top,top,verge?'#999a97':'#bcc8d1');
    quad('plain',[[-half,y,lip],[half,y,lip],[half,Y,lip],[-half,Y,lip]],'#a8a093');
  }
  tread(end,0,H,0,verge?'#868886':'#a0acb9',true);
}

const iron='#26221e',cream='#dfe1dd',stained='#cfcdc2';
const strip=n=>[[0,0],[n,0],[n,1],[0,1]];
function entrance(entry){
  const {s,gate,at,post,quad,face,surface}=entry;
  const centre=gate-.24,h=Math.max(s.base+1.85,surface(0,centre)+2.04)-(s.pitched?.76:0);
  entry.pierTop=h;
  const i=cquRoads.indexOf(s.road),x=i%4*192,y=Math.floor(i/4)*120;
  const uv=strip(1).map(([u,v])=>[(x+3+(s.side>0?u:1-u)*186)/768,1-(y+3+(1-v)*114)/720]);
  porch(entry,10.884,h);
  for(const side of [-1,1]){
    const u=side*1.26;
    post(u,centre,.60,.48,at(u,centre)-.32,h,cream);
    face('cquPlate','#ffffff',u-.154,u+.154,gate+.008,h-.32,h-.128,uv);
  }
}

// Tiled walls run back from the gate piers to the house on both sides of
// the passage. The residents' notice board hangs on one of them, beside the
// black door. Seen on 一街 to 二十五街, 2 May 2017. Which wall, the sheets on
// it and the paper on the door vary by house and are illustrative.
function porch({s,gate,quad,tile,surface,collision},door,pier){
  // Phones keep the open leaves, so only a short return stands by the house.
  const deep=!s.pitched,back=11.34,low=s.base-.5;
  const front=deep?Math.min(porchFront,gate-.05):pier===undefined?gate-.93:gate-.47;
  if(front-back<.3)return;
  const head=s.base+porchHead,top=deep?[head,head]:[s.base+2.02,pier??s.base+2.02],seed=wallSeed(s.seed,83);
  for(const sign of [-1,1]){
    const a=.965*sign,b=(deep?1.34:1.09)*sign;
    const side=(u,c,shade)=>quad(tile,[[u,low,back],[u,low,front],[u,top[1],front],[u,top[0],back]],c,undefined,shade);
    side(a,cream,[.62,.74,.97,.86]);side(b,cream);
    quad(tile,[[a,top[0],back],[a,top[1],front],[b,top[1],front],[b,top[0],back]],'#d8d4c6');
    if(pier!==undefined)collision(sign*.97,back,sign*.97,gate);
    if(deep||pier===undefined)quad(tile,[[a,low,front],[b,low,front],[b,top[1],front],[a,top[1],front]],cream);
  }
  const white='#ffffff',h=Math.max(s.base,surface(0,(back+front)/2));
  // Read from left to right as seen from inside the passage.
  const wall=(sign,v,w,y,H,uv)=>{
    const u=sign*.948,V=v+w,flip=(sign>0)!==(s.side>0);
    const t=flip?[uv[1],uv[0],uv[3],uv[2]]:uv;
    quad('cquBoards',[[u,y,v],[u,y,V],[u,y+H,V],[u,y+H,v]],white,t);
  };
  const left=-s.side*(seed%5?1:-1),w=Math.min(.8,front-back-.06);
  wall(left,back+.03,w,h+1.14,w*.88,sheetUV(['board','board1','board2'][seed%3]));
  wall(-left,back+.05,.13,h+1.22,.2,sheetUV('bell'));
  if((seed>>4)%5<3){
    const u=((seed>>7)%2?.33:-.36)+.05*((seed>>9)%3),v=door,t=sheetUV((seed>>4)%5?'pink':'red');
    const l=s.side>0?u-.1:u+.1,r=s.side>0?u+.1:u-.1,y=s.base+1.28+.05*((seed>>11)%4);
    quad('cquBoards',[[l,y,v],[r,y,v],[r,y+.26,v],[l,y+.26,v]],white,t);
  }
}

// Small hanging pots on the street face of the rails, as on 十一街.
// Place uneven groups over a few bars, leaving the plaques clear.
function baskets({s,gate,quad,pots},u,U,y,Y,add){
  // The compact fence sits flush with the tiled wall. Keep the leaves
  // inside the same 24 cm setback when the pot moves out to meet it.
  const rail=add?gate-.12:gate,reach=add?1:.68;
  const close=photographedStreet(s);
  if(pots()>(close?s.road===686?.78:.55:.19))return;
  const count=pots()<.45?2:3;
  const span=Math.abs(U-u),step=.33+.07*pots();
  const start=.39+pots()*(span-.39-.66-step*(count-1));
  const flowers=pots()<.27;
  for(let j=0;j<count;j++){
    const k=(start+j*step)/span,x=mix(u,U,k);
    const top=mix(y,Y,k)+1.15,h=top-.058-.18*pots();
    const a=.092+.026*pots(),v=rail+.112;
    const finish=pots()<.74?'#a86549':'#605b49';
    // The 十一街 close-up shows fine hangers and dark pot bases.
    // Two straps reach from the rim to the horizontal rail.
    for(const side of [-1,1]){
      const X=x+side*a;
      quad('metal',[[X-.007,h,v],[X+.007,h,v],[x+.007,top,rail],[x-.007,top,rail]],iron);
    }
    // Mirror the ring on the north-facing gardens so the underside
    // faces down and the planting surface faces up on both rows.
    const at=(i,top)=>{
      const d=top?a:a*.66,t=i*Math.PI/3;
      return [x+d*Math.cos(t),top?h:h-.175,v+s.side*d*Math.sin(t)];
    };
    for(let i=0;i<6;i++)quad('plain',[
      at(i,0),at(i,1),at(i+1,1),at(i+1,0)
    ],finish,undefined,[.48,1,1,.48]);
    for(const i of [0,3]){
      quad('plain',[3,2,1,0].map(j=>at(i+j,1)),'#4f4031');
      quad('plain',[0,1,2,3].map(j=>at(i+j,0)),'#493328');
    }
    const size=.202+.079*pots(),flower=flowers&&pots()<.68,angle=pots()*Math.PI*2;
    add?.(x,h-.04,v,size,false,angle);
    // Reuse the balcony shoot atlas for individual stems and blossoms.
    for(let i=0;i<4;i++){
      const t=angle+i*2.4,dx=Math.cos(t),dz=Math.sin(t);
      const leaf=(w,d,b)=>[x+dx*d-dz*w,h+b,v+(dz*d+dx*w)*reach];
      const trail=close&&i===3;
      const b=size*(trail?-1.22:1.15+.27*Math.sin(t));
      const tile=flower&&i<2?j%4:4+(j+i)%4;
      const uv=strip(1).map(([u,v])=>[(tile%4+.012+.976*u)/4,1-((tile>>2)+.99-.98*v)/2]);
      const w=close?.128:.09;
      if(trail)quad('dquFoliage',[[x-w,h,v+.084],[x+w,h,v+.084],[x+w+.028,h+b,v+.18*reach],
        [x-w+.028,h+b,v+.18*reach]],'#d0d8b9',uv);
      else quad('dquFoliage',[leaf(-w,0,-.006),leaf(w,0,-.006),leaf(w,.13,b),leaf(-w,.13,b)],'#ffffff',uv);
    }
  }
}

// The silver garden roofs in the 十一街 photos pass over the curved
// concrete brow and drain towards the fence. A separate seed keeps
// their placement independent of the gates, baskets and street trees.
function shelter({s,gate,post,face,quad},side,y,Y){
  const seed=wallSeed(s.seed,59+side);
  if(!sheltered(s,side))return;
  const a=s.width/2,u=side*1.39,U=side*(a-.12);
  const l=Math.min(u,U),r=Math.max(u,U),front=gate-.12,rear=10.85;
  const edge=s.base+3.01+(seed%9)*.012,high=s.base+3.49;
  const tone=['#989c97','#a5a9a5','#949d9a','#8fa0a3','#a9aca8'][(seed>>6)%5];
  const frame='#858d8a',lip='#ced1ca';
  const roof=(x,v,h=0)=>[x,mix(high,edge,(v-rear)/(front-rear))+h,v];
  quad('white',[roof(l,rear),roof(l,front),roof(r,front),roof(r,rear)],tone,
    undefined,[.62,.97,1,.68]);
  const bays=Math.round((r-l)/.73);
  for(let j=0;j<=bays;j++){
    const x=mix(l,r,j/bays);
    quad('metal',[roof(x,rear,-.071),roof(x,front,-.071),roof(x,front,.008),roof(x,rear,.008)],frame);
    quad('metal',[roof(x-.022,rear,.016),roof(x-.022,front,.016),
      roof(x+.022,front,.016),roof(x+.022,rear,.016)],lip);
  }
  for(const v of [front,front-.82]){
    const h=roof(l,v)[1];
    face('metal',v===front?lip:frame,l-.02,r+.02,v,h-.104,h+.017);
  }
  // Washing on a rod between the two uprights.
  if(seed%4){
    const t=edge-.33,z=front-.34,dyes=['#e6e4da','#37447a','#b8434a','#2f3a40','#7f9fc0','#cf9fb4','#5c4a86','#c9b184'];
    face('metal','#9da19c',l+.05,r-.05,z,t-.012,t+.012);
    const n=Math.min(7,Math.floor((r-l-.5)/.36));
    for(let i=0;i<n;i++){
      const k=wallSeed(seed,7,i);if(k%5===0)continue;
      const u=l+.3+(r-l-.6)*(i+.5)/n,w=.14+.012*(k%5),H=.5+.045*(k%9),q=.03*((k>>4)%3-1),c=(k>>6)%4*.25;
      quad('cloth',[[u-w,t-H,z+q],[u+w,t-H,z-q],[u+w,t,z],[u-w,t,z]],dyes[(k>>3)%8],[[c+.003,.063],[c+.247,.063],[c+.247,.95],[c+.003,.95]]);
    }
  }
  // The inner upright rests on the entry pier. The other meets the
  // upper rail just inside the party wall, clear of its planter.
  const x=side*(a-.44);
  post(u,front,.057,.057,s.base+1.84,edge-.046,lip,'metal');
  post(x,front,.057,.057,mix(y,Y,(a-.44-1.56)/(a-1.56))+.95,edge-.046,lip,'metal');
}

// A narrow clipped strip joins the existing bushes along the base of
// the tiled walls, within the 24 cm parking setback. Keep the gate clear.
export const gasMeters=(s,side)=>side<0&&wallSeed(s.seed,151+side)%4===0;
function hedge({s,gate,at,quad,verge},side,add){
  // Meters stand in a gap beside the west pier.
  const from=verge?gasMeters(s,side)?2.3:1.34:1.65,deep=verge?.98:.203,foot=verge?.19:.025;
  const width=s.width/2-from,seed=s.seed+side,N=Math.ceil(width/(add?1.3:slotStair(s)?2.4:1.44));
  const p=(i,height,v)=>{
    const u=side*(from+width*i/N);
    return [u,at(u,gate)+height,v];
  };
  // Left to itself more than clipped. Heights wander and some stretches are
  // almost bare, as along 八街 and 十一街.
  const tall=s.road===4?.6:verge?.56+.045*(seed%5):.22+.03*(seed%5);
  const height=i=>tall+(add?.06:.05)*Math.sin(i*(add?1.47:2.87)+seed)+(add?.06:0)*Math.sin(i*.71+seed*2);
  const dye=verge?['#7d9a66','#88a06a','#6f8c60','#8f9f6c'][seed&3]:'#9db588';
  const leaves=(points,u,v,shade)=>{
    const uv=[[0,0],[u,0],[u,v],[0,v]];
    // Hedge material is front-sided. Mirror the winding with the house.
    if(side!==s.side){points.reverse();uv.reverse();shade.reverse()}
    quad('hedge',points,dye,uv,shade);
  };
  for(let i=0;i<N;i++){
    const j=i+1,v=gate+deep,V=v-(verge?.1:0),a=height(i),b=height(j),h=width/N;
    if(i===0)leaves([p(i,foot,gate),p(i,foot,v),p(i,a,V),p(i,a,gate)],deep,.45,[.25,.3,.87,.61]);
    if(j===N)leaves([p(j,foot,v),p(j,foot,gate),p(j,b,gate),p(j,b,V)],deep,.45,[.33,.23,.68,.91]);
    leaves([p(i,foot,v),p(j,foot,v),p(j,b,V),p(i,a,V)],h,.45,[.32,.35,.95,.86]);
    leaves([p(i,a,V),p(j,b,V),p(j,b+.01,gate-.01),p(i,a+.01,gate-.01)],h,deep,[.94,.96,.68,.65]);
  }
}
// Plain terracotta, cement and dark plastic, now and then a pale glazed one.
const glazes=['#82523c','#6d4735','#8f8b80','#45483f','#94643f','#7b4a38','#b3bcc0','#5b554b'];
const glaze=(s,side)=>glazes[wallSeed(s.seed,97+side)%8];

// A turned pot of six sides, with a rim and dark soil.
function pot({s,quad},u,v,y,r,h,c){
  const at=(i,k,t)=>{const a=i*Math.PI/3;return [u+r*k*Math.cos(a),y+h*t,v+s.side*r*k*Math.sin(a)]};
  for(let i=0;i<6;i++){
    quad('plain',[at(i,.68,0),at(i,.95,.84),at(i+1,.95,.84),at(i+1,.68,0)],c,undefined,[.5,.95,.95,.5]);
    quad('plain',[at(i,1.06,.84),at(i,1.06,1),at(i+1,1.06,1),at(i+1,1.06,.84)],c);
  }
  for(const i of [0,3])quad('plain',[3,2,1,0].map(j=>at(i+j,1.04,.97)),'#40362b');
}

// The low homes of 一街 to 六街 keep fronts of their own.
const lowFront=(s,side)=>s.pitched?s.last&&s.side>0?2:wallSeed(s.seed,113+(side<0?0:1))%7:-1;

// Coping and top rail of one street front, which step up with the street.
// Planting leans on this line.
export function frontLine(s,gate,ground,side){
  const u=side*1.56,U=side*s.width/2,v=gate-.12,front=lowFront(s,side),drop=s.pitched?.297:0;
  const [y,Y]=[u,U].map(x=>Math.max(s.base+.6,grade(s,ground,x,v)+.82)-drop);
  const rail=front===3||front===4?0:front===0||front===5?.64:s.pitched?.7:1.24;
  return {v,front,rail,y,Y,coping:x=>mix(y,Y,limitUnit((x-u)/(U-u)))};
}
// A clear roof over the garden, on about every third home.
export const sheltered=(s,side)=>wallSeed(s.seed,59+side)%100<(s.n>=17?17:33);
const limitUnit=t=>Math.min(1,Math.max(0,t));

function garden(entry,side,plants){
  const {s,gate,at,tile,post,quad,collision,random}=entry;
  const a=s.width/2,end=side<0?s.first:s.last;
  const u=side*1.56,U=side*a,v=gate-.12;
  // On 五街 some have orange boards, some red tile, some only a row of pots.
  const line=frontLine(s,gate,entry.ground,side),{front}=line;
  const tone=random()<.48?cream:stained;
  const colour=front===1||front===4?'#b47a62':front===3?'#d3bd90':front===6?'#c4b3a6':tone;
  const skin=front===1||front===4||front===3?'plain':tile;
  const low=Math.min(at(u,v),at(U,v))-.34;
  const {y,Y}=line;
  const panel=(m,c,f,l,h,uv)=>quad(m,[[u,y+l,f],[U,Y+l,f],[U,Y+h,f],[u,y+h,f]],c,uv);
  for(const f of [gate,gate-.24])quad(skin,[[u,low,f],[U,low,f],[U,Y,f],[u,y,f]],
    colour,undefined,[.46,.53,.91,.96]);
  quad(skin,[[u,y,gate],[U,Y,gate],[U,Y,gate-.24],[u,y,gate-.24]],front===4?'#4a4b4b':front===1?'#9c6550':cream);
  const rail=s.pitched?.7:1.24;
  if(front===0||front===5){
    // Close boards on two rails, each cut a little differently.
    const n=Math.round(Math.abs(U-u)/.155),w=.136/Math.abs(U-u)/2;
    for(let i=0;i<n;i++){
      const k=wallSeed(s.seed,i),t=(i+.5)/n,l=t-w,r=t+w,c=['#a9602c','#96511f','#b56d37','#8a4a22'][k%4];
      const top=.62+.018*((k>>3)%4),p=(q,h,f)=>[mix(u,U,q),mix(y,Y,q)+h,f];
      for(const f of [v+.05,v+.022])quad('plain',[p(l,-.42,f),p(r,-.42,f),p(r,top,f),p(l,top,f)],c);
    }
    for(const h of [.02,.43])panel('plain','#7b431f',v+.01,h,h+.07);
  }else if(front===3||front===4){
    // Nothing on the coping but pots.
    for(let i=0;i<5;i++){
      const k=wallSeed(s.seed,i+31*(side+2)),q=mix(u,U,(i+.6+.3*(k%3-1))/5.4),h=mix(y,Y,(q-u)/(U-u)),r=.07+.012*(k%3);
      if(k%6===0)continue;
      pot(entry,q,v-.005,h,r,.15+.02*(k%4),glazes[(k>>4)%8]);
      const [x,z]=cquPoint(s,q,v-.005);
      plants.push({x,z,k:2,s:.17+.02*((k>>6)%4),y:h+.11,c:k%9===1?[2.1,.6,.5]:[[.62,.88,.46],[.5,.7,.4],[.78,.95,.5]][k%3]});
    }
  }else{
    // The last garden on 七街 has white pickets, 09004800121705021623552449B.
    panel('cquIron',s.road===174&&s.last&&s.side>0?'#dfe0da':iron,v,0,rail,strip(Math.round(Math.abs(U-u)/.32)));
    panel('metal','#423a31',v+.016,rail-.12,rail-.085);
    // A cast lily over the middle bar on 八街 to 十三街.
    if([251,703,261,702,701].includes(s.road)){
      const m=(u+U)/2,h=(y+Y)/2+rail,w=.13,f=v+.03;
      quad('metal',[[m-w,h-.06,f],[m,h-.28,f],[m+w,h-.06,f],[m,h+.16,f]],'#1f1c19');
    }
  }
  // Coloured sheets behind the bars. Green on 八街, yellow and teal on
  // 十六街, frosted on 三街, cream and grey elsewhere.
  const pick=wallSeed(s.seed,91+side),near=s.road===251?0:s.road===699?1+pick%2:s.road===695?3:3+pick%3;
  if(((random()<.21&&random()>=0)||pick%100<15)&&front<0)
    panel('plain',['#1f7a55','#cdb45a','#2f7f83','#a9b7b4','#cfc8b2','#7f8785'][near],v-.027,.13,rail-.15);
  collision(side*.96,v,U,v);

  // One small raised bed behind each rail. A few families also use
  // the wider end posts as stands for terracotta pots.
  const k=.35+.3*random(),X=mix(u,U,k),z=gate-.57,t=mix(y,Y,k)-.23;
  post(X,z,Math.min(1.9,Math.abs(U-u)*.5),.51,low,t,'#a0967e','plain');
  const add=(x,y,v,size,flower,azimuth)=>{
    const [X,Z]=cquPoint(s,x,v);
    plants.push({x:X,z:Z,k:2,s:size,y,azimuth,c:flower?[1.75,.52,.72]:[.95,1.2,.68]});
  };
  add(X,t-.027,z,Math.min(.39+random()*.105,(z-11.79)/.85),random()<.19);
  if(!s.pitched)baskets(entry,u,U,y,Y,add);
  if(entry.verge||streetRelief(s))hedge(entry,side,true);
  shelter(entry,side,y,Y);

  // Jars on the wide piers beside the passage.
  const jar=wallSeed(s.seed,103+side);
  if(jar%10<4){
    const centre=gate-.24,h=entry.pierTop,r=.1+.012*(jar>>4&3),c=glazes[(jar>>6)%8],u=side*1.28;
    pot(entry,u,centre,h,r,.19+.02*(jar>>11&1),c);
    add(u,h+.13,centre,.25+.03*(jar>>9&3),jar%9===0);
    if(jar%3)pot(entry,side*1.47,centre+.1,h,.07,.13,glazes[(jar>>5)%8]);
  }

  // The shared party wall and post belong to the home on the west.
  if(side<0&&!end)return;
  const edge=side*(a-(end?.105:0)),pivot=side*(a-(end?.2:0));
  const top=Y+rail+.065;
  post(pivot,gate-.21,.4,.42,low,top,colour);
  if(random()<.41){
    random();pot(entry,pivot,gate-.22,top,.11,.2,glaze(s,side));
    add(pivot,top+.13,gate-.22,.27,random()<.4);
  }
  const rear=11.4,bottom=Math.min(low,at(edge,rear)-.3);
  const height=s.pitched?1.21:2.1;
  const head=Math.max(top,s.base+height,(s.eastBase??s.base)+height);
  for(const x of [edge-.1,edge+.1])quad(tile,[[x,bottom,rear],[x,bottom,gate-.4],
    [x,top,gate-.4],[x,head,rear]],cream);
  quad(tile,[[edge-.1,head,rear],[edge+.1,head,rear],[edge+.1,top,gate-.4],[edge-.1,top,gate-.4]],cream);
  collision(edge,rear,edge,v);
}

// Compact streets share the apron limits and walk profile with the full
// entrances. A ramp through the stair nosings matches the wheel surface.
export function cquAprons(env,sites){
  if(!sites?.length)return;
  passages(env,sites,true);
  for(const e of cquApproaches(sites,env.ground).entries){
    if(env.roads[e.s.road]?.i!==e.s.road)continue;
    path(kit(env,e),true);
  }
}

// Street-facing relief is independent of the paving and its wheel surface.
// North side of 五街, just east of the footpath. The cloth hangs over
// the iron rail. Keep both toys behind its street face.
function fifthGarden({s,gate,at,quad,post,face}){
  const z=gate-.12;
  const h=x=>Math.max(s.base+.67,at(x,z)+.89)+.249;
  const pink='#b93569',light='#ffc2cc',metal='metal';
  const y=h(2.1)+.021;
  post(2.1,z,.68,.23,y-.055,y,pink,metal);
  face(metal,pink,1.76,2.44,z+.116,y-.218,y);
  for(const a of [1.83,2.31])face(metal,light,a,a+.053,z+.118,y-.218,y);
  face(metal,light,1.76,2.44,z+.119,y-.178,y-.145);
  const colours=['#d33939','#419450','#2180ce','#faf2e0','#ffcc28','#ef6295'];
  for(const [x,r] of [[2.9,.215],[3.64,.267]]){
    const b=h(x)+r-.02,v=z-.054;
    post(x,v-.085,.023,.024,b-.85,b,iron,metal);
    const p=(a,t,d)=>[x+Math.cos(a)*t*r,b+Math.sin(a)*t*r,v+d];
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      quad(metal,[p(a,0,0),p(a-.46,.84,-.038),p(a,1,0),p(a+.36,.75,.042)],
        r<.25?colours[i]:'#f5edcd');
    }
    post(x,v+.03,.086,.044,b-.043,b+.043,r<.25?light:'#703e2a',metal);
  }
}

export function cquStreetDetails(env,sites){
  if(!sites?.length)return;
  for(const e of cquApproaches(sites,env.ground).entries){
    if(env.roads[e.s.road]?.i!==e.s.road)continue;
    const local=kit(env,e);
    if(e.s.index===95&&e.s.road===696)fifthGarden(local);
    cquCompactEnds(local);
    if(!streetRelief(e.s))continue;
    compactLoggias(local);
    porch(local,11.37);
    for(const side of [-1,1]){
      const u=side*1.56,U=side*e.s.width/2;
      const high=x=>local.at(x,e.gate)+.86;
      if(photographedStreet(e.s))baskets(local,u,U,high(u),high(U));
      hedge(local,side);
    }
  }
}

export function makeCquGardens(env,sites){
  if(!sites?.length)return [];
  finishes(env);
  passages(env,sites);
  const plants=[];
  for(const e of cquApproaches(sites,env.ground).entries){
    const local=kit(env,e);
    if(e.s.index===95&&e.s.road===696)fifthGarden(local);
    path(local);
    entrance(local);
    for(const side of [-1,1])garden(local,side,plants);
  }
  return plants;
}
