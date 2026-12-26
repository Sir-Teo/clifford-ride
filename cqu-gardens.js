// 祈福新邨 C区. The two blue plates, porcelain-tile boundary walls,
// decorative ironwork and potted flowers follow the street photographs.
// Street names come from the map. Individual addresses, open gates,
// planting and replacement privacy panels are illustrative.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping} from './lib/three.module.min.js';
import {cquPoint,cquRoads} from './cqu-site.js';
import {spatialHash} from './navigation.js';

const door=10.8,half=.95,apron=.07;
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
  const left=limit(s,-half),right=limit(s,half);
  const lip=s.road===4?.26:.13;
  const y=(u,v)=>grade(s,ground,u,v);
  const start=door+.54,end=Math.min(left,right)-.36;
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
  return {s,start,end,steps,surface,gate:cquGate(s).v};
}

function approaches(sites,ground){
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
  const result={entries,grid,ground};
  cache.set(sites,result);
  return result;
}

export function cquLift(x,z,sites,ground){
  if(!sites?.length)return 0;
  for(const {s,surface,gate} of approaches(sites,ground).grid.get(x,z)){
    const u=x-s.x,v=(z-s.z-u*s.slope)*s.side;
    if(Math.abs(u)>s.width/2+1e-6||v<door-1e-6||v>limit(s,u)+1e-6)continue;
    if(Math.abs(u)<=half+1e-6)return Math.max(0,surface(u,v)-ground(x,z));
    if(v>=gate)return apron;
  }
  return 0;
}

