// Clifford Estates School. The courtyard slots are traversable at grade.
// The upper galleries below follow the continuous roof traces.
// See docs/estates-courts.md for evidence and interpretation.
import * as T from './lib/three.module.min.js';
import {wallSeed} from './architecture.js';

const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const tenth=x=>Math.round(10*x)/10;
function twin(x,z,side){
  // Swapping the stair and bowed ends also reverses the winding.
  const p=[[-20,20],[-2,20],[-2,11],[-12,11],[-12,-11],[12,-11],
    [12,-2.5],[6.3,-2.5],[6.3,2.5],[12,2.5],[12,11],[2,11],[2,20],[20,20],
    [20,12.5],[18.6,12.5],[18.6,10],[19,10],[20.2,6.6],[21,2.4],[21,-2.4],
    [20.2,-6.6],[19,-10],[18.6,-10],[18.6,-12.5],[20,-12.5],[20,-20],
    [14.5,-20],[14.5,-21.2],[-14.5,-21.2],[-14.5,-20],[-20,-20],
    [-20,-12.5],[-18.6,-12.5],[-18.6,-10],[-19,-10],[-20.2,-6.6],
    [-21,-2.4],[-21,2.4],[-20.2,6.6],[-19,10],[-18.6,10],[-18.6,12.5],[-20,12.5]];
  const ring=p.map(([u,v])=>[tenth(x+side*u),tenth(z+v)]);
  return {x,z,side,p:side===1?ring:ring.reverse(),base:12.55,
    holes:[{x,z0:z+11,z1:z+20,end:-15.5}],
    yard:[[x-12,z-11,x+12,z+11]]};
}

const places=[twin(-732.5,-40.5,1),twin(-646.5,-42,-1),{
  x:-688.5,z:40,base:12.37,side:0,
  p:[[-728,54],[-712,54],[-712,44],[-719,44],[-719,37],[-701,37],[-701,44],
    [-708,44],[-708,54],[-697.5,54],[-697.5,56],[-693,56],[-693,57],[-684,57],
    [-684,56],[-679.5,56],[-679.5,54],[-670.8,54],[-670.8,44],[-677.5,44],
    [-677.5,36.5],[-660,36.5],[-660,44],[-666.8,44],[-666.8,54],[-649,54],
    [-649,29.5],[-681,29.5],[-681,28.5],[-696,28.5],[-696,29.5],[-728,29.5]],
  holes:[-710,-668.8].map(x=>({x,z0:44,z1:54,end:62})),
  yard:[[-719,37,-701,44],[-677.5,36.5,-660,44]]
}];
const signatures=[1970282314,-1631901415,2075630219];
const hash=p=>p?.reduce((h,v)=>Math.imul(31,h)+v|0,0);
export function estatesCourtPlan(data){
  const old=[5771,5782,5784].map(i=>data.buildings?.[i]);
  if(hash(data.roads?.[243]?.[5])!==-239541426||old.some((b,i)=>b?.[0]!==7||b[1]!==[4,4,5][i]||b[2]!==1||b[3]!==''||
    b[5]!==[2,2,1][i]||hash(b[4])!==signatures[i]))return null;
  const plan=old.map((b,i)=>[...b.slice(0,4),places[i].p.flat().map(a=>Math.round(a*10)),b[5]]);
  return {old,plan};
}

const approach=rect(-691.2,27,-685.8,28.5);
const decks=[approach],beds=[],courts=[],trees=[];
for(const s of places){
  for(const h of s.holes)decks.push(rect(h.x-2,h.z0,h.x+2,h.end));
  if(s.side){
    const {x,z,side}=s;
    // Leave the enclosed stair projection dry.
    const court=[[-12,-11],[-12,11],[12,11],[12,2.5],[6.3,2.5],[6.3,-2.5],[12,-2.5],[12,-11]];
    courts.push(court.map(([u,v])=>[x+side*u,z+v]));
    for(const dz of [-5.6,5.6]){
      const u=x-8.7*side;
      beds.push(rect(u-1.48,z+dz-.79,u+1.48,z+dz+.79));
      trees.push({x:u,z:z+dz,k:0,s:.66});
    }
  }else{
    for(const [a,b,c,d] of s.yard){
      courts.push(rect(a,b,c,d));
      for(const u of [a+2.7,c-2.7])beds.push(rect(u-1.6,b+1.56,u+1.6,b+2.38));
    }
  }
}
export const courtMap={decks,beds,courts,trees};
export function courtBlocked({x,z}){
  // The two raised school entrances project into the garden drive.
  return (z>=-46.8&&z<=-34.5&&((x>=-712&&x<=-707.27)||(x>=-671.74&&x<=-667)))||
    (z>=-65&&z<=-15.5&&((x>=-758&&x<=-711)||(x>=-669.5&&x<=-622)))||
    (x>=-730&&x<=-642&&z>=27&&z<=62);
}
function height(s,x,z,ground){
  for(const h of s.holes){
    if(z>=h.z0&&z<=h.end&&Math.abs(x-h.x)<=2){
      const t=(z-h.z0)/(h.end-h.z0);
      return (1-t)*s.base+t*(ground(x,h.end)+.099);
    }
  }
  if(s.side&&Math.abs(z-s.z)<2.5&&(x-s.x)*s.side>6.3)return 0;
  for(const [a,b,c,d] of s.yard)if(x>=a&&x<=c&&z>=b&&z<=d)return s.base;
  if(!s.side&&z>=27&&z<=28.5&&x>=-691.2&&x<=-685.8)
    return s.base+(ground(x,27)+.099-s.base)*(28.5-z)/1.5;
  return 0;
}
export function courtLift(x,z,ground){
  if(!courtBlocked({x,z}))return 0;
  return Math.max(0,height(places[z>0?2:x< -700?0:1],x,z,ground)-ground(x,z));
}

