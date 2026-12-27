// Western courts and northern halls of 祈福新邨学校. See docs/estates-wings.md.
// Rings describe the ground floor, leaving each open court accessible.
import * as T from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';
import {streetGlazing} from './estates-glass.js';
import {downpipe,condenser} from './estates-trim.js';

const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const areas=[
  rect(-770,-102,-734,-82),rect(-655,-111,-615.2,-80),rect(-615,-116,-601,-75),
  [[-784,-110],[-784,-88],[-788,-88],[-788,-76],[-774,-76],[-774,-88],[-771,-88],[-771,-110]],
  [[-792.3,-61],[-792.3,-17],[-768,-17],[-768,-36],[-774,-36],[-774,-26],[-786,-26],
   [-786,-52],[-774,-52],[-774,-42],[-768,-42],[-768,-61]],
  [[-792.3,-11],[-792.3,20],[-768,20],[-768,-11],[-774,-11],[-774,3],[-786,3],[-786,-11]],
  [[-792.3,24],[-792.3,57],[-786,57],[-786,42],[-774,42],[-774,57],[-768,57],[-768,24]]
];
const levels=[2,3,4,2,4,4,4],bases=[12.71,12.72,12.52,12.76,12.60,12.45,12.27];
const hash=a=>a?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function estatesWingPlan(data){
  const old=[5765,5780,5781].map(i=>data.buildings?.[i]);
  if(hash(data.roads?.[243]?.[5])!==-239541426||
    old.some((b,i)=>b?.[0]!==7||b[1]!==levels[i]||b[3]!==''||
      hash(b[4])!==[546645180,214783440,1283729044][i]))return null;
  const plan=areas.map((p,i)=>[7,levels[i],1,'',p.flat().map(x=>Math.round(x*10)),2]);
  return {old,plan};
}
const paths=[
  [-792.3,-70.5,-767.5,-63.5],[-767.5,-69.2,-763,-64.8],
  [-767.5,-64.8,-763,62],[-781.5,-63.5,-778.5,-61],
  [-774,-42,-767.5,-36],[-786,-52,-774,-26],
  [-781.8,-17,-778.2,-11],[-786,-11,-774,3],
  [-778.2,-15.8,-767.5,-12.2],[-781.8,57,-778.2,61],
  [-786,42,-774,57],[-778.2,57.3,-767.5,60.9],
  [-768,29.8,-767.5,34.2],[-768,20,-767.5,24],
  [-781.8,20,-768,24],[-782.5,-76,-777.5,-70.5],
  [-754,-82,-749,-75],[-660,-97.5,-655,-91.5],[-610,-75,-606,-74],
  [-767,-109.5,-735,-102]
];
const beds=[[-785.4,-51,-783,-46],[-777,-32,-774.6,-27],[-785.4,-8,-783.5,-2],
  [-776,47,-774.5,54],[-769.3,-81,-757,-79.6],[-746,-81,-735,-79.6],
  [-652,-78,-628,-76.6],[-653,-114.6,-636,-113.2]];
const trees=[[-790,-106],[-789,-96],[-767,-112.5],[-759,-112.5],[-749,-112.5],
  [-738,-112.5],[-787,-73.3],[-771,-73.3],[-784.2,-48],[-775.8,-29],[-784.5,-5],
  [-775.2,50],[-650,-77.3],[-640,-77.3],[-630,-77.3],[-640,-114],[-650,-114]]
  .map(([x,z],i)=>({x,z,k:0,s:i>=8&&i<12 ? .58:.8+.1*(i%3)}));
export const wingMap={decks:paths.map(a=>rect(...a)),beds:beds.map(a=>rect(...a)),trees,courts:[]};
export function wingBlocked({x,z}){
  return (x>=-793&&x<=-730&&z>=-115&&z<=-75)||
    (x>=-793&&x<=-763&&z>=-75&&z<=62)||(x>=-660&&x<=-599&&z>=-117&&z<=-74);
}
export function wingLift(x,z,ground){
  if(!wingBlocked({x,z}))return 0;
  return paths.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d)?.12:0;
}

