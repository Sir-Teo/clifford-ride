import {southLobby} from './horizon-south.js';
import {eastLobby} from './horizon-east.js';
import {northLobby} from './horizon-bend.js';
import {horizonDoors,horizonWest} from './horizon-west.js';
import {northTower} from './yihu-north-plan.js';
import {riseTower} from './yihu-rise-plan.js';
import {eastTower} from './yihu-east-plan.js';
import {deckPart} from './wonderland-terrace.js';
// Inferred entrances. Building numbers and footprints are from the map.
// All coordinates use the clockwise rings produced by makeBuildings.
import {oneDoor} from './yihu-one-entry.js';
function bounds(p){
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  return {p,left:Math.min(...xs),right:Math.max(...xs),north:Math.min(...zs),south:Math.max(...zs)};
}

// Segment vs the entrance rectangle in its own axes, with an optional
// setback on all sides. Also catches short edges between the corners.
function crosses({x,z,dx,dz,half,depth},a,b,pad=0){
  const u=(a[0]-x)*dx+(a[1]-z)*dz,v=(a[1]-z)*dx-(a[0]-x)*dz;
  const s=(b[0]-x)*dx+(b[1]-z)*dz,t=(b[1]-z)*dx-(b[0]-x)*dz;
  const w=half+pad,h=depth+pad,l=.015-pad;
  if(Math.max(u,s)<-w||Math.min(u,s)>w||Math.min(v,t)<l||Math.max(v,t)>h)return false;
  return Math.abs(u*(t-v)-(v-(h+l)/2)*(s-u))<=w*Math.abs(t-v)+(h-l)/2*Math.abs(s-u);
}