const white='#f3efe4',trim='#d8ddda',slate='#899497',iron='#4a5a60',shadow='#404d50';
const pitch=3.68;
const uv=(u,v)=>[[0,0],[u,0],[u,v],[0,v]];
const room=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
function flat(e,p,y,tint,mat='plain'){
  const b=e.buf(mat,...p[0]),start=b.nv;
  for(const [x,z] of p)b.v(x,y,z,0,1,0,x*.38,z*.38,...e.lin(tint));
  for(const tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){
    // Earcut chooses counter-clockwise XY ordering. Use upward XZ faces.
    b.tri(start+tri[0],start+tri[2],start+tri[1]);
  }
}
function face(e,a,b){
  const [x,z]=a,[X,Z]=b,w=Math.hypot(X-x,Z-z);
  const dx=(X-x)/w,dz=(Z-z)/w,r=Math.atan2(-dz,dx);
  const pos=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
  const slab=(u,y,t,l,h,d,c,m='plain')=>e.box(m,...pos(u,y,t),l,h,d,c,r);
  function panel(u,y,t,l,h,c,m='plain',id){
    const l0=u-l/2,l1=u+l/2;
    e.buf(m,x,z).quad(pos(l0,y,t),pos(l1,y,t),pos(l1,y+h,t),pos(l0,y+h,t),
      [-dz,0,dx],id===undefined?uv(l*.42,h*.42):room,e.lin(c),id);
  }
  return {w,panel,slab,pos};
}

function light(f,u,y,w,id,kind){
  const {panel,slab}=f,door=kind==='door',tall=door||kind==='stair';
  const base=y+(door?-.28:tall ? .29:.82),h=door?3.13:tall?2.98:2.16;
  const count=Math.max(2,Math.round(w/(tall ? .79:.89)));
  panel(u,base,.021,w+.17,h+.12,slate);
  panel(u,base+.04,.039,w+.06,h+.01,shadow);
  panel(u,base+.091,.058,w-.086,h-.12,['#637c7e','#618081','#738684','#607475'][id%4],'dquPane',id);
  for(let j=0;j<=count;j++)
    panel(u+w*(j/count-.5),base+.039,.081,.058,h,trim);
  panel(u,base+h-.548,.087,w,.06,trim);
  if(!door){
    panel(u,base+.43,.087,w,.046,trim);
    slab(u,base-.05,.062,w+.29,.081,.245,trim);
    if(kind==='stair'){
      for(let j=1;j<4;j++)panel(u,base+.47*j+.56,.106,w,.055,trim);
    }else if(id%13===4){
      // One outward-opening transom panel.
      const q=u-w*.5+w/count*.5;
      slab(q,base+h-.54,.155,w/count,.052,.194,slate,'metal');
      panel(q,base+h-.494,.172,w/count-.075,.43,'#667d83','foyer');
    }
  }else{
    for(const side of [-1,1])slab(u+side*.093,y+.82,.121,.035,.62,.07,trim,'metal');
    slab(u,y+2.99,.46,w+.71,.176,1.12,trim);
    slab(u,y+3.16,.44,w+.78,.064,1.17,slate);
  }
}