const white='#f4f2eb',grey='#a8acac',silver='#d9dedd',steel='#4c5d60',pitch=3.64;
const pane=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=[[0,0],[1,0],[1,1],[0,1]];
function wall(e,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),dx=(X-x)/w,dz=(Z-z)/w,yaw=Math.atan2(-dz,dx);
  const pos=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
  const slab=(u,y,t,l,h,d,c,m='plain')=>e.box(m,...pos(u,y,t),l,h,d,c,yaw);
  function panel(u,y,t,l,h,c,id){
    const q=u-l/2,Q=u+l/2;
    e.buf(id==null?'plain':'dquPane',x,z).quad(pos(q,y,t),pos(Q,y,t),pos(Q,y+h,t),pos(q,y+h,t),
      [-dz,0,dx],id==null?uv:pane,e.lin(c),id);
  }
  return {w,pos,slab,panel};
}
function windowGroup({panel,slab,glaze},u,y,w,seed,door,ac){
  const sill=y+(door?0:.92),h=door?2.86:1.96,n=door?4:Math.round(w/.83);
  panel(u,sill,.027,w,h,'#394546');
  if(glaze)glaze(u,sill+.06,.05,w-.12,h-.12,n,seed,door);
  else panel(u,sill+.06,.05,w-.12,h-.12,door?'#58767a':seed%3?'#749799':'#688589',seed);
  panel(u,sill+h-.51,.074,w,.065,silver);
  for(let i=0;i<=n;i++)panel(u+w*(i/n-.5),sill,.078,.06,h,silver);
  slab(u,sill+h,.108,w+.22,.12,.27,white);
  if(door){
    slab(u,sill+h+.12,.66,w+.45,.19,1.46,grey);
    for(const a of [-.14,.14])slab(u+a,sill+.85,.134,.037,.59,.063,silver,'metal');
    return;
  }
  slab(u,sill-.09,.09,w+.18,.09,.24,white);
  if(!ac)return;
  const x=u+w/2-.46;
  slab(x,y+.17,.235,.92,.58,.39,'#deddd5','metal');
  panel(x-.1,y+.23,.439,.58,.46,steel);
  for(let k=0;k<6;k++)panel(x-.1,y+.28+.07*k,.45,.59,.026,grey);
  for(const side of [-1,1])slab(x+side*.31,y+.1,.22,.06,.07,.47,steel,'metal');
}
// Doors are located by edge and distance from the start of that edge.
const doors=[{1:18.5},{0:16.5},{1:7},{3:8},{6:13,11:12.3},{5:6},{3:6,6:25}];
function shell(e,i){
  const p=areas[i],lo=bases[i],floors=levels[i],roof=lo+floors*pitch;
  const b=e.buf('plain',...p[0]),start=b.nv;
  const colour=i===3?'#914d3c':i<2?'#e1d7bd':i===2?'#958f81':'#79766d';
  for(const [x,z] of p)b.v(x,roof,z,0,1,0,x/2,z/2,...e.lin(colour));
  for(const tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
    const [a,c,d]=tri.map(j=>p[j]);
    if((c[0]-a[0])*(d[1]-a[1])>(c[1]-a[1])*(d[0]-a[0]))tri.reverse();
    b.tri(...tri.map(j=>start+j));
  }
  p.forEach((a,j)=>{
    const end=p[(j+1)%p.length],f=wall(e,a,end),{w,panel,slab}=f,u=w/2;
    const street=i>=4&&j===0;
    if(street)f.glaze=streetGlazing(e,f.pos,[-1,0,0],true);
    e.walls.push([...a,...end]);
    panel(u,lo-1.35,0,w,1.35,'#adab9f');
    panel(u,lo,0,w,floors*pitch,white);
    const party=(i===1&&j===2)||(i===2&&j===0);
    slab(u,roof,-.103,w,.57,.2,white);
    slab(u,roof+.57,-.104,w+.04,.085,.265,silver);
    if(party)return;
    const count=Math.max(1,Math.floor(w/4.13)),spacing=w/count;
    const trim={point:f.pos,box:slab,panel};
    if(street){
      for(const v of [spacing,w-spacing])downpipe(e,trim,v,roof+.55);
      // Thin white piers group the classroom windows in pairs.
      for(let k=2;k<count-1;k+=2)
        slab(k*spacing,lo,.104,.29,roof-lo,.245,white);
    }
    for(let h=0;h<floors;h++){
      const y=lo+h*pitch;
      for(const d of [.26,.5])panel(u,y+d,.013,w,.10,grey);
      slab(u,y+pitch-.31,.053,w,.15,.14,'#b6baba');
      if(w<4.9||(i===4&&(j===3||j===9)&&h))continue;
      const entry=doors[i][j],bay=Math.floor(entry/spacing);
      for(let k=0;k<count;k++){
        const isDoor=!h&&bay===k,centre=(k+.5)*spacing,id=wallSeed(9400+i,j,k*5+h);
        if(!h&&entry!=null&&!isDoor&&Math.abs(centre-entry)<3.91)continue;
        const wide=i===1&&j===0&&h>0;
        windowGroup(f,isDoor?entry:centre,y,isDoor?3.06:Math.min(spacing-1.04,wide?4.1:3.28),
          id,isDoor,!street&&h>0&&id%8===1&&i!==1);
        if(street&&h>0&&(id%8===1||h===1&&k%4===0)){
          condenser(trim,centre+.84,y+.15);
          if(k%4===0)condenser(trim,centre-.24,y+.15);
        }
      }
    }
  });
  e.tops.push({p,lo,top:roof+.655,floors,st:7,name:'',estatesSchool:true});
  return roof;
}

