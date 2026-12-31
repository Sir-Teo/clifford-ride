import {fulinPath,fulinPathLift} from './bqu-walk.js';
// 福临 · B区. Roof widths, street alignments and the entrance side come
// from the site plan. Individual ironwork, glazing and plants are inferred
// from examples, including the photographed pair of recessed doors.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping} from './lib/three.module.min.js';
import {bquDoor,bquPoint,bquRoads} from './bqu-site.js';
import {spatialHash} from './navigation.js';
import {fulinPatio,tenthShade} from './bqu-patios.js';

const door=10.8,half=.66,apron=.07;
const mix=(a,b,t)=>a+(b-a)*t;
const limit=(s,u)=>s.apron?s.apron(u):s.kerb(u)-(s.road===4?2.1:0);
const grade=(s,ground,u,v)=>ground(...bquPoint(s,u,v));
const cache=new WeakMap();

export function bquGate(s){
  const u=bquDoor(s);
  return {u,v:12.94,half,reach:limit(s,u)};
}

// A level sill, short flight or ramp, and a splayed connection to the
// street. The wheel follows the line of the stair nosings, then the same
// diagonal as the kerb triangle. 绿怡南路 already has a raised sidewalk.
function approach(s,ground){
  const {u:centre,v:gate}=bquGate(s);
  const left=limit(s,centre-half),right=limit(s,centre+half);
  const lip=s.kerb(centre)-limit(s,centre)>.05?.26:.13;
  const y=(u,v)=>grade(s,ground,centre+u,v);
  const start=door+.54,end=Math.min(left,right)-.36;
  const a=y(-half,left)+lip,b=y(half,right)+lip;
  const H=Math.max(a,b,y(-half,end)+.109,y(half,end)+.109);
  const h=s.base+.007,run=end-start,rise=H-h;
  const steps=Math.abs(rise)>.105*run?Math.ceil(Math.abs(rise)/.164):0;
  function surface(u,v){
    if(v<=start)return h;
    if(v<=end)return h+rise*(v-start)/run;
    const t=(u-centre+half)/(2*half),dz=v-end;
    if(dz<=t*(right-end))return H+(b-H)*dz/(right-end);
    return mix(H,b,t)+(a-H)*(dz-t*(right-end))/(left-end);
  }
  return {s,start,end,steps,surface,centre,gate};
}

function approaches(sites,ground){
  const cached=cache.get(sites);
  if(cached?.ground===ground)return cached;
  const grid=spatialHash(12),entries=[];
  for(const [i,s] of sites.entries()){
    const e=approach(s,ground);
    // Fill the short break between detached frontages. Leave the wider
    // planted walks between groups open to grass.
    const next=sites[i+1];
    const gap=s.last&&next?.first&&s.n===next.n&&s.side===next.side&&s.group===next.group
      ?next.x-s.x-(s.width+next.width)/2:0;
    e.gap=gap>0&&gap<6?gap:0;
    e.joined=!!entries.at(-1)?.gap;
    const a=s.width/2,points=[-a,a+e.gap].flatMap(u=>[door,limit(s,u)].map(v=>bquPoint(s,u,v)));
    const zs=points.map(p=>p[1]);
    grid.put(s.x-a-.01,Math.min(...zs)-.01,s.x+a+e.gap+.01,Math.max(...zs)+.01,e);
    entries.push(e);
  }
  const result={entries,grid,ground};
  cache.set(sites,result);
  return result;
}

export function bquLift(x,z,sites,ground){
  if(!sites?.length)return 0;
  if(x>690&&x<694&&sites[0].district!=='A'){
    const lift=fulinPathLift(x,z);
    if(lift)return lift;
  }
  for(const {s,surface,gate,centre,gap} of approaches(sites,ground).grid.get(x,z)){
    const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(u< -s.width/2-1e-6||u>s.width/2+gap+1e-6||v<door-1e-6||v>limit(s,u)+1e-6)continue;
    if(Math.abs(u-centre)<=half+1e-6)return Math.max(0,surface(u,v)-ground(x,z));
    if(v>=gate)return apron;
  }
  return 0;
}

