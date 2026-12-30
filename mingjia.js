// 祈福名家幼儿园 · projected local roof trace. See docs/mingjia-evidence.md.
// Local u increases towards the east end of the roof. v increases uphill
// from the north forecourt. All plan points are metres unless packed.
import * as T from './lib/three.module.min.js';
import {grassShoulders,shoulderLift} from './mingjia-verges.js';
import {wallSeed} from './architecture.js';

const theta=21.3*Math.PI/180,C=Math.cos(theta),S=Math.sin(theta),name='祈福名家幼儿园';
const point=(u,v)=>[960+C*u-S*v,-572+S*u+C*v];
const local=(x,z)=>[(x-960)*C+(z+572)*S,(z+572)*C-(x-960)*S];
// The short lower verge overlooks the south wing from outside the
// courts. It has no road centreline or raised paving of its own.
export function mingjiaVerge(x,z){
  if(x<924||x>933||z< -515||z> -510)return false;
  const [u,v]=local(x,z);
  return u>=-11.1&&u<=-4&&v>=66.5&&v<=67.4;
}
const map=p=>p.map(q=>point(...q));
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const disc=(x,z,r)=>Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),z+r*Math.sin(i*Math.PI/16)]);
const buildings=[
  {base:47.2,floors:3,pitch:3.8,ring:[[-36,-33],[-36,-7],[-26,-7],[-26,-19],[4,-19],[4,-33]]},
  {base:49.87,floors:2,pitch:3.68,ring:[[5,-31],[5,-19],[12,-19],[12,-5],[20,-5],[20,-8],[25,-8],[24,-31]]},
  {base:50.84,floors:1,pitch:3.62,ring:rect(-44,4,38,10)},
  {base:50.64,floors:2,pitch:3.64,ring:[[-44,29],[-44,36],[-40,39],[-30,39],[-30,42],[-7,42],
    [-7,44],[27,44],[27,24],[19,24],[19,31],[3,31],[3,28],[-16,28],[-16,18],
    [-33,18],[-33,14],[-40,14],[-40,26]]}
];
const hash=a=>a?.reduce((h,v)=>Math.imul(31,h)+v|0,0);
export function mingjiaModel(data){
  const old=data.buildings?.[5365],poi=data.pois?.[24];
  if(data.mingjia||old?.[0]!==5||old[1]!==3||old[2]!==1||old[3]!==''||old[5]!==2||
     hash(old[4])!==-1723284144||poi?.[0]!==name||poi[2]!==962||poi[3]!==-570||
     hash(data.roads?.[268]?.[5])!==270711660||hash(data.roads?.[567]?.[5])!==1334002912)return data;
  const plan=buildings.map(({floors,ring},i)=>[7,floors,1,i?'':name,
    map(ring).flat().map(x=>Math.round(10*x)),2]);
  return {...data,mingjia:{old,plan}};
}

const steps=21,landing=-38,run=.31,foot=landing-steps*run,entry=-23.4;
const fore=rect(-46.6,foot-4.4,-19.3,foot);
const platforms=[
  [-36,-38,4,-33,47.2],[-25.5,-18.86,11.56,3.85,50.86],
  [25.6,-23,41.5,-8.1,49.18],[22.8,-4.3,39,3.75,50.22],
  [-14.85,10.3,27,23.85,50.88],[-14.85,23.85,18.9,27.7,50.88],[-42,-38,-36,-12,47.2]
];
const court=rect(-12,13,26.2,23.8);
const beds=[[-35,-37.84,-27.22,-36.9],[-19.6,-37.84,3.5,-36.9],
  [-8,-17.6,9.7,-16.35],[-12.7,25.2,10.7,26.8]];