// Exposed ends of split passages only rise to the underside of the bridge.
// Continue every upper course across the opening. Ground collision stays split.
function facade(e,s,a,b,roof,edge,index,bridge=false){
  const f=face(e,a,b),{slab,panel,w}=f,c=w/2;
  const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,dx=(x-s.x)*s.side,dz=z-s.z;
  const slot=s.holes.some(h=>Math.abs(Math.abs(x-h.x)-2)<.01&&z>h.z0&&z<h.z1&&a[0]===b[0]);
  const bottom=bridge?s.base+3.35:s.base-1;
  const high=slot?s.base+3.35:roof;
  panel(c,bottom,0,w,high-bottom,white);
  if(!bridge)panel(c,bottom,.016,w,1.33,'#a6a6a0');
  if(slot){
    for(const t of [.16,w-.16])slab(t,bottom,.067,.25,high-bottom,.16,trim);
    for(const h of [.42,.61,2.78])panel(c,s.base+h,.03,w,.088,slate);
    return;
  }
  slab(c,roof,-.11,w,.77,.22,'#cccac0');
  slab(c,roof+.77,-.11,w+.061,.107,.33,white);
  slab(c,roof-.14,.048,w+.062,.138,.204,trim);
  const stair=s.side&&Math.abs(dx-6.3)<.01&&Math.abs(dz)<.01;
  const portal=s.side?Math.abs(dx-21)<.001&&Math.abs(dz)<.001:z===28.5;
  // The round ends facing the garden have a raised entrance, stacked
  // shaded galleries and adjoining banks of green classroom casements.
  const onBow=s.side&&dx>18.6&&Math.abs(dz)<10;
  if(onBow){
    const glass=portal?shadow:'#78a099';
    for(let j=0;j<4;j++){
      const y=s.base+(j===0?1.33:4.67+(j-1)*3.34),h=j===0?2.58:2.11;
      const tint=portal&&j===0?'estatesEntry':'dquPane';
      panel(c,y,.025,w-.18,h+.13,glass);
      panel(c,y+.093,.036,w-.32,h-.055,portal?'#45625f':'#75aca0',tint,
        wallSeed(5782,edge,j));
      for(let i=0;i<=5;i++)panel(.141+(w-.282)*i/5,y+.05,.057,.057,h+.043,trim);
      for(const a of [.25,.73])panel(c,y+h*a,.058,w-.18,.046,trim);
      if(!j)continue;
      if(portal){
        slab(c,y-.36,.435,w+.03,.245,.93,white);
        slab(c,y-.133,.854,w,.343,.11,white);
        for(const f of [.22,.39])panel(c,y+f,.91,w,.035,'#546755');
        for(const u of [.51,c,w-.51])panel(u,y+.055,.912,.027,.351,iron);
        slab(c,y+h+.107,.392,w,.11,.81,shadow);
        for(const u of [.12,w-.12])slab(u,y-.24,.41,.22,h+.55,.909,white);
      }else if(j===2){
        for(let k=1;k<=3;k++){
          const u=.14+(w-.28)*(k+.5)/5;
          slab(u,y+.411,.19,(w-.31)/5,.031,.26,trim,'metal');
          panel(u,y+.098,.201,(w-.45)/5,.32,'#669d94','foyer');
        }
      }
      for(const a of [-.455,-.277])panel(c,y+a,.031,w,.096,'#cbbdb1');
    }
    return;
  }
  const count=w<3.25?0:Math.max(1,Math.floor(w/4.18));
  const step=w/(count||1),glazing=Math.min(4.35,step-.96);
  for(let i=bridge?1:0;s.base+i*pitch<roof-.05;i++){
    const y=s.base+i*pitch;
    for(const dh of [3.2,3.44])panel(c,y+dh,.019,w,.096,slate);
    if(w<3.25)continue;
    for(let k=0;k<count;k++){
      const q=(k+.5)*step,id=wallSeed([5771,5782,5784][index],edge,8*k+i);
      const door=!i&&(portal||stair)&&k===Math.floor(count/2);
      light(f,q,y,glazing,id,door?'door':stair||portal?'stair':'class');
      // The general building shows narrow grilles above the ground
      // level. Carry this treatment onto the larger teaching bays.
      if(i===1&&w>14&&!portal){
        const span=glazing/11;
        for(let j=1;j<11;j++)panel(q+span*(j-5.5),y+.92,.103,.019,1.97,slate);
        panel(q,y+1.83,.108,glazing,.031,slate);
      }
      if(!i||i===3||w<14||id%7)continue;
      // Small condensers below a few sills with pressed ventilation grilles.
      slab(q+.43,y+.088,.215,.95,.57,.444,'#d6d7d4','metal');
      panel(q+.34,y+.138,.448,.59,.464,iron);
      for(let j=0;j<6;j++)panel(q+.34,y+.157+j*.076,.456,.58,.034,trim);
    }
  }
  if(w>14)for(let i=1;i<count;i+=3){
    const q=step*i;
    slab(q,bottom,.055,.092,roof-bottom,.114,slate,'metal');
    for(let y=s.base+.34;y<roof;y+=pitch)slab(q,y,.065,.142,.09,.161,trim,'metal');
  }
}