function kit({buf,lin,walls,ground,mats,rng},entry){
  const {s}=entry,batches={},palette=new Map();
  const tile=mats.bquTile?'bquTile':'plain';
  const point=([u,y,v])=>{const [x,z]=bquPoint(s,u,v);return [x,y,z]};
  const collision=(u,v,U,V)=>walls.push([...bquPoint(s,u,v),...bquPoint(s,U,V)]);
  const quad=(m,p,c,uv)=>{
    const [a,b,q,d]=p.map(point);
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,len=Math.hypot(nx,ny,nz);
    if(len<1e-9)return;
    const scale=m==='bquTile'?1/2.56:.52;
    const u=Math.hypot(x,y,z)*scale,v=Math.hypot(X,Y,Z)*scale;
    const N=ny<0&&(m==='pave'||m==='lane')?-len:len;
    if(!palette.has(c))palette.set(c,lin(c));
    const B=batches[m]??=buf(m,s.x,s.z);
    B.quad(a,b,q,d,[nx/N,ny/N,nz/N],uv??[[0,0],[u,0],[u,v],[0,v]],palette.get(c));
  };
  const face=(m,c,u,U,v,y,Y,uv)=>quad(m,[[u,y,v],[U,y,v],[U,Y,v],[u,Y,v]],c,uv);
  function post(u,v,w,d,y,Y,c,m=tile){
    const l=u-w/2,r=u+w/2,a=v-d/2,b=v+d/2;
    face(m,c,l,r,b,y,Y);face(m,c,r,l,a,y,Y);
    for(const i of [r,l])quad(m,[[i,y,a],[i,y,b],[i,Y,b],[i,Y,a]],c);
    quad(m,[[l,Y,a],[l,Y,b],[r,Y,b],[r,Y,a]],c);
  }
  return {...entry,quad,post,face,collision,tile,random:rng(s.seed+61),
    at:(u,v)=>grade(s,ground,u,v)};
}

function path({s,gate,at,quad,steps,start,end,surface,centre,gap,joined},compact=false){
  const a=s.width/2;
  const foot=([u,y,v])=>[u,Math.min(at(u,v),y)-.26,v];
  const fascia=(p,q)=>quad('plain',[foot(p),foot(q),q,p],'#a09b8e');
  for(const sign of [-1,1]){
    const boundary=sign<0?-a:a+gap;
    const n=Math.ceil((Math.abs(boundary-centre)-half)/2.9);
    const corner=(i,outer)=>{
      const u=mix(centre+sign*half,boundary,i/n),v=outer?limit(s,u):gate;
      return [u,at(u,v)+apron,v];
    };
    for(let i=0;i<n;i++){
      const p=[corner(i,false),corner(i,true),corner(i+1,true),corner(i+1,false)];
      quad('lane',p,'#c7c3bd',p.map(([u,,v])=>[u*.31,v*.31]));
      if(i===n-1&&(sign<0?s.first&&!joined:s.last&&!gap))fascia(p[2],p[3]);
    }
  }
  function tread(v,V,h,H,c,join=false){
    const edge=u=>join?[u,surface(u,limit(s,u)),limit(s,u)]:[u,H,V];
    const p=[[centre-half,h,v],edge(centre-half),edge(centre+half),[centre+half,h,v]];
    quad('pave',p,c,p.map(([u,,v])=>[u*.59,v*.59]));
    fascia(p[0],p[1]);fascia(p[2],p[3]);
    if(join)fascia(p[1],p[2]);
  }
  const h=surface(centre,start),H=surface(centre,end);
  // The compact A and B walls start at 11.4 m. They cover the
  // recessed 10.8–11.34 m landing and both of its side faces.
  if(compact)steps=0;
  else tread(door,start,h,h,'#b7b5aa');
  if(!steps)tread(start,end,h,H,'#d5cdbc');
  for(let i=0;i<steps;i++){
    const v=mix(start,end,i/steps),V=mix(start,end,(i+1)/steps);
    const y=surface(centre,v),Y=surface(centre,V),top=Math.max(y,Y),lip=Y>y?v:V;
    tread(v,V,top,top,'#dcd7cb');
    quad('plain',[[centre-half,y,lip],[centre+half,y,lip],[centre+half,Y,lip],[centre-half,Y,lip]],'#a8a093');
  }
  tread(end,0,H,0,'#bdb7aa',true);
}