export const mingjiaMap={
  decks:[fore,rect(entry-3,foot,entry+3,landing),...platforms.map(t=>rect(...t)),disc(40,-29,5.75)].map(map),
  courts:[map(court)],beds:beds.map(t=>map(rect(...t))),
  trees:[[-41,-39],[-42.84,-29],[-42.84,-21],[-42.84,-12],[-39,-4],[-13,-41],
    [-5,-41],[6,-41],[17,-40],[25,-39],[37,-40],[44,-21],[43,-11],
    [40,1],[36,18],[34,23],[31,31],[29,38],[-32,45],[-22,46],[-10,47],[13,47]].map(([u,v],i)=>{
    const [x,z]=point(u,v);
    return {x,z,k:i%4?0:1,s:u===-42.84?.59:.76+.08*((i+1)%3)};
  })
};
export function mingjiaBlocked({x,z}){
  const [u,v]=local(x,z);
  return u>=-46.8&&v>=-49.2&&v<=48.5&&u<=Math.min(47.1,43.8-.31*v);
}
// The crossfall at the stair foot is appreciable. Flatten the outer
// half of the landing across all six metres and taper it into the path.
const toe=ground=>ground(...point(entry+3.12,foot))+.145;
const stairRise=ground=>(47.2-toe(ground))/(steps+1);
function approach(u,v,ground){
  const g=ground(...point(u,v))+.104;
  const w=Math.max(0,Math.min(1,(u-entry+8)/4.75,(v-foot+4.4)/4.4));
  return g+w*Math.max(0,toe(ground)-g);
}
export function mingjiaLift(x,z,ground){
  if(x>894&&x<899&&z> -541&&z< -533||x>920&&x<929&&z> -510&&z< -503)
    return shoulderLift(x,z);
  if(x<895||x>1025||z< -638||z> -505)return 0;
  const [u,v]=local(x,z);
  if(v<foot&&v>=foot-4.4&&u>=-46.6&&u<=-19.3)return approach(u,v,ground)-ground(x,z);
  if(v<landing&&v>=foot&&Math.abs(u-entry)<=3)
    return 47.2-Math.ceil((landing-v)/run)*stairRise(ground)-ground(x,z);
  if(Math.hypot(u-40,v+29)<5.75)return 46.98-ground(x,z);
  for(const [a,b,c,d,y] of platforms)
    if(u>=a&&u<=c&&v>=b&&v<=d)return y-ground(x,z);
  return 0;
}

const white='#f7f5eb',plinth='#bdbbb2',iron='#354450',violet='#757aba',ash='#909594',
  blue='#64abe1',navy='#294377',deck='#d5ceb9',coral='#c2614d';
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(u,v)=>[[0,0],[u,0],[u,v],[0,v]];
function localTools(env){
  const {box,buf,lin,ground,cyl,walls}=env;
  const vec=(u,y,v)=>[960+C*u-S*v,y,-572+S*u+C*v];
  const block=(u,y,v,w,h,d,c,m='plain',a=0)=>box(m,...vec(u,y,v),w,h,d,c,a-theta);
  const post=(u,y,v,r,h,c,n=10)=>cyl('metal',...vec(u,y,v),r,h,c,n);
  const at=(u,v)=>ground(...point(u,v));
  function flat(p,y,c,m='pave'){
    const b=buf(m,...point(...p[0])),k=b.nv;
    for(const [u,v] of p)b.v(...vec(u,y,v),0,1,0,u/3,v/3,...lin(c));
    for(const tri of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[]))
      b.tri(...tri.map(j=>k+j));
  }
  function wall(p){
    for(const [i,a] of p.entries())walls.push([...a,...p[(i+1)%p.length]]);
  }
  return {...env,block,post,flat,vec,wall,at};
}

function elevation(e,a,b){
  const {box,buf,lin}=e;
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const nx=-dz,nz=dx,n=[nx,0,nz],ry=Math.atan2(nx,nz);
  const pos=(q,y,t)=>[(a[0]+b[0])/2+dx*q+nx*t,y,(a[1]+b[1])/2+dz*q+nz*t];
  const slab=(q,y,t,w,h,d,c,m='plain')=>box(m,...pos(q,y,t),w,h,d,c,ry);
  function panel(q,y,t,w,h,c,m='plain',id){
    const l=q-w/2,r=q+w/2;
    buf(m,...a).quad(pos(l,y,t),pos(r,y,t),pos(r,y+h,t),pos(l,y+h,t),n,
      id===undefined?uv(w/3,h/3):room,lin(c),id);
  }
  return {L,ry,panel,slab,pos};
}