export function lobbyIndex({buildings,water,shore,yihuOne,yihuDrive,yihuEast,yihuRise,yihuNorth},roads,{pts,inside,ground}){
  const structures=buildings.map(b=>bounds(pts(b[4])));
  const pond=water.map(([,r])=>bounds(pts(r)));
  const mall=structures[buildings.findIndex(b=>b[0]===3&&b[3]==='祈福缤纷世界')];
  // Lobbies of the shopping centre open onto the common deck, not onto the
  // low roof along 鸿福路.
  const plate=mall&&{...mall,p:deckPart(mall.p)};
  const streets=[];
  for(const r of roads)for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],len=dx*dx+dz*dz;
    if(len)streets.push({...bounds([a,b]),a,b,dx,dz,len,width:r.w/2,c:r.c});
  }
  return (bi,p,base,deck=null)=>{
    const b=buildings[bi];
    if(b[0]!==2||!b[2]||!b[3])return null;
    const {left,right,north,south}=bounds(p);
    const near=gap=>r=>r.right>left-gap&&r.left<right+gap&&r.south>north-gap&&r.north<south+gap;
    const rings=structures.filter(near(6)).map(r=>deck!==null&&r===mall?plate:r).concat(pond.filter(near(6)));
    const paths=streets.filter(near(65));
    // A photographed lobby on the south side of 1座. The nearer west
    // kerb follows a solid sandstone end wall without a street door.
    const one=bi===1124&&yihuOne&&p[0][0]===139.7&&p[1][0]===163;
    // The A and B entrances of 5 and 6 both face 倚湖路. The shorter
    // walk east from 6 goes to a blind end wall on the scooter alley.
    const pair=yihuDrive?.pair&&(bi===1126||bi===1128);
    const turn=yihuRise&&riseTower(bi);
    const east=yihuEast&&eastTower(bi);
    const last=yihuNorth&&northTower(bi);
    const hall=shore?.north&&b[1]===17?eastLobby(b[3],p,bi):null;
    const bend=shore?.north&&b[1]===17?northLobby(b[3],p,bi):-1;
    // Three shallow steps on the garden side. The old 2.15 m rectangle
    // ran into the rising soil and sent 6座 around the corner.
    const garden=shore?.north&&b[1]===17?southLobby(b[3],p,bi):-1;
    let best=null;
    for(let i=0;i<p.length;i++){
      if((one||pair||turn&&bi===1132||last&&bi!==1129)&&i!==0)continue;
      if((east||turn&&bi!==1132||last&&bi===1129)&&i!==13)continue;
      const [x0,z0]=p[i],[x1,z1]=p[(i+1)%p.length],L=Math.hypot(x1-x0,z1-z0);
      if(L<4.7)continue;
      const dx=(x1-x0)/L,dz=(z1-z0)/L,shift=i===hall?.edge?hall.shift:0;
      const x=(x0+x1)/2+dx*shift,z=(z0+z1)/2+dz*shift;
      const half=Math.min(3.25,L/2-.16),depth=i===garden?1.82:2.15;
      const entry={edge:i,x,z,dx,dz,half,depth,length:L,name:b[3]};
      const px=x-dz,pz=z+dx;
      if(rings.some(r=>{
        if(inside(r.p,px,pz)!==(deck!==null&&r===plate))return true;
        // Above the shops, leave circulation space between the stairs
        // and the parapet. A doorway in a narrow outer ledge is unusable.
        const clearance=deck===null?entry:{...entry,depth:5.5};
        return r.p.some((a,j)=>crosses(clearance,a,r.p[(j+1)%r.p.length]));
      }))continue;
      let street=60;
      if(deck===null)for(const r of paths){
        if(r.c<=7&&crosses(entry,r.a,r.b,r.width+.3)){street=-Infinity;break}
        const f=Math.max(0,Math.min(1,((x-r.a[0])*r.dx+(z-r.a[1])*r.dz)/r.len));
        const u=r.a[0]+r.dx*f-x,v=r.a[1]+r.dz*f-z,d=Math.hypot(u,v),forward=v*dx-u*dz;
        if(forward>0)street=Math.min(street,d-r.width+8*(1-forward/d)+(r.c<5?10:0));
      }
      if(street===-Infinity)continue;
      const levels=[];
      for(const s of [-half,0,half])for(const d of [0,1,depth])
        levels.push(deck??ground(x+s*dx-d*dz,z+s*dz+d*dx));
      const low=Math.min(...levels),high=Math.max(...levels);
      const y=Math.min(base,high+.12);
      if(high>y-.015)continue;
      const score=(i===garden||i===bend||i===hall?.edge?-100:0)+street+7*(high-low)+3*(base-y)-Math.min(14,L)*.4;
      if(!best||score<best.score)best={...entry,y,base,low,score};
    }
    // A short paved landing. Stop at the first obstacle or road kerb.
    if(best){
      if(hall?.edge===best.edge){
        best.horizon=true;
        best.east=hall;
        best.sill=best.y+(hall.shift?-.041:.365);
      }
      if(garden===best.edge){
        best.south=parseInt(b[3]);
        best.horizon=true;
      }
      if(bend===best.edge)best.horizon=best.north=true;
      if(shore&&best.edge===9&&b[1]===17&&horizonWest(b[3],p))best.horizon=true;
      if(one)best.yihuOne=true;
      if(east||turn||last)best.yihuDrive=bi;
      if(yihuDrive&&best.edge===0&&(pair||bi===1125||bi===1127))best.yihuDrive=bi;
      best.apron=best.depth;
      if(deck===null)for(let d=best.depth+.1;d<5.5;d+=.1){
        const shape={...best,depth:d,half:1.36};
        if(paths.some(r=>crosses(shape,r.a,r.b,r.width+.16))||
           rings.some(r=>r.p.some((a,j)=>crosses(shape,a,r.p[(j+1)%r.p.length]))))break;
        best.apron=d;
      }
    }
    return best;
  };
}