const black='#2f3030',brass='#caa159',cream='#e8e1ce';
const strip=n=>[[0,0],[n,0],[n,1],[0,1]];
export const fulinEntrance=s=>s.district!=='A'&&(s.index===247||s.index===248);

// The east end of Eighth and Ninth streets has long four-course glass
// block windows. The shorter walls with exposed gardens recur on the
// western pairs and the A terraces beyond the club. Keep the signed
// corners and unobserved streets on their existing plans.
export function terraceGarden(s){
  if(s.district==='A'){
    if(s.x<840&&[693,672,692,691,690].includes(s.road))return 'open';
  }else if(!fulinEntrance(s)){
    if([174,251,703].includes(s.road)&&s.x<818)return s.x>=690?'screen':'open';
    if(s.x<769&&[259,261,702,701,700].includes(s.road))return 'open';
  }
}

function finishes({mats,cv,tx,roads,night}){
  if(mats.bquIron)return;
  // The flower and scroll repeats are small enough to draw on one shared
  // cutout. The separate edge stiles retain a silhouette at grazing angles.
  const [iron,g]=cv(256,512);
  const dark='#292a2d',gold='#d9b568';
  g.fillStyle=dark;
  for(const x of [0,64,128,192,256])g.fillRect(x-4,48,8,464);
  for(const y of [61,125,383,490])g.fillRect(0,y,256,8);
  for(const x of [32,96,160,224]){
    g.fillStyle=gold;
    g.beginPath();g.moveTo(x,12);g.lineTo(x-13,49);g.lineTo(x+13,49);g.fill();
    g.fillRect(x-4,44,8,18);
    for(const y of [91,445]){
      g.beginPath();g.arc(x,y,24,0,Math.PI*2);g.lineWidth=6;g.strokeStyle=gold;g.stroke();
    }
  }
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=128+i*67,y=256+j*86;
    g.beginPath();g.moveTo(128,256);
    g.bezierCurveTo(128+i*42,256+j*7,x-41*i,y,x-27*i,y);
    g.lineWidth=9;g.strokeStyle=dark;g.stroke();
    g.beginPath();g.arc(x,y,28,Math.PI,2.7*Math.PI);
    g.strokeStyle=gold;g.lineWidth=8;g.stroke();
    g.beginPath();g.arc(x,y,8,0,2*Math.PI);g.fill();
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    g.beginPath();g.arc(128+16*Math.cos(a),256+16*Math.sin(a),10,0,2*Math.PI);g.fill();
  }
  const bars=tx(iron);
  if(bars)bars.wrapS=bars.wrapT=RepeatWrapping;
  mats.bquIron=new MeshStandardMaterial({map:bars,roughness:.45,metalness:.32,alphaTest:.40,side:DoubleSide});
  mats.bquLamp=new MeshStandardMaterial({color:0xfff3d7,roughness:.42,
    emissive:0xffd098,emissiveIntensity:0,side:DoubleSide});
  night.push([mats.bquLamp,1.31,0]);
  const [glass,b]=cv(192,192);
  b.fillStyle='#d6d5bd';b.fillRect(0,0,192,192);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*48+2,y=j*48+2;
    for(const [offset,colour] of [[0,'#465958'],[3,'#94b4ab'],[5,'#586f6c'],[8,(i+j)%3?'#698683':'#7f9386']]){
      b.fillStyle=colour;b.fillRect(x+offset,y+offset,45-2*offset,45-2*offset);
    }
    b.fillStyle='#cbddd0';b.fillRect(x+6,y+3,32,2);b.fillRect(x+3,y+6,2,26);
    b.fillStyle='#93a9a8';b.fillRect(x+9,y+28,19,6);
  }
  const blocks=tx(glass);
  if(blocks)blocks.wrapS=blocks.wrapT=RepeatWrapping;
  mats.bquGlass=new MeshStandardMaterial({map:blocks,emissiveMap:blocks,emissive:0xffdda3,
    emissiveIntensity:0,roughness:.29,side:DoubleSide});
  night.push([mats.bquGlass,.72]);
  mats.bquPorch=new MeshStandardMaterial({color:0xdcebe6,transparent:true,opacity:.68,
    depthWrite:false,roughness:.24,side:DoubleSide});
}