// Tall white mullions and groups of lower outward-opening panes. The
// oblique awnings on the entrance elevation are actual sloping surfaces.
function glazing(e,f,u,y,w,h,id,front=false){
  const {panel,slab,pos,ry}=f;
  panel(u,y,.034,w,h,iron);
  panel(u,y+.047,.058,w-.1,h-.09,['#435c6a','#586974','#637576'][id%3],'dquPane',id);
  const n=front?Math.round(w/.62):Math.round(w/.92),step=w/n;
  for(let i=0;i<=n;i++)panel(u-w/2+i*step,y,.088,.052,h,white);
  for(const h0 of [.62,h-.52])panel(u,y+h0,.094,w,.054,white);
  if(front)for(let i=1;i<n;i+=3){
    const q=u-w/2+(i+.5)*step;
    // Tilt around the transom, with a brighter aluminium lower rail.
    const l=q-step/2+.025,r=q+step/2-.025;
    const [X,,Z]=pos(q,y,0);
    e.buf('metal',X,Z).quad(pos(l,y+.085,.27),pos(r,y+.085,.27),
      pos(r,y+.615,.104),pos(l,y+.615,.104),[Math.sin(ry)*.955,.299,Math.cos(ry)*.955],uv(1,1),e.lin('#5c7989'));
    panel(q,y+.078,.279,step,.052,white,'metal');
  }
}
function schoolName(e,f,q,y,t,w,h){
  const [x,Y,z]=f.pos(q,y,t);
  const upper=h>1;
  // The round mark moves from beside the lower name to above the upper
  // one. Its interior and the small line below the name are indistinct.
  e.sign(name,x,Y,z,f.ry,w,h,{pixelsPerMetre:upper?74:98,glow:.18,draw(g,W,H){
    g.clearRect(0,0,W,H);
    g.scale(W/w,H/h);
    const cx=upper?w/2:.49,cy=upper?.51:.42,r=upper?.405:.354;
    g.strokeStyle='#294978';
    g.lineWidth=.065;
    for(const [radius,start,end] of [[r,0,Math.PI*2],[r*.57,.16,Math.PI-.16]]){
      g.beginPath();
      g.arc(cx,cy,radius,start,end);
      g.stroke();
    }
    g.fillStyle='#1e2c43';
    g.font='bold '+(upper?.765:.604)+'px sans-serif';
    const left=upper?.27:1.02,span=w-left-.17;
    for(let i=0;i<name.length;i++)g.fillText(name[i],left+span*(i+.5)/name.length,h-(upper?.63:.55));
    g.fillRect(.2,h-.18,w-.37,.121);
  }});
}
function entrance(e,f,base){
  const {slab,panel,pos,ry}=f;
  // The paired November 2019 views put the photographed bay on the
  // west return, with the longer classroom group on its north side.
  const q=2.5;
  slab(q,base,.14,8.15,12.84,.34,blue);
  for(const side of [-1,1]){
    slab(q+side*3.83,base,.39,.32,12.91,.28,side>0?'#409bd3':white);
    slab(q+side*3.35,base,.43,.18,10.13,.26,white);
    slab(q+side*3.14,base,1.14,.37,2.88,.39,white);
    const [x,,z]=pos(q+side*3.14,base,1.14);
    e.solid(x,z,.37,.39,ry);
  }
  slab(q,base,.387,6.08,3.16,.14,iron,'metal');
  for(let k=-2;k<=2;k++)slab(q+k*1.14,base+.04,.475,1.06,2.75,.06,'#516476','lobbyGlass');
  slab(q,base+2.39,.529,5.86,.066,.06,white,'metal');
  panel(q+.57,base+.01,.521,.042,2.39,'#17262e');
  for(const k of [-1,1])slab(q+.57+k*.124,base+.75,.557,.04,.73,.11,'#c4c7c0','metal');
  // Small grey receptacle against the right return in the profile photo.
  const bin=q+3.84;
  slab(bin,base,1.08,.62,.87,.48,'#848f90','metal');
  slab(bin,base+.87,1.08,.67,.066,.52,'#394347','metal');
  panel(bin,base+.61,1.326,.48,.16,'#242b2c');
  const [bx,,bz]=pos(bin,base,1.08);
  e.solid(bx,bz,.62,.48,ry);
  slab(q,base+2.85,.92,6.86,1.12,1.63,white);
  schoolName(e,f,q,base+3.43,1.75,6.02,.93);
  for(const y of [4.17,7.62]){
    slab(q,base+y,.38,6.64,2.87,.16,'#567685','foyer');
    for(let k=-5;k<=5;k++)panel(q+k*.64,base+y,.55,.066,2.87,white,'metal');
    for(const dh of [.55,2.24])slab(q,base+y+dh,.51,6.62,.069,.08,white,'metal');
  }
  panel(q,base+6.48,.561,6.55,1.29,blue);
  for(let k=-4;k<=4;k+=2)
    e.box('metal',...pos(q+k*.64,base+4.23,.683),.562,.53,.024,'#728f98',ry,-.39);
  for(const y of [3.95,7.03,10.48])slab(q,base+y,.39,6.98,.16,.41,white);
  schoolName(e,f,q,base+11.74,.355,6.29,1.99);
}