function roofs(e,r){
  const plate=(x,z,X,Z,y,h,c)=>e.box('plain',(x+X)/2,y,(z+Z)/2,X-x,h,Z-z,c);
  // Pale rectangular lattice over the west half and a smooth east field.
  for(let i=0;i<=4;i++)plate(-766.2+i*3.77,-99,-766+i*3.77,-85,r[0],.31,grey);
  for(let i=0;i<=3;i++)plate(-766.2,-99+i*4.6,-750.9,-98.8+i*4.6,r[0],.33,grey);
  for(let i=0;i<7;i++){
    plate(-749.8+i*2.13,-100.9,-749.72+i*2.13,-83,r[0],.05,'#f2ecd8');
    plate(-654,-107+i*3.92,-616,-106.92+i*3.92,r[1],.075,'#f0ead8');
  }
  plate(-614,-106,-603,-86,r[2],.36,steel);
  plate(-613.7,-105.7,-603.3,-86.3,r[2]+.36,.08,'#eceadd');
  for(let i=0;i<10;i++)plate(-613.7,-105.5+i*2,-603.3,-105.41+i*2,r[2]+.44,.055,silver);
  // Stair covers and short banks of louvred roof plant.
  for(const [i,x,z,w,d] of [[2,-608,-112,6,4],[2,-608,-80,5,6],[3,-774.8,-105,6.6,8],
    [4,-771,-56,4.8,6],[4,-771,-22,4.8,6],[5,-771,5,4.8,4],[6,-771,38,4.8,5]]){
    e.box('plain',x,r[i],z,w,1.94,d,white);
    e.box('plain',x,r[i]+1.94,z,w+.27,.16,d+.27,grey);
    e.box('metal',x,r[i]+.48,z+d/2,2.47,1.12,.14,steel);
    for(let j=0;j<7;j++)e.box('metal',x,r[i]+.54+.15*j,z+d/2+.09,2.54,.064,.09,grey);
  }
  for(const [i,x,z] of [[0,-740,-83.3],[0,-744,-100.6],[2,-606,-76.4],[5,-789,14],[6,-789,28]]){
    for(let j=-1;j<=1;j++){
      e.box('metal',x+1.64*j,r[i],z,1.37,.84,1.13,silver);
      e.cyl('metal',x+1.64*j,r[i]+.84,z,.449,.055,steel,12);
    }
  }
  // One upper connection across the open slot. Keep both reveals at grade.
  const low=bases[4]+pitch;
  plate(-774,-42,-768,-36,low-.19,r[4]-low+.19,white);
  plate(-774,-42,-768,-36,r[4],.08,'#79766d');
  for(const [a,b] of [[[-774,-42],[-774,-36]],[[-768,-36],[-768,-42]]]){
    const f=wall(e,a,b);
    f.slab(3,r[4],-.1,6,.65,.2,white);
    for(let j=0;j<3;j++)windowGroup(f,3,low+pitch*j,4.75,wallSeed(9444,a[0],j),false,false);
  }
}