// Both estates use the same small enamel plate format, with different
// road prefixes. Each district only needs one material for all its gates.
function plates({mats,cv,tx,roads},ids,name,key){
  if(mats[key])return;
  const height=120*Math.ceil(ids.length/4);
  const [canvas,p]=cv(192*Math.min(4,ids.length),height);
  p.textAlign='center';p.textBaseline='middle';
  for(const [i,id] of ids.entries()){
    const x=i%4*192,y=Math.floor(i/4)*120;
    p.fillStyle='#135276';p.fillRect(x,y,192,120);
    p.lineWidth=3;p.strokeStyle='#cde6e6';p.strokeRect(x+6,y+6,180,108);
    p.fillStyle='#f5f7e9';p.font='bold 25px "Noto Sans CJK SC",sans-serif';
    // 福临十一街 is photographed. Extension of 福临 to other numbered
    // streets is an inference within B区 only. No invented unit numbers.
    const street=roads?.[id]?.n?.replace(/^福华/,name==='A'?'福祥':'福临');
    p.fillText(street||'祈福新邨',x+96,y+31,164);
    p.font='bold 52px "Noto Sans CJK SC",sans-serif';p.fillText(name+'区',x+96,y+79);
  }
  mats[key]=new MeshStandardMaterial({map:tx(canvas),roughness:.41,side:DoubleSide});
}