// A lavender ribbon ties the two upper storeys together. Dark horizontal
// louvres occupy the space below the sills, behind the outer jambs.
function ribbon(e,f,q,w,base,count,seed){
  const {slab,panel}=f;
  for(const s of [-1,1])slab(q+s*w/2,base+3.35,.162,.22,7.06,.375,violet);
  for(const y of [3.29,6.71,10.33])slab(q,base+y,.165,w+.22,.24,.42,violet);
  for(let j=0;j<count;j++){
    const centre=q+w*((j+.5)/count-.5),width=w/count-.25;
    for(const k of [0,1,2]){
      const y=base+[.86,4.32,7.78][k];
      glazing(e,f,centre,y,width,2.39,wallSeed(5365,seed,3*j+k),true);
      if(!k)continue;
      panel(centre,y-.76,.061,width,.75,'#4a535a');
      for(let n=0;n<6;n++)panel(centre,y-.72+.114*n,.115,width,.041,'#a1a6af');
    }
    if(j)slab(q-w/2+j*w/count,base+3.38,.14,.2,7.02,.37,violet);
  }
}
// The lower road sees a third row below the playground datum. The
// long indigo surrounds stop at pairs of narrow blue-spandrel windows.
function streetFace(e,f,base,j){
  const {L,panel,slab}=f,ink='#354c92';
  const groups=j===2?1:2,n=j===6?5:3;
  const w=groups===1?L-1.8:(L-6.8)/2;
  for(let g=0;g<groups;g++){
    const q=groups===1?0:(g?1:-1)*(w/2+2.57);
    for(const side of [-1,1])slab(q+side*w/2,base,.22,.2,7.29,.41,ink);
    for(const y of [0,3.64,7.16])slab(q,base+y,.22,w+.22,.16,.41,ink);
    for(let k=-1;k<=1;k++){
      const y=base+3.64*k;
      panel(q,y+.19,.026,w-.14,3.28,blue);
      if(k>=0){
        panel(q,y+.2,.088,w-.22,.95,iron);
        for(let l=0;l<7;l++)panel(q,y+.24+.132*l,.119,w-.24,.047,ash);
      }
      for(let t=0;t<n;t++)glazing(e,f,q+w*((t+.5)/n-.5),y+1.19,w/n-.24,2.29,
        wallSeed(5365,301+j+g,3*t+k+1),true);
    }
  }
  if(groups===2)for(const x of [-1.21,1.21])for(let k=-1;k<=1;k++){
    const y=base+k*3.64;
    panel(x,y-.29,.026,1.25,1.54,blue);
    glazing(e,f,x,y+1.25,1.25,1.73,wallSeed(5365,321+j+(x>0),k+1));
    for(let l=0;l<5;l++)panel(x,y+3+l*.089,.095,1.25,.052,ash);
  }
}
// Blue fish on the clipped corner, drawn in the same batch as the wall.
// Coordinates run from the left edge in wall widths, up in metres.
function fishWall(e,f,base){
  const {L,pos,panel}=f,y=base-3.3;
  panel(0,y,.014,L,10.38,'#719fb9');
  const [x,,z]=pos(0,y,0),b=e.buf('plain',x,z),n=[Math.sin(f.ry),0,Math.cos(f.ry)];
  function paint(color,t,points){
    const first=b.nv,rgb=e.lin(color);
    for(const [u,v] of points)b.v(...pos((u-.5)*L,y+v,t),...n,0,0,...rgb);
    for(const tri of T.ShapeUtils.triangulateShape(points.map(a=>new T.Vector2(...a)),[]))
      b.tri(...tri.map(i=>first+i));
  }
  paint('#5883a3',.026,[[0,8.3],[0,10.38],[.26,10.38],[.54,8],[.73,5],[.8,0],[.52,0],[.48,4],[.31,6.4]]);
  paint('#43658d',.026,[[.73,10.38],[1,10.38],[1,5.9],[.89,8.3]]);
  const ink='#343960';
  paint(ink,.041,[[.1,2.2],[.14,4],[.27,5.42],[.36,6.08],[.53,6.7],[.68,6.9],[.8,6.84],[.97,6.1],[.8,5.59],[.67,5.47],[.42,5.43],[.28,5.32],[.23,4.68],[.35,2.9],[.23,3.32]]);
  paint('#f9e9d2',.058,[[.73,5.62],[.7,6.04],[.75,6.52],[.81,6.73],[.95,6.1],[.8,5.7]]);
  for(const [u,v,r] of [[.84,6.13,.13],[.48,9.14,.21],[.94,5.23,.16],[.55,7.17,.105]])
    paint(u===.84?ink:'#d3e3e3',.074,Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4;return [u+r*Math.cos(a)/L,v+r*Math.sin(a)];
    }));
}