function galleries(e,s,roof,index){
  for(const [i,{x,z0,z1}] of s.holes.entries()){
    const y=s.base+3.35;
    e.box('plain',x,y,(z0+z1)/2,4,roof-y,z1-z0-.038,index===2?'#a96750':'#a6a298');
    // Recess the dark core just behind the two visible white faces.
    facade(e,s,[x-2,z1],[x+2,z1],roof,92+2*i,index,true);
    facade(e,s,[x+2,z0],[x-2,z0],roof,93+2*i,index,true);
    for(const offset of [.23,z1-z0-.23]){
      e.box('plain',x,y-.15,z0+offset,4,.16,.36,trim);
    }
    for(let k=0;k<3;k++){
      const z=z0+(z1-z0)*(k+.5)/3;
      e.box('metal',x,y-.089,z,1.52,.09,.29,iron);
      e.box('white',x,y-.096,z,1.39,.024,.212,'#fff9e6');
    }
  }
}
function rooftop(e,s,roof){
  if(s.side){
    // The visible outside light well and stair are on opposite sides.
    const x=s.x-s.side*15.7;
    e.box('plain',x,roof,s.z,6.57,.389,4.2,white);
    e.box('plain',x,roof+.39,s.z,6.24,.021,3.85,'#6d6f6a');
    for(let i=-2;i<=2;i++)e.box('metal',x+i*1.14,roof+.414,s.z,.073,.067,3.91,slate);
    const U=s.x+9.1*s.side;
    e.box('plain',U,roof,s.z,5.56,.48,4.67,white);
    e.box('plain',U,roof+.481,s.z,5.08,.048,4.13,'#86827a');
    // Continuous pale southern screen with a strip of dark rectangular vents.
    e.box('plain',s.x,roof-.88,s.z+20.16,28.94,1.61,.34,white);
    for(let i=-9;i<=9;i++)e.box('metal',s.x+i*1.48,roof-.47,s.z+20.35,1.07,.27,.057,iron);
  }else{
    for(const x of [-720.7,-695,-682,-658.2]){
      e.box('plain',x,roof,33.1,3.87,.49,6.27,trim);
      e.box('plain',x,roof+.49,33.1,3.59,.017,5.98,'#88786e');
    }
    e.box('plain',s.x,roof,50,8,.57,9.2,white);
    e.box('plain',s.x,roof+.57,50,7.61,.04,8.77,'#aba59c');
  }
}
function building(e,s,b,index){
  const p=s.p,roof=s.base+b[1]*pitch;
  flat(e,p,roof,index===2?'#a96750':'#a6a298');
  for(const [j,a] of p.entries()){
    const end=p[(j+1)%p.length];
    e.walls.push([...a,...end]);
    facade(e,s,a,end,roof,j,index);
  }
  galleries(e,s,roof,index);
  rooftop(e,s,roof);
  e.tops.push({p,top:roof+.877,lo:s.base,st:7,floors:b[1],name:b[3],estatesSchool:true});
}

function paths(e){
  for(const [[x,z],,[X,Z]] of decks){
    const b=e.buf('pave',x,z),step=(X-x)/8;
    const P=(u,v)=>[u,e.ground(u,v)+courtLift(u,v,e.ground),v];
    for(let i=0;i<8;i++){
      const u=x+i*step;
      b.quad(P(u,z),P(u,Z),P(u+step,Z),P(u+step,z),[0,1,0],uv((Z-z)/3,step/3),e.lin('#c9c6b7'));
    }
  }
  const plants=trees.map(t=>({...t,lift:places[0].base+.35-e.ground(t.x,t.z)}));
  for(const [i,p] of courts.entries()){
    const s=places[Math.min(i,2)];
    flat(e,p,s.base,['#6c8886','#b4775c','#c4b4a1','#bbac99'][i],'pave');
    if(i>1)continue;
    for(const side of [-1,1]){
      e.box('plain',s.x,s.base+.002,s.z+side*9.25,21,.019,.14,trim);
      for(const z of [s.z-5.47,s.z+5.47]){
        e.box('plain',s.x+side*10.43,s.base+.002,z,.14,.019,7.45,trim);
      }
    }
  }
  for(const p of beds){
    const [[x,z],,[X,Z]]=p,y=z>0?places[2].base:places[0].base;
    e.box('plain',(x+X)/2,y,(z+Z)/2,X-x,.36,Z-z,'#ad9e88');
    e.box('plain',(x+X)/2,y+.36,(z+Z)/2,X-x-.17,.022,Z-z-.17,'#71604f');
    for(const [j,a] of p.entries())e.walls.push([...a,...p[(j+1)%4]]);
    for(let k=0;k<4;k++){
      const u=x+(X-x)*(k+.5)/4,v=(z+Z)/2;
      plants.push({x:u,z:v,k:2,s:.64,lift:y+.36-e.ground(u,v)});
    }
  }
  return plants;
}
export function makeEstatesCourts(env,courts){
  courts.plan.forEach((b,i)=>building(env,places[i],b,i));
  return paths(env);
}