function gateway({s,centre,gate,at,post,quad,face,surface,collision,random},ids,key,lights){
  function light(u,v,y){
    const [x,z]=bquPoint(s,u,v);
    lights?.push({x,z,h:y-at(u,v)});
  }
  const hand=Math.sign(centre),a=s.width/2;
  const front=gate-.055,v=front-.245;
  const open=terraceGarden(s)==='open';
  const h=Math.max(s.base+1.91,surface(centre,v)+2.09)-(open?.67:0);
  const inner=centre-hand*.9;
  const pier=(u,w)=>{
    post(u,v,w,.49,at(u,v)-.3,h,cream);
    post(u,v,w+.054,.55,h,h+.064,'#b6a991');
    post(u,v,w+.093,.59,h+.064,h+.123,'#e7ddc6');
    collision(u-w/2,v,u+w/2,v);
  };
  pier(inner,.44);
  // Mirrored doors meet at a common pier. The western house builds it.
  const free=hand>0?s.last:s.first;
  if(free||hand>0){
    const w=a-Math.abs(centre)-.67;
    pier(hand*(a-(free?w/2:0)),free?w:2*w);
  }
  const i=ids.indexOf(s.road),x=i%4*192,y=Math.floor(i/4)*120;
  const uv=strip(1).map(([u,v])=>[(x+3+(s.side>0?u:1-u)*186)/(192*Math.min(4,ids.length)),1-(y+3+(1-v)*114)/(120*Math.ceil(ids.length/4))]);
  face(key,'#fff',inner-.134,inner+.134,front+.008,h-.446,h-.284,uv);
  const lamp=!fulinEntrance(s)&&random()<.43;
  if(s.road===692&&s.index===88){
    // Third Street. The globe is stone, with a blue box on the rail beside it.
    const x=inner+.427,y=h-.54,z=v+.19;
    post(x,z,.295,.177,y,y+.39,'#3e819b','metal');
    post(x,z,.322,.218,y+.39,y+.428,'#69a6c2','metal');
    face('metal','#1d343d',x-.1,x+.1,z+.089,y+.286,y+.315);
    face('metal','#7597a6',x-.06,x+.06,z+.089,y+.113,y+.156);
    post(inner,v,.34,.34,h+.123,h+.18,'#c1b39d');
    const ring=(j,i)=>{
      const a=i*Math.PI/5,b=(j-2.5)*Math.PI/5,r=.244*Math.cos(b);
      return [inner+r*Math.sin(a),h+.4+.236*Math.sin(b),v+r*Math.cos(a)];
    };
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const q=[ring(j,i),ring(j,i+1),ring(j+1,i+1),ring(j+1,i)];
      if(!j)q.push(...q.splice(0,2));
      quad('plain',q,'#d3c7b6');
    }
  }else if(lamp){
    post(inner,v,.16,.16,h+.124,h+.18,black,'metal');
    post(inner,v,.137,.137,h+.18,h+.366,'#ffe2a7','bquLamp');
    light(inner,v,h+.273);
    post(inner,v,.183,.183,h+.366,h+.426,black,'metal');
    post(inner,v,.061,.061,h+.426,h+.48,brass,'metal');
  }
  // Both half-leaves turn inward. Keep the approach open even on the
  // narrowest frontage, which has 21 cm between the path and party line.
  const hinge=v-.05,tip=hinge-.656,top=h-.094;
  const base=Math.max(surface(centre,tip),surface(centre,hinge))+.105;
  for(const sign of [-1,1]){
    const u=centre+sign*.69,U=centre+sign*.739;
    quad('bquIron',[[u,base,hinge],[U,base,tip],[U,top,tip],[u,top,hinge]],black,strip(1));
    post(U,tip,.046,.048,base,top-.08,black,'metal');
    post(U,tip,.058,.059,top-.08,top+.019,brass,'metal');
    collision(u,hinge,U,tip);
  }
  // The highlighted entrance on Eleventh Street has a translucent awning
  // supported by slender metal posts. Keep it below the terracotta eave.
  if(fulinEntrance(s)){
    const end=s.index===247;
    const left=end?-a+.04:centre-.835,right=centre+.835,back=11.45,edge=gate+(end?1.07:.28);
    const y=Math.max(h+.76,s.base+2.92);
    // Wide, milky sheets over the double gate, with the thinner purlins
    // showing through from below. The front rail sits behind the plates.
    for(const f of [.04,.42,.76]){
      const t=mix(back,edge,f),Y=y-.08*f;
      post((left+right)/2,t,right-left,.045,Y-.045,Y-.008,'#879795','metal');
    }
    // Cast a narrow wash down the ironwork from beneath the front rail.
    if(end){
      const u=left+1.08,t=edge-.32;
      post(u,t,1.02,.14,y-.176,y-.068,'#718082','metal');
      post(u,t,.94,.104,y-.215,y-.176,cream,'bquLamp');
      light(u,t,y-.215);
    }
    const glass=[[left,y,back],[left,y-.08,edge],[right,y-.08,edge],[right,y,back]];
    quad('bquPorch',glass,cream);
    for(const u of end?[left,left+1.06,left+2.12,left+3.18,centre,right]:[left,centre,right]){
      quad('metal',[[u-.022,y+.01,back],[u-.022,y-.07,edge],
        [u+.022,y-.07,edge],[u+.022,y+.01,back]],'#aeb8b6');
      if(u===left||u===right)post(u,end&&u===left?edge-.04:v,.046,.046,end&&u===left?at(u,edge):h+.123,y-.066,'#959d96','metal');
      if(end&&u===left)collision(u-.03,edge-.04,u+.03,edge-.04);
      if(u!==right&&u!==left)face('metal','#97a6a0',u-.024,u+.024,edge+.003,y-.145,y-.058);
    }
    face('metal','#9ba3a0',left,right,edge,y-.125,y-.073);
  }
}