function school(e,record,i){
  const {floors,base,pitch}=buildings[i],ring=record[4],p=[];
  for(let j=0;j<ring.length;j+=2)p.push([ring[j]/10,ring[j+1]/10]);
  const roof=base+pitch*floors,spine=i===2;
  const cap=spine ? .27 : .83,top=i?roof+cap:base+12.91;
  const low=Math.min(...p.map(a=>e.ground(...a)))-1.1;
  // Triangulate the actual packed outline, including the return and the
  // cut corners of the south wing. No enclosing rectangle over the yard.
  const b=e.buf('plain',...p[0]),first=b.nv;
  for(const [x,z] of p)b.v(x,roof,z,0,1,0,x/3,z/3,...e.lin([white,plinth,'#9f604e','#999991'][i]));
  for(const tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
    b.tri(...tri.map(j=>first+j));
  e.wall(p);
  for(const [j,a] of p.entries()){
    const f=elevation(e,a,p[(j+1)%p.length]),{L,panel,slab}=f;
    panel(0,low,0,L,base-low+.34,'#a1a49e');
    panel(0,base+.34,0,L,roof-base-.34,white);
    slab(0,roof-.19,.091,L+.09,.19,.265,spine?'#a77b64':white);
    slab(0,roof,-.095,L,cap-.08,.192,spine?coral:plinth);
    slab(0,roof+cap-.08,-.095,L+.058,.08,.255,spine?'#d68b6c':white);
    if(i===3&&j===1){fishWall(e,f,base);continue}
    if(i===3&&(j===2||j===4||j===6)){streetFace(e,f,base,j);continue}
    if(!i&&j===5){streetFace(e,f,base+3.64,6);continue}
    if(!i&&j===0){
      ribbon(e,f,-7.4,9.94,base,3,34);
      ribbon(e,f,9.74,5.24,base,2,35);
      entrance(e,f,base);
      continue;
    }
    const gaps=(i===0&&j===4)||(i===1&&j===0);
    if(L<3.85||gaps)continue;
    const n=Math.max(1,Math.floor(L/(spine?4.56:4.22)));
    const bay=L/n,w=Math.min(4.14,bay-.84);
    for(let k=0;k<n;k++){
      const u=bay*(k+.5)-L/2;
      if(k)slab(u-bay/2,base+.27,.076,.17,roof-base-.46,.217,k%3?white:blue);
      for(let h=0;h<floors;h++){
        const y=base+h*pitch;
        if(h===0&&spine&&k===Math.floor(n/2)){
          slab(u,y,.04,2.84,2.71,.11,'#324e5a','lobbyGlass');
          panel(u,y,.12,.061,2.72,white);
          panel(u,y+2.16,.12,2.84,.055,white);
          continue;
        }
        // Retaining court abuts the uphill side of the north block.
        if(!i&&!h&&j===3)continue;
        glazing(e,f,u,y+.82,w,pitch-1.47,wallSeed(5365,i*50+j,k*4+h));
        slab(u,y+.62,.081,w+.31,.146,.25,spine?'#ba7656':h?violet:blue);
      }
      const [gx,,gz]=f.pos(u,0,0);
      if(e.ground(gx,gz)<base-2.2){
        panel(u,base-1.22,.028,w*.68,.74,iron);
        for(let r=0;r<5;r++)panel(u,base-1.17+r*.14,.054,w*.68,.05,ash);
      }
    }
  }
  e.tops.push({p,lo:base,top,st:7,floors,mingjia:true,name:record[3]});
}

function railing(e,a,b,y){
  const [x,z]=a,[X,Z]=b,L=Math.hypot(X-x,Z-z),count=Math.ceil(L/2.42);
  const rot=Math.atan2(z-Z,X-x);
  for(let j=0;j<=count;j++){
    const t=j/count;
    // Tops and bottoms meet the continuous handrail and terrace.
    const u=x+t*(X-x),v=z+t*(Z-z),B=e.buf('metal',...point(u,v));
    const corners=map(rect(u-.041,v-.041,u+.041,v+.041));
    for(const [k,[a,b]] of corners.entries()){
      const [c,d]=corners[(k+1)%4];
      B.quad([a,y,b],[c,y,d],[c,y+1.08,d],[a,y+1.08,b],[(b-d)/.082,0,(c-a)/.082],uv(1,1),e.lin(ash));
    }
  }
  e.block((x+X)/2,y+1.08,(z+Z)/2,L,.065,.08,ash,'metal',rot);
  e.buf('rail',...point(x,z)).quad(e.vec(x,y,z),e.vec(X,y,Z),e.vec(X,y+1.08,Z),e.vec(x,y+1.08,z),
    [Math.sin(rot-theta),0,Math.cos(rot-theta)],uv(L*.78,1),e.lin(iron));
  e.walls.push([...point(x,z),...point(X,Z)]);
}
function entrancePath(e){
  const {vec,block,ground}=e;
  const atWalk=(u,v)=>vec(u,approach(u,v,ground),v);
  const apron=e.buf('pave',...point(entry,foot));
  for(let i=0;i<20;i++)for(let j=0;j<4;j++){
    const u=-46.6+1.365*i,v=foot-4.4+1.1*j;
    apron.quad(atWalk(u,v),atWalk(u,v+1.1),atWalk(u+1.365,v+1.1),atWalk(u+1.365,v),
      [0,1,0],uv(.55,.6825),e.lin(deck));
    if(j===3)apron.quad(atWalk(u,v+1.1),atWalk(u+1.365,v+1.1),vec(u+1.365,42,v+1.1),
      vec(u,42,v+1.1),[-S,0,C],uv(.46,.7),e.lin(plinth));
    if(i===19)apron.quad(atWalk(u+1.365,v),atWalk(u+1.365,v+1.1),vec(u+1.365,42,v+1.1),
      vec(u+1.365,42,v),[C,0,S],uv(.37,.7),e.lin(plinth));
  }
  const rise=stairRise(ground);
  for(let k=1;k<=steps;k++){
    const v=landing-(k-.5)*run,y=47.2-rise*k;
    block(entry,42,v,6,y-42,run,deck,'pave');
    // The stair nose has only an exposed top and front.
    const l=entry-3.01,r=entry+3.01,f=v-run/2-.03,t=f+.061;
    const B=e.buf('white',...point(entry,v));
    B.quad(vec(l,y+.002,f),vec(l,y+.002,t),vec(r,y+.002,t),vec(r,y+.002,f),[0,1,0],uv(1,.1),e.lin(white));
    B.quad(vec(r,y-.026,f),vec(l,y-.026,f),vec(l,y+.002,f),vec(r,y+.002,f),[S,0,-C],uv(1,.1),e.lin(white));
  }
  for(const side of [-1,1]){
    const u=entry+side*2.93;
    for(let i=0;i<=steps;i+=3)block(u,47.2-rise*i-.16,landing-run*i,.067,1.13,.067,iron,'metal');
    e.box('metal',...vec(u,47.2+.909-steps*rise/2,(foot+landing)/2),
      .075,.075,steps*Math.hypot(run,rise),iron,-theta,-Math.atan2(rise,run));
    e.walls.push([...point(u,foot),...point(u,landing)]);
    const l=-17.5+side*4.25;
    e.post(-38.4,47.2,l,.061,3.52,iron);
    e.post(-38.4,50.67,l,.192,.24,white);
    e.post(-38.4,50.91,l,.254,.12,iron);
  }
}
function terraces(e){
  const {block}=e;
  for(const [i,[x,z,X,Z,y]] of platforms.entries()){
    const low=Math.min(...rect(x,z,X,Z).map(p=>e.at(...p)))-.74;
    block((x+X)/2,low,(z+Z)/2,X-x,y-low-.126,Z-z,'#b4ac9f');
    block((x+X)/2,y-.126,(z+Z)/2,X-x,.126,Z-z,[deck,'#b3aea8','#559264','#f0d9b3',deck,deck,deck][i],'pave');
    // Both lower-court slabs meet along v=23.85, leaving the passage
    // between the separate roofs open.
    if(i===0){
      railing(e,[x,z],[entry-3,z],y);
      railing(e,[entry+3,z],[X,z],y);
      railing(e,[X,z],[X,Z],y);
    }else if(i===6){
      // Join the open west end of the stair landing around the corner.
      railing(e,[x,z],[X,z],y);
      railing(e,[x,z],[x,Z],y);
      railing(e,[x,Z],[X,Z],y);
    }else{
      for(const [a,b] of [[[x,z],[x,Z]],[[X,z],[X,Z]]])railing(e,a,b,y);
      if(i===4) {
        railing(e,[x,z],[-4.4,z],y);
        railing(e,[1.14,z],[X,z],y);
      }else if(i!==5)railing(e,[x,z],[X,z],y);
      if(i===1){
        railing(e,[x,Z],[-4.4,Z],y);
        railing(e,[1.14,Z],[X,Z],y);
      }else if(i!==4)railing(e,[x,Z],[X,Z],y);
      else railing(e,[18.9,Z],[X,Z],y);
    }
  }
  entrancePath(e);
  // Pale parallel shade blades over the central court. Their heights
  // and the short metal struts are inferred from the visible roof strips.
  for(const [i,u] of [-24,-20.8,-17.6,-14.4].entries()){
    const end=i===3?.8:3.4;
    block(u,54.21,(end-16.9)/2,1.63,.25,end+16.9,white);
    for(const v of [-16.4,-7,end-.5]){
      block(u,50.86,v,.144,3.37,.144,ash,'metal');
      block(u,54.06,v,1.51,.158,.11,ash,'metal');
    }
  }

  // The round radial feature is represented as an open timber shade.
  // There is no measured elevation or confirmed use for this structure.
  const cx=40,cz=-29,r=5.75,y=46.98;
  const ring=disc(cx,cz,r);
  e.flat(ring,y,'#d8be92');
  e.wall(map(ring));
  for(const [i,a] of ring.entries()){
    const b=ring[(i+1)%ring.length];
    const t=Math.PI*(i+.5)/16;
    e.buf('plain',...point(cx,cz)).quad(e.vec(a[0],42,a[1]),e.vec(b[0],42,b[1]),
      e.vec(b[0],y,b[1]),e.vec(a[0],y,a[1]),[Math.cos(t+theta),0,Math.sin(t+theta)],
      uv(.38,1.6),e.lin('#ada796'));
    block(cx+(r-.05)*Math.cos(t),y+3.07,cz+(r-.05)*Math.sin(t),1.15,.25,.136,
      '#a47c57','plain',-t-Math.PI/2);
    if(i%2===0){
      block(cx+r*.5*Math.cos(t),y+3.27,cz+r*.5*Math.sin(t),r,.197,.13,stoneGold,'plain',-t);
      if(i%4===0)e.post(cx+(r-.13)*Math.cos(t),y,cz+(r-.13)*Math.sin(t),.127,3.17,'#926e4f');
    }
  }
  e.post(cx,y+3.23,cz,.48,.39,stoneGold,16);
  // Pale lobed inset by the east wing. Neither a pool nor its depth is
  // verified. This surface is flush with the surrounding paving.
  const play=Array.from({length:48},(_,i)=>{
    const t=i*Math.PI/24,r=1+.12*Math.sin(t*3);
    return [31+5.81*r*Math.cos(t),-.26+2.76*r*Math.sin(t)];
  });
  e.flat(play,50.24,'#a4c6c1');
}
const stoneGold='#d2ab7a';
function playground(e){
  const {block}=e,y=50.88;
  // The school describes a synthetic track. Its exact placement within
  // the southern play court is an estimate. The red lanes lie over blue.
  e.flat(court,y+.014,'#5b9ece');
  const stripe=(x,z,w,d,c,h)=>block(x,y+h,z,w,.006,d,c,'white');
  stripe(7,16.81,36,5.2,coral,.019);
  for(let i=0;i<=5;i++)stripe(7,14.21+i*1.04,36,.054,white,.027);
  for(const end of [-10,23])stripe(end,16.81,.09,5.2,white,.028);
  for(let k=0;k<5;k++)stripe(-8.4+.46*k,14.73+k*1.04,.076,.98,white,.029);
  const colors=['#f4d767',coral,'#99bd59',white];
  for(let i=0;i<9;i++){
    const x=-8+1.32*i,z=21.66+(i%2)*.72;
    e.flat(disc(x,z,.52),y+.036,colors[i%4]);
  }
  // Low sandbox edging and small timber balance beams on the court.
  for(const side of [-1,1]){
    block(16,y,21.67+side*1.44,6.24,.25,.19,stoneGold);
    block(16+side*3.02,y,21.67,.199,.25,2.75,stoneGold);
  }
  block(16,y+.03,21.67,5.9,.094,2.68,'#f8db96','pave');
  for(const [i,u] of [5.65,8.87].entries()){
    for(const s of [-1,1])block(u+s*.86,y,21.42+i*.66,.13,.28,.25,ash);
    block(u,y+.28,21.42+i*.66,2.6,.124,.26,stoneGold);
  }
}
// Low rendered walls and grey pickets along the two exposed street
// edges. Each short section takes the actual rise at both ends.
function boundary(e,points){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv);
    const n=Math.ceil(L/5.8),yaw=Math.atan2(-dv,du)-theta;
    const site=j=>point(a[0]+j*du/n,a[1]+j*dv/n);
    for(let j=0;j<n;j++){
      const [x,z]=site(j),[X,Z]=site(j+1),y=e.ground(x,z),Y=e.ground(X,Z);
      e.walls.push([x,z,X,Z]);
      for(const [bottom,h,w,c] of [[-.28,.71,.23,white],[.43,.088,.28,ash],[1.58,.07,.08,iron]]){
        e.box('plain',(x+X)/2,(y+Y)/2+bottom,(z+Z)/2,Math.hypot(L/n,Y-y),
          h,w,c,yaw,0,Math.atan2(Y-y,L/n));
      }
      e.buf('rail',x,z).quad([x,y+.49,z],[X,Y+.49,Z],[X,Y+1.6,Z],[x,y+1.6,z],
        [Math.sin(yaw),0,Math.cos(yaw)],uv(L/n*.85,1),e.lin(iron));
      if(!j&&i===1)e.box('plain',x,y-.18,z,.38,1.95,.38,white,yaw);
      e.box('plain',X,Y-.18,Z,.38,1.95,.38,white,yaw);
      e.box('plain',X,Y+1.76,Z,.42,.092,.42,j%3?ash:blue,yaw);
    }
  }
}
function plantings(e){
  const plants=[];
  for(const [i,[x,z,X,Z]] of beds.entries()){
    const y=[47.2,47.2,50.86,50.88][i],u=(x+X)/2,v=(z+Z)/2;
    e.block(u,y,v,X-x,.32,Z-z,'#d3bea2');
    e.wall(map(rect(x,z,X,Z)));
    e.block(u,y+.32,v,X-x-.22,.02,Z-z-.22,'#705b46');
    const count=Math.floor((X-x)/.8);
    for(let k=0;k<count;k++){
      const [x0,z0]=point(x+(k+.5)*(X-x)/count,v);
      plants.push({x:x0,z:z0,k:2,s:.72+.06*(k%3),lift:y+.31-e.ground(x0,z0)});
    }
  }
  plants.push(...mingjiaMap.trees);
  return plants;
}

export function makeMingjia(env,site){
  grassShoulders(env);
  const e=localTools(env);
  site.plan.forEach((b,i)=>school(e,b,i));
  terraces(e);
  playground(e);
  boundary(e,[[-45.4,-42],[-45.4,43]]);
  boundary(e,[[46.35,-35],[46.35,-24],[42.32,4],[34,29],[29.4,46]]);
  return plantings(e);
}