function finishes({mats,cv,tx,roads}){
  if(mats.cquIron)return;
  // Open bars with the narrow row of iron rings at the foot and
  // lance-shaped finials. Repeated texture keeps the slim bars legible.
  const [iron,g]=cv(128,256);
  g.fillStyle=g.strokeStyle='#ffffff';
  g.lineWidth=5;
  for(const x of [32,96]){
    g.fillRect(x-3,14,6,242);
    g.beginPath();g.arc(x,228,26,0,2*Math.PI);g.stroke();
    g.beginPath();g.moveTo(x,0);g.lineTo(x-10,19);g.lineTo(x+10,19);g.fill();
  }
  for(const y of [29,198,251])g.fillRect(0,y,128,5);
  const bars=tx(iron);
  if(bars)bars.wrapS=bars.wrapT=RepeatWrapping;
  mats.cquIron=new MeshStandardMaterial({map:bars,vertexColors:true,roughness:.53,alphaTest:.37,side:DoubleSide});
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
  const tile=mats.cquTile?'cquTile':'plain';
  const point=([u,y,v])=>{const [x,z]=cquPoint(s,u,v);return [x,y,z]};
  const collision=(u,v,U,V)=>walls.push([...cquPoint(s,u,v),...cquPoint(s,U,V)]);
  const quad=(m,p,c,uv)=>{
    const [a,b,q,d]=p.map(point);
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2];
    const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X,len=Math.hypot(nx,ny,nz);
    if(len<1e-9)return;
    const scale=m==='cquTile'?1/2.56:.52;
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

function path({s,gate,at,quad,steps,start,end,surface}){
  const a=s.width/2;
  const foot=([u,y,v])=>[u,Math.min(at(u,v),y)-.26,v];
  const fascia=(p,q)=>quad('plain',[foot(p),foot(q),q,p],'#a09b8e');
  for(const sign of [-1,1]){
    const n=Math.ceil((a-half)/2.9);
    const corner=(i,outer)=>{
      const u=sign*mix(half,a,i/n),v=outer?limit(s,u):gate;
      return [u,at(u,v)+apron,v];
    };
    for(let i=0;i<n;i++){
      const p=[corner(i,false),corner(i,true),corner(i+1,true),corner(i+1,false)];
      quad('lane',p,'#c7c3bd',p.map(([u,,v])=>[u*.31,v*.31]));
      if(i===n-1&&(sign<0?s.first:s.last))fascia(p[2],p[3]);
    }
  }
  function tread(v,V,h,H,c,join=false){
    const edge=u=>join?[u,surface(u,limit(s,u)),limit(s,u)]:[u,H,V];
    const p=[[-half,h,v],edge(-half),edge(half),[half,h,v]];
    quad('pave',p,c,p.map(([u,,v])=>[u*.59,v*.59]));
    fascia(p[0],p[1]);fascia(p[2],p[3]);
    if(join)fascia(p[1],p[2]);
  }
  const h=surface(0,start),H=surface(0,end);
  tread(door,start,h,h,'#b7b5aa');
  if(!steps)tread(start,end,h,H,'#d5cdbc');
  for(let i=0;i<steps;i++){
    const v=mix(start,end,i/steps),V=mix(start,end,(i+1)/steps);
    const y=surface(0,v),Y=surface(0,V),top=Math.max(y,Y),lip=Y>y?v:V;
    tread(v,V,top,top,'#dcd7cb');
    quad('plain',[[-half,y,lip],[half,y,lip],[half,Y,lip],[-half,Y,lip]],'#a8a093');
  }
  tread(end,0,H,0,'#bdb7aa',true);
}

const iron='#302d29',cream='#e4e0cf',stained='#cbc5b2';
const strip=n=>[[0,0],[n,0],[n,1],[0,1]];
function entrance({s,gate,at,post,quad,face,surface,collision}){
  const centre=gate-.24,h=Math.max(s.base+1.85,surface(0,centre)+2.04);
  const i=cquRoads.indexOf(s.road),x=i%4*192,y=Math.floor(i/4)*120;
  const uv=strip(1).map(([u,v])=>[(x+3+(s.side>0?u:1-u)*186)/768,1-(y+3+(1-v)*114)/720]);
  for(const side of [-1,1]){
    const u=side*1.26;
    post(u,centre,.60,.48,at(u,centre)-.32,h,cream);
    face('cquPlate','#ffffff',u-.154,u+.154,gate+.008,h-.32,h-.128,uv);
    // Leaves hinged inwards, entirely behind the piers when open.
    const U=.96*side,V=centre-.965;
    const y=Math.max(surface(U,V),surface(U,centre))+.12;
    quad('cquIron',[[U,y,V],[U,y,centre],[U,h-.12,centre],[U,h-.12,V]],iron,strip(3));
    for(const v of [centre,V])post(U,v,.035,.043,y,h-.125,iron,'metal');
    collision(U,V,U,gate);
  }
}

function garden({s,gate,at,tile,post,quad,face,collision,random},side,plants){
  const a=s.width/2,end=side<0?s.first:s.last;
  const u=side*1.56,U=side*a,v=gate-.12;
  const colour=random()<.48?cream:stained;
  const low=Math.min(at(u,v),at(U,v))-.34;
  const y=Math.max(s.base+.67,at(u,v)+.89),Y=Math.max(s.base+.67,at(U,v)+.89);
  const panel=(m,c,f,l,h,uv)=>quad(m,[[u,y+l,f],[U,Y+l,f],[U,Y+h,f],[u,y+h,f]],c,uv);
  for(const f of [gate,gate-.24])quad(tile,[[u,low,f],[U,low,f],[U,Y,f],[u,y,f]],colour);
  quad(tile,[[u,y,gate],[U,Y,gate],[U,Y,gate-.24],[u,y,gate-.24]],cream);
  panel('cquIron',iron,v,0,1.06,strip(Math.round(Math.abs(U-u)/.32)));
  panel('metal','#423a31',v+.016,.94,.975);
  if(random()<.21)panel('plain',random()<.6?'#475939':'#53605e',v-.027,.13,.91);
  collision(side*.96,v,U,v);

  // One small raised bed behind each rail. A few families also use
  // the wider end posts as stands for terracotta pots.
  const k=.35+.3*random(),X=mix(u,U,k),z=gate-.57,t=mix(y,Y,k)-.23;
  post(X,z,Math.min(1.9,Math.abs(U-u)*.5),.51,low,t,'#a0967e','plain');
  const add=(x,y,v,size,flower)=>{
    const [X,Z]=cquPoint(s,x,v);
    plants.push({x:X,z:Z,k:2,s:size,y,c:flower?[2.84,.5,.81]:[1.09,1.34,.78]});
  };
  add(X,t-.027,z,.34+random()*.09,random()<.19);

  // The shared party wall and post belong to the home on the west.
  if(side<0&&!end)return;
  const edge=side*(a-(end?.105:0)),pivot=side*(a-(end?.2:0));
  const top=Y+1.125;
  post(pivot,gate-.21,.4,.42,low,top,colour);
  if(random()<.41){
    post(pivot,gate-.22,.26,.26,top,top+.21,random()<.5?'#995a3e':'#5e6761','plain');
    add(pivot,top+.19,gate-.22,.27,random()<.4);
  }
  const rear=11.4,bottom=Math.min(low,at(edge,rear)-.3);
  const head=Math.max(top,s.base+2.1,(s.eastBase??s.base)+2.1);
  for(const x of [edge-.1,edge+.1])quad(tile,[[x,bottom,rear],[x,bottom,gate-.4],
    [x,top,gate-.4],[x,head,rear]],cream);
  quad(tile,[[edge-.1,head,rear],[edge+.1,head,rear],[edge+.1,top,gate-.4],[edge-.1,top,gate-.4]],cream);
  collision(edge,rear,edge,v);
}

export function makeCquGardens(env,sites){
  if(!sites?.length)return [];
  finishes(env);
  const plants=[];
  for(const e of approaches(sites,env.ground).entries){
    const local=kit(env,e);
    path(local);
    entrance(local);
    for(const side of [-1,1])garden(local,side,plants);
  }
  return plants;
}