// Boundary walls on the long side of each entrance. The glass panels are
// recessed into openings with sill, head and returns visible from the street.
function boundary({s,centre,gate,at,tile,post,quad,face,collision,random},plants){
  const a=s.width/2,hand=Math.sign(centre),v=gate-.12,back=v-.21;
  const l=centre-hand*1.12,r=-hand*a,w=Math.abs(l-r);
  const u=t=>l-hand*t,low=Math.min(at(l,v),at(r,v))-.35;
  const form=terraceGarden(s),screen=form==='screen',open=form==='open';
  const H=Math.max(s.base+1.63,at(l,v)+1.82,at(r,v)+1.82)+(screen?.28:open?-.61:0);
  const tint=screen?'#f3f3f0':['#e5dfcc','#dbd6c1','#dedbcf','#e0dac5'][Math.floor(random()*4)];
  const solid=(x,X,y,Y)=>{
    face(tile,tint,u(x),u(X),v,y,Y);face(tile,tint,u(X),u(x),back,y,Y);
  };
  const edge=(x,X,y,c)=>quad(tile,[[u(x),y,v],[u(X),y,v],[u(X),y,back],[u(x),y,back]],c);
  const patio=fulinPatio(s);
  const pierced=patio==='glass'||patio==='tiles'||s.district==='A'&&s.width>4.4&&random()<.36;
  const glazed=screen||(!open&&!fulinEntrance(s)&&!pierced&&(s.width>=7||random()<.48));
  if(s.district==='A'&&[399,585,586].includes(s.index)){
    // Low corner walls and planters are built together in aqu-corner.js.
  }else if(fulinEntrance(s)&&s.index===247){
    // The corner photo shows a closed iron double gate beside the green
    // post. The pedestrian entrance stays open to the east of the gate.
    const sill=Math.max(at(l,v),at(r,v))+.182;
    const end=w-.145,start=end-1.87,mid=(start+end)/2;
    post(u(mid),v+.024,end-start+.16,.43,low,sill,'#884739','kerb');
    post(u(mid),v+.224,end-start+.16,.062,low,sill-.051,'#663532','kerb');
    for(const i of [start,mid,end]){
      post(u(i),v-.046,.066,.095,sill-.03,H+.145,black,'metal');
      post(u(i),v-.046,.107,.123,H+.145,H+.201,brass,'metal');
    }
    for(const i of [start,mid]){
      const j=i+(end-start)/2;
      face('bquIron',black,u(i),u(j),v-.033,sill+.043,H+.184,strip(1));
      for(const h of [sill+.084,H-.09])
        post(u((i+j)/2),v-.033,j-i,.061,h,h+.042,black,'metal');
    }
    solid(0,start,low,H-1.17);edge(0,start,H-1.17,cream);
    face('bquIron',black,l,u(start),v-.08,H-1.17,H,strip(2));
    for(const t of [start-.23,end-.136]){
      const x=u(t),z=v+.35,top=at(x,z)+.39;
      post(x,z,.29,.28,low,top,'#965541','kerb');
      post(x,z,.338,.32,top-.053,top,'#bd8159','kerb');
      const [X,Z]=bquPoint(s,x,z);
      plants.push({x:X,z:Z,k:2,s:.383,y:top-.035,c:[1.22,1.37,.78]});
      collision(x-.16,z,x+.16,z);
    }
  }else if(pierced){
    // Stone balusters with coloured ceramic infill on the A2 terraces.
    const base=H-(open?.78:1.23),rail=H-(open?.10:.55);
    solid(0,w,low,base);edge(0,w,base,cream);
    solid(0,w,rail,rail+.092);edge(0,w,rail+.092,cream);
    const n=Math.ceil(w/.255),tone=random()<.35?'#8db5a0':cream;
    for(let i=0;i<n;i++){
      const x=u((i+.5)*w/n);
      post(x,v-.094,.086,.105,base,rail,tone);
      post(x,v-.094,.138,.149,base+.132,base+.34,tone);
    }
  }else if(glazed){
    const n=Math.max(1,Math.round(w/(screen?3.36:2.44))),span=w/n;
    const bottom=H-(screen?1.36:1.11),top=H-(screen?.51:.33);
    solid(0,w,low,bottom);solid(0,w,top,H);
    for(let i=0;i<n;i++){
      const start=i*span,end=start+span;
      const margin=screen?.405:.236;
      const left=start+margin,right=end-margin;
      solid(start,left,bottom,top);solid(right,end,bottom,top);
      edge(left,right,bottom,'#bbb5a6');edge(left,right,top,'#888778');
      for(const t of [left,right])quad(tile,[[u(t),bottom,v],[u(t),bottom,back],
        [u(t),top,back],[u(t),top,v]],tint);
      face('bquGlass','#fff',u(left),u(right),v-.083,bottom,top,
        strip(Math.max(1,Math.round((right-left)/.192)/4)));
      face(tile,'#bcb7a5',u(left),u(right),v+.009,bottom-.054,bottom);
    }
    edge(0,w,H,cream);
  }else{
    const h=H-(open?.69:fulinEntrance(s)?1.25:1.02);
    solid(0,w,low,h);edge(0,w,h,cream);
    face('bquIron',black,l,r,v-.094,h,H,strip(Math.max(2,Math.round(w/.61))));
    for(let i=1;i<w/1.56;i++){
      const x=u(i*1.56);
      post(x,v-.094,.047,.047,h,H-.036,black,'metal');
    }
  }
  collision(l,v-.09,r,v-.09);
  // Grow low flowers in the strip between glazing and balcony. Keep
  // the soil below the ground-floor air conditioners and off the path.
  const z=gate-.644,bed=u(w*.5),soil=Math.max(at(bed,z)+.18,s.base+.069);
  if(patio!=='tiles')post(bed,z,Math.min(1.88,w*.65),.49,low,soil,'#ac9279','plain');
  for(const dx of patio==='tiles'?[]:w<2.5?[0]:[-.38,.38]){
    const [x,Z]=bquPoint(s,bed+dx,z);
    plants.push({x,z:Z,k:2,s:open?.52+.078*random():.34+.073*random(),y:soil-.031,
      stretch:open?2.01+random()*.72:1,
      c:random()<.17?[2.94,.53,.74]:[1.15,1.33,.83]});
  }
  // Place only one wall on a shared boundary. Turn a tiled edge back
  // toward the jamb to enclose the first and last houses in each group.
  for(const sign of [-1,1]){
    const free=sign>0?s.last:s.first;
    if(sign<0&&!free)continue;
    const x=sign*(a-(free?.083:0)),y=open?H+.12:Math.max(H+.17,s.base+2.03);
    if(s.district==='A'&&[399,585,586].includes(s.index)&&sign!==hand)continue;
    const t=sign===hand?gate-.49:v-.07;
    const rear=11.33;
    for(const U of [x-.078,x+.078])quad(tile,[[U,low,rear],[U,low,t],[U,y,t],[U,y,rear]],tint);
    quad(tile,[[x-.078,y,rear],[x+.078,y,rear],[x+.078,y,t],[x-.078,y,t]],cream);
    collision(x,rear,x,t);
    if(sign!==hand)post(x,t,.19,.21,low,y,cream);
  }
}