// All block plates share a single texture. A cell is 256 by 128 pixels.
export function lobbyPlates(names,g){
  const uv=new Map();
  g.fillStyle='#163c3a';
  g.fillRect(0,0,1024,2048);
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold 78px "Noto Serif CJK SC","Songti SC",serif';
  g.strokeStyle='#c79853';g.lineWidth=3;
  for(const [i,name] of [...new Set(names)].entries()){
    const x=i%4*256,y=Math.floor(i/4)*128;
    g.strokeRect(x+11,y+11,234,106);
    g.fillStyle='#0a1a15';g.fillText(name,x+130,y+66,210);
    g.fillStyle='#ffe8b1';g.fillText(name,x+128,y+63,210);
    const l=(x+5)/1024,r=(x+251)/1024,t=1-(y+5)/2048,b=1-(y+123)/2048;
    uv.set(name,[[l,b],[r,b],[r,t],[l,t]]);
  }
  // Pack the twelve glass plaques into the two spare cells on the
  // compact atlas. The 5 and 6 numerals appear only on garden markers.
  const idx=uv.size;
  g.font='bold 62px Georgia,serif';
  for(const [i,label] of [1,2,3,'A','B','C'].entries()){
    const cell=idx+Math.floor(i/3),x=cell%4*256+5+83*(i%3),y=Math.floor(cell/4)*128+4;
    g.fillStyle='#acc2b7';g.fillRect(x,y,80,80);
    g.fillStyle='#172222';g.fillText(label,x+40,y+42,67);
    const l=(x+4)/1024,r=(x+76)/1024,t=1-(y+4)/2048,b=1-(y+76)/2048;
    uv.set('倚湖湾'+(i<3?i+1:i+2),[[l,b],[r,b],[r,t],[l,t]]);
  }
  // Use the remaining 41 pixels at the bottom of the same two cells
  // for all six two-digit entrance numbers.
  g.font='bold 36px Georgia,serif';
  for(const [i,n] of [10,11,12,13,15,16].entries()){
    const cell=idx+Math.floor(i/3);
    const x=cell%4*256+7+81*(i%3),y=Math.floor(cell/4)*128+86;
    g.fillStyle='#acc2b7';g.fillRect(x,y,76,41);
    g.fillStyle='#172222';g.fillText(n,x+38,y+21,63);
    const l=(x+9)/1024,r=(x+67)/1024,t=1-(y+2)/2048,b=1-(y+39)/2048;
    uv.set('倚湖湾'+n,[[l,b],[r,b],[r,t],[l,t]]);
  }
  return uv;
}

export const lobbyRisers=({y,low})=>Math.min(5,Math.max(1,Math.ceil((y-low)/.16)));

export function buildLobby(entry,box,buf,uv,ground,sign){
  if(entry.horizon)return horizonDoors(entry,box,buf,uv);
  if(entry.yihuOne||entry.yihuDrive)return oneDoor(entry,box,buf,uv,ground);
  const {x,z,dx,dz,half,depth,length,y,name,low,base}=entry;
  const point=(s,h,d)=>[x+dx*s-dz*d,y+h,z+dz*s+dx*d];
  const angle=Math.atan2(-dz,dx);
  const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...point(s,h,d),w,H,D,c,angle);
  const trim='#efe5cf',bronze='#a27d4d',dark='#263431',stone='#c0ac90';
  const pane=(s,h,w,H)=>{
    block(s,h,.064,w,H,.08,'#82a0a4',h===0?'lobbyGlass':'foyer');
    block(s,h+H*.62,.113,w,.038,.03,bronze,'metal');
    block(s,h+.08,.115,w,.12,.04,dark,'metal');
  };
  // Stone treads extend down through the sampled terrain on the downhill side.
  const rise=y-low,count=lobbyRisers(entry);
  for(let j=0;j<count;j++){
    const d=depth-.265*j;
    block(0,-rise-.25,d/2,half*2-.12,.25+rise*(j+1)/count,d,j===count-1?trim:'#9e978c');
  }
  if(entry.apron>depth){
    const pad=buf('pave',x,z),n=Math.ceil((entry.apron-depth+.26)/.6);
    const foot=(i,j)=>{
      const d=depth-.26+(entry.apron-depth+.26)*j/n;
      const p=point(i*1.36,0,d);
      p[1]=ground(p[0],p[2])+.055;
      return p;
    };
    for(let j=0;j<n;j++)for(let i=-1;i<1;i++){
      const corners=[foot(i,j),foot(i+1,j),foot(i+1,j+1),foot(i,j+1)];
      pad.quad(...corners,[0,1,0],corners.map(([u,,v])=>[u*.52,v*.52]),[.85,.79,.69]);
    }
  }
  const span=half-.61;
  for(const sign of [-1,1]){
    pane(sign*.5,0,.96,2.47);
    pane(sign*(span+1)/2,0,span-1,2.47);
    for(const u of [1,span])block(sign*u,0,.13,.066,2.52,.094,dark,'metal');
    block(sign*.13,.69,.21,.038,1.04,.055,'#e7c680','metal');
    for(const h of [.75,1.67])block(sign*.13,h,.16,.038,.04,.125,bronze,'metal');
    block(sign*(half-.35),0,.37,.52,2.48,.72,stone);
    for(const h of [0,2.21])block(sign*(half-.35),h,.4,.60,.25,.78,trim);
    // A pair of sidelights on the longer elevations, repeated at bay spacing.
    const width=length*.5-half-.2,n=Math.floor(width/2.8);
    for(let i=0;i<n;i++){
      const u=sign*(half+(i+.5)*width/n);
      pane(u,.6,1.72,1.72);
      block(u,.51,.13,1.91,.09,.26,trim);
      block(u,.6,.13,.06,1.72,.05,dark,'metal');
    }
  }
  block(0,0,.13,.054,2.5,.09,dark,'metal');
  block(0,2.4,.93,half*2-.16,.13,1.86,bronze,'metal');
  block(0,2.53,1,half*2,.23,2,trim);
  block(0,2.76,.93,half*2-.12,.08,1.86,stone);
  block(0,2.29,2,1.25,.54,.09,bronze,'metal');
  if(sign)sign(name,...point(0,2.56,2.052),angle,1.19,.5,{bg:'#163c3a',fg:'#ffe8b1',glow:.82,pixelsPerMetre:84});
  else buf('blockNumber',x,z).quad(point(-.595,2.31,2.052),point(.595,2.31,2.052),
    point(.595,2.81,2.052),point(-.595,2.81,2.052),[-dz,0,dx],uv.get(name),[1,1,1]);
  if(base-y>1.1)pane(0,2.97,span*2,base-y-.36);
}