function cover(e,x,z,X,Z,width,n,y,Y){
  const f=wall(e,[x,z],[X,Z]),run=f.w/n,blue='#547e90';
  for(let i=0;i<n;i++){
    const h=y+(Y-y)*(i+.5)/n,u=run*i;
    f.slab(u+run/2,h,0,run,.139,width,blue,'metal');
    f.slab(u+run/2,h+.138,0,run,.06,width*.61,'#7095a5','metal');
    f.slab(u,h-.12,0,.12,.35,width,silver,'metal');
    for(const side of [-1,1]){
      const v=side*(width/2-.17);
      f.slab(u+run/2,h-.17,v,run,.18,.12,steel,'metal');
      const [a,,b]=f.pos(u,h,v),lo=e.ground(a,b);
      f.slab(u,lo,v,.15,h-lo,.15,silver,'metal');
      f.slab(u,lo,v,.32,.49,.32,grey);
      e.walls.push([a-.15,b,a+.15,b]);
    }
  }
}
function landscape(e){
  for(const [x,z,X,Z] of paths){
    const n=Math.ceil((Z-z)/3),m=Math.ceil((X-x)/3);
    const point=(i,j)=>{
      const a=x+i*(X-x)/m,b=z+j*(Z-z)/n;
      return [a,e.ground(a,b)+.12,b];
    };
    for(let i=0;i<m;i++)for(let j=0;j<n;j++)
      e.buf('plain',x,z).quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),
        [0,1,0],uv,e.lin((i+j)%2?'#c5bdb1':'#c7bfb3'));
  }
  cover(e,-792,-67,-763,-67,4.4,6,15.94,15.94);
  cover(e,-765.25,-64.2,-765.25,61,3.9,25,15.94,15.47);
  cover(e,-766.5,-105.6,-735.5,-105.6,6.9,7,15.99,15.99);
  const plants=trees.map(t=>({...t}));
  for(const [x,z,X,Z] of beds){
    const w=X-x,d=Z-z,a=(x+X)/2,b=(z+Z)/2,y=e.ground(a,b);
    e.box('plain',a,y,b,w,.46,d,'#b7a18c');
    e.box('plain',a,y+.46,b,w-.26,.025,d-.26,'#65543c');
    e.walls.push(w>d?[x,b,X,b]:[a,z,a,Z]);
    const n=Math.ceil(Math.max(w,d)/.8);
    for(let i=0;i<n;i++){
      const u=w>d?x+(i+.5)*w/n:a,v=w>d?b:z+(i+.5)*d/n;
      plants.push({x:u,z:v,k:2,s:.65+.05*(i%3),lift:y+.48-e.ground(u,v)});
    }
  }
  return plants;
}
export function makeEstatesWings(env,wing){
  const roof=wing.plan.map((_,i)=>shell(env,i));
  roofs(env,roof);
  return landscape(env);
}