// Compact streets share the apron limits and walk profile with the full
// entrances. A ramp through the stair nosings matches the wheel surface.
export function bquAprons(env,sites){
  if(!sites?.length)return;
  for(const e of approaches(sites,env.ground).entries){
    if(env.roads[e.s.road]?.i!==e.s.road)continue;
    path(kit(env,e),true);
  }
}

// The two compact houses at the Eleventh Street sign retain the iron
// leaves, open pedestrian entrances and canopy. Their aprons already
// came from bquAprons, so draw the vertical structures only.
export function compactFulinGardens(env,sites){
  const plants=gardens(env,sites.filter(s=>fulinEntrance(s)||fulinPatio(s)),[261],null,false);
  return plants.concat(fulinPath(env));
}

export function makeBquGardens(env,sites,ids=bquRoads,details=null){
  return gardens(env,sites,ids,details,true);
}

function gardens(env,sites,ids,details,includePath){
  if(!sites?.length)return [];
  finishes(env);
  const name=sites[0].district??'B',key=name==='A'?'aquPlate':'bquPlate';
  plates(env,ids,name,key);
  const plants=[];
  const patios=[];
  for(const e of approaches(sites,env.ground).entries){
    const local=kit(env,e);
    if(fulinPatio(e.s))patios.push(local);
    if(!includePath&&!fulinEntrance(e.s))continue;
    if(includePath)path(local);
    gateway(local,ids,key,env.canopyLamps);
    boundary(local,plants);
    details?.(local,plants);
  }
  for(const local of patios)tenthShade(local);
  return plants;
}

export {approaches as bquApproaches};