// Skip only generated street clutter close to a ground entrance. Keep all
// map items on the roads below the shopping centre's elevated entrances.
export function clearLobbyApproaches(tops,items){
  const cells=new Map();
  const key=(x,z)=>Math.floor(x/16)*8192+Math.floor(z/16);
  for(const {lobby:e,lo} of tops){
    if(!e||e.base!==lo)continue;
    for(const u of [-8,8])for(const v of [-8,8]){
      const k=key(e.x+u,e.z+v);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(e);
    }
  }
  let write=0;
  for(const item of items){
    const {x,z,k}=item;
    const match=cells.get(key(x,z))?.some(e=>{
      const s=(x-e.x)*e.dx+(z-e.z)*e.dz,d=(z-e.z)*e.dx-(x-e.x)*e.dz;
      const padding=k===4?2.4:k===3?.2:.8;
      return d>-.1&&d<Math.max(e.apron,e.depth+.7)+padding&&Math.abs(s)<e.half+padding;
    });
    if(!match)items[write++]=item;
  }
  items.length=write;
}

// A softly lit lift lobby behind the reflective doors. The same panel is
// used across entrances and fades with the game's existing night control.
export function lobbyLight(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const wash=(a,b)=>{
    const f=g.createLinearGradient(0,0,0,512);
    f.addColorStop(0,a);f.addColorStop(.68,b);f.addColorStop(1,a);
    return f;
  };
  rect(0,0,256,512,wash('#ffe3ba','#654d39'));
  rect(0,88,256,272,wash('#f1c28a','#ba8e60'));
  rect(0,88,256,8,'#52331a');
  rect(52,119,152,241,'#67432c');
  rect(59,127,138,233,wash('#6c4f3c','#cda775'));
  rect(126,127,4,233,'#503622');
  rect(110,101,36,12,'#553b30');
  rect(220,225,10,40,'#805739');
  for(const x of [25,231]){
    const glow=g.createRadialGradient(x,143,1,x,143,70);
    glow.addColorStop(0,'#ffefd2');glow.addColorStop(1,'rgba(255,224,165,0)');
    rect(x-70,73,140,140,glow);rect(x-5,119,10,44,'#fff6dd');
    rect(x-16,36,32,5,'#fff8dc');
  }
  rect(0,360,256,152,wash('#bda17d','#634534'));
  for(const y of [380,416,481])rect(0,y,256,2,'#64452e');
  for(const x of [0,250])rect(x,0,6,512,'#150f0b');
}
