// Unnamed building west of the two basins. Only its outline, roof divisions
// and apron are legible in plan. See docs/west-yard.md for the approximations.
import {wallSeed} from './architecture.js';

const rect=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]];
const shell=rect(-982,-43,-944,-12);
const hash=p=>p?.reduce((h,v)=>Math.imul(31,h)+v|0,0);
export function westYardPlan(data){
  const old=data.buildings?.[5769];
  if(old?.[0]!==5||old[1]!==4||old[2]!==1||old[3]!==''||old[5]!==2||
     hash(old[4])!==-405615220||hash(data.roads?.[20]?.[5])!==-424115899)return null;
  return {old:[old],plan:[[5,4,1,'',shell.flat().map(x=>10*x),2]]};
}

const paving=[
  [-1001.2,-49.65,-994.5,-42],[-1001.2,-42,-989,-6.4],
  [-989,-42,-982,-17.3],[-989,-17.3,-985.1,-13.7],[-989,-13.7,-982,-6.4],
  [-982,-12,-944,-6.4],[-944,-43,-938,-6.4],[-938,-17,-934.4,-6.4],
  [-982,-45.8,-944,-43]
];
export const westYardMap={decks:[...paving.map(p=>rect(...p)),rect(-985.1,-17.3,-982,-13.7)]};
export function westYardPaved(x,z){
  // Leave the tree belt on road 20 except at the entrance.
  return x>=-1002&&x<=-934&&z<=-5.2&&
    (z>=-46.5||(x<=-993&&z>=-49.65));
}
const space=i=>-40.35+i*2.79;
export function westYardCars(){
  return [2,4,7,8,11].map((j,i)=>({x:-998,z:space(j),s:i%2?-Math.PI/2:Math.PI/2,
    k:4,parkModel:[0,4,3,6,1][i]}));
}

const sill=16.46,pitch=3.51,roof=sill+3*pitch;
const stairs=[15.94,16.07,16.20,16.33,16.46];
function tread(x,z){
  if(x< -985.1||x> -982||z< -17.3||z> -13.7)return -1;
  return Math.min(4,Math.floor((x+985.1)/.36+1e-8));
}
export function westYardLift(x,z,ground){
  if(!westYardPaved(x,z))return 0;
  const step=tread(x,z);
  if(step>=0)return stairs[step]-ground(x,z);
  if(x>=-989&&x< -985.1&&z>=-17.3&&z<=-13.7)
    return .115+(15.82-.115-ground(x,z))*(x+989)/3.9;
  return paving.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d) ? .115 : 0;
}

const cream='#f0ede2',grey='#95948c',rim='#d1d2cd',steel='#48585b';
const pane=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function wall(e,a,b){
  const [x,z]=a,w=Math.hypot(b[0]-x,b[1]-z),dx=(b[0]-x)/w,dz=(b[1]-z)/w;
  const point=(u,y,t)=>[x+dx*u-dz*t,y,z+dz*u+dx*t];
  const slab=(u,y,t,l,h,d,c,m='plain')=>e.box(m,...point(u,y,t),l,h,d,c,Math.atan2(-dz,dx));
  function panel(u,y,t,l,h,c,id){
    const q=u-l/2,Q=u+l/2;
    e.buf(id==null?'plain':'dquPane',x,z).quad(point(q,y,t),point(Q,y,t),point(Q,y+h,t),point(q,y+h,t),
      [-dz,0,dx],id==null?uv(l/3,h/3):pane,e.lin(c),id);
  }
  return {w,point,slab,panel};
}
function glazing(f,u,y,w,id,door=false){
  const h=door?2.74:1.91,base=door?y:y+.94;
  f.panel(u,base,.031,w,h,'#384749');
  f.panel(u,base+.07,.057,w-.14,h-.14,id%4?'#748e90':'#8c9e9a',id);
  const n=door?4:Math.ceil(w/.98);
  for(let i=0;i<=n;i++)f.panel(u+w*(i/n-.5),base,.083,.058,h,rim);
  f.panel(u,base+h-.49,.09,w,.064,rim);
  f.slab(u,base+h,.094,w+.15,.125,.26,cream);
  if(door){
    for(const s of [-1,1])f.slab(u+s*.126,base+.88,.124,.038,.6,.062,steel,'metal');
  }else f.slab(u,base-.095,.086,w+.15,.09,.28,rim);
}
function facades(e,record){
  const base=11.28;
  for(const [j,p] of shell.entries()){
    const next=shell[(j+1)%4],f=wall(e,p,next),{w,panel,slab}=f;
    e.walls.push([...p,...next]);
    panel(w/2,base,0,w,sill-base,'#aaa89f');
    panel(w/2,sill,0,w,roof-sill,cream);
    slab(w/2,sill-.31,.074,w,.28,.23,grey);
    slab(w/2,roof,-.108,w,.60,.214,rim);
    slab(w/2,roof+.6,-.108,w+.065,.084,.306,cream);
    const n=j%2?8:7,l=w/n;
    for(let h=0;h<3;h++){
      const y=sill+h*pitch;
      slab(w/2,y+pitch-.28,.09,w,.21,.225,rim);
      panel(w/2,y+pitch-.42,.024,w,.085,grey);
      for(let k=0;k<n;k++){
        const u=(k+.5)*l,id=wallSeed(5769,j,k*3+h);
        if(j===0&&!h&&k===6){
          glazing(f,27.5,y,2.84,id,true);
          slab(27.5,y+2.98,1.14,4.2,.18,2.35,cream);
          slab(27.5,y+3.16,1.14,4.18,.064,2.32,steel,'metal');
        }else{
          const narrow=(j===0&&(k===2||(!h&&k===5)))||(j===2&&k===4);
          glazing(f,u,y,narrow?1.6:l-1.07,id);
        }
      }
    }
    // Vertical piers, restrained sun hoods and metal rainwater pipes.
    for(let k=0;k<=n;k++){
      const x=k===0?.19:k===n?w-.19:k*l;
      if(!j&&k===6){
        slab(x,sill+pitch,.097,.36,roof-sill-pitch,.24,cream);
        continue;
      }
      slab(x,sill,.097,.36,roof-sill,.24,cream);
      if(k>0&&k<n&&!(k%3)){
        const [a,,b]=f.point(x,0,.31),bottom=e.ground(a,b);
        e.cyl('metal',a,bottom,b,.073,roof-bottom+.39,rim,8);
        for(let h=0;h<4;h++)slab(x,sill-.62+pitch*h,.301,.205,.062,.19,grey,'metal');
      }
    }
    if(j===3){
      // Along the low side the full lower floor is visible.
      for(let k=0;k<n;k++){
        const u=(k+.5)*l;
        slab(u,12.05,.11,3.91,3.84,.25,'#908f88');
        panel(u,12.34,.248,3.55,3.3,'#d0d0c7');
        panel(u,13.89,.267,3.26,1.35,'#435257');
        for(let i=0;i<11;i++)panel(u,13.968+i*.115,.286,3.31,.041,'#aeb4ad');
      }
    }
    if(j===0||j===2){
      for(let k=0;k<6;k++){
        const u=(j===0?k+.5:5.5-k)*w/6;
        const [x,,z]=f.point(u,0,.2);
        const bottom=e.ground(x,z)+.59;
        if(bottom>15.04)continue;
        panel(u,bottom,.04,3.32,15.82-bottom,steel);
        for(let y=bottom+.06;y<15.78;y+=.14)panel(u,y,.081,3.33,.054,'#a7aba5');
      }
    }
  }
  e.tops.push({west:true,p:shell,lo:sill,top:roof+2.845,st:record[0],floors:record[1],name:''});
}
function roofs(e){
  const cap=(a,b,c,d,y,h,col,m='plain')=>e.box(m,(a+c)/2,y,(b+d)/2,c-a,h,d-b,col);
  cap(-982,-43,-944,-32,roof-.25,.25,'#7c7971');
  cap(-982,-32,-944,-12,roof-.25,.25,'#d6ccba');
  for(let i=0;i<3;i++)cap(-981.8,-32+.87*i,-944.2,-31.81+.87*i,roof,.25,grey);
  for(let i=1;i<8;i++)cap(-982+i*4.75,-31.7,-981.93+i*4.75,-12.4,roof,.046,'#afa596');
  for(let i=0;i<4;i++)cap(-981.7,-29+i*4.4,-944.3,-28.935+i*4.4,roof,.033,'#bcb09e');
  // L-shaped head on the dark part of the roof and the smaller pale-rimmed southeast cap.
  cap(-970.3,-42.6,-966.9,-35,roof,2.69,cream);
  cap(-966.9,-38.8,-964.1,-35,roof,2.69,cream);
  cap(-970.49,-42.77,-966.72,-34.82,roof+2.69,.155,'#bfb9a7');
  cap(-966.72,-39,-963.91,-34.82,roof+2.69,.155,'#bfb9a7');
  cap(-959.2,-18.3,-951.1,-14.2,roof,1.84,cream);
  cap(-959.33,-18.42,-950.97,-14.08,roof+1.84,.16,rim);
  cap(-959.07,-18.15,-951.23,-14.36,roof+2,.03,'#706d66');
  for(const [x,z,y] of [[-967,-35,roof+.48],[-955.15,-14.2,roof+.31]]){
    e.box('metal',x,y,z,4.64,1.19,.14,steel);
    for(let i=0;i<8;i++)e.box('metal',x,y+.073+.142*i,z+.115,4.71,.055,.11,grey);
  }
  for(const x of [-979.2,-975.4,-957.5,-949.5]){
    e.cyl('metal',x,roof,-34.4,.19,.63,steel,10);
    e.cyl('metal',x,roof+.63,-34.4,.34,.12,rim,10);
  }
}

function steps(e){
  // A short tapered landing squares the sloping yard to the flat threshold.
  for(const z of [-17.3,-13.7]){
    const x=-989,y=e.ground(x,z)+.115;
    e.buf('plain',x,z).quad([x,y,z],[-985.1,15.82,z],[-985.1,15,z],[x,15,z],
      [0,0,z< -15.5?-1:1],uv(2,.5),e.lin(grey));
    e.walls.push([-985.1,z,-982,z]);
    for(let i=0;i<3;i++){
      const u=-985.06+i*1.48;
      e.box('metal',u,15.46,z,.065,1.42+.26*Math.min(i,1),.065,steel);
    }
    e.box('metal',-984.32,16.98,z,1.58,.073,.084,steel,0,0,Math.atan2(.26,1.48));
    e.box('metal',-982.84,17.11,z,1.52,.073,.084,steel);
  }
  for(const [i,y] of stairs.entries()){
    const width=i===4?1.66:.36,x=-985.1+.36*i;
    e.box('plain',x+width/2,15.12,-15.5,width,y-15.12,3.6,'#a89e8c');
    e.box('metal',x+.054,y,-15.5,.041,.009,3.43,steel);
  }
}

function pavingMesh(e){
  const {ground,lin,buf}=e;
  const plane=(x,z,X,Z,colour,mat='pave',offset=.115,ramp=false)=>{
    const m=Math.ceil((X-x)/2.6),n=Math.ceil((Z-z)/1.85);
    function pt(i,j){
      const a=x+i*(X-x)/m,b=z+j*(Z-z)/n,h=ground(a,b)+offset;
      return [a,ramp?h+(15.82-h)*i/m:h,b];
    }
    const b=buf(mat,x,z),c=lin(colour);
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const p=pt(i,j),q=pt(i,j+1),r=pt(i+1,j+1),s=pt(i+1,j);
      const u=(p[1]-s[1])*m/(X-x),v=(p[1]-q[1])*n/(Z-z),d=Math.hypot(u,1,v);
      b.quad(p,q,r,s,[u/d,1/d,v/d],[p,q,r,s].map(a=>[a[0]/4,a[2]/4]),c);
    }
  };
  for(const r of paving)plane(...r,'#ddd7c8','pave',.115,r[2]===-985.1);
  // A partly occupied row of transverse bays at the outer edge of the apron.
  for(let i=0;i<=12;i++){
    const z=space(i)-1.395;
    plane(-1000.95,z-.04,-995.15,z+.04,'#efe8d6','plain',.132);
    if(i===12)break;
    const u=space(i);
    e.box('plain',-1000.69,ground(-1000.69,u)+.032,u,.29,.254,1.78,grey,0,-.12);
  }
  plane(-1001.05,-41.74,-1000.95,-8.24,'#efe8d6','plain',.132);
  for(let j=0;j<18;j++){
    const z=-41+j*1.78;
    plane(-993.55,z,-993.24,z+1.72,steel,'metal',.131);
    for(let k=0;k<9;k++)plane(-993.52,z+.04+k*.19,-993.27,z+.096+k*.19,'#8b9191','metal',.141);
  }
}

function shelters(e){
  // The pale high-side walk and the small blue covering southeast of it.
  for(const [x,z,w,d,y,col,n] of [[-963,-10.52,37,3.02,19.63,'#c8b597',8],
    [-939.19,-11.66,9.6,10.2,19.44,'#47688b',3]]){
    e.box('metal',x,y,z,w,.135,d,col);
    const ribs=Math.round(w/.69);
    for(let i=0;i<=ribs;i++)
      e.box('metal',x-w/2+w*i/ribs,y+.135,z,.052,.057,d,i===0||i===ribs?rim:col);
    for(const side of [-1,1]){
      const b=z+side*(d/2-.23);
      e.box('metal',x,y-.22,b,w,.22,.16,steel);
      if(side<0&&w>10)continue;
      for(let i=0;i<=n;i++){
        const a=x-w/2+.34+(w-.68)*i/n,low=e.ground(a,b);
        e.box('metal',a,low,b,.16,y-low,.16,steel);
        e.box('plain',a,low,b,.38,.43,.38,grey);
        e.solid(a,b,.38,.38);
      }
    }
  }
}

// The low service main in the grass beside the driveway, January 2021.
function yardFittings({box,cyl,ground,solid}){
  const z=-45.15,y=ground(-986.5,z)+.43,blue='#25649a';
  box('metal',-986.55,y,z,4.9,.14,.14,rim);
  solid(-986.55,z,5.18,.29);
  for(const x of [-989,-984.1]){
    const b=ground(x,z)-.07;
    cyl('metal',x,b,z,.116,y-b+.14,blue,7);
    cyl('metal',x,y+.14,z,.042,.14,steel,5);
    cyl('metal',x,y+.28,z,.157,.042,blue,8);
  }
  const x=-981.75,h=-46.93,b=ground(x,h),red='#c33e2c';
  cyl('metal',x,b-.1,h,.115,.83,red,8);
  box('metal',x,b+.47,h,.49,.136,.145,red);
  cyl('metal',x,b+.73,h,.155,.085,red,8);
  solid(x,h,.41,.24);
  cyl('metal',-991,ground(-991,-46)-.055,-46,.51,.102,steel,12);
}

export function makeWestYard(W){
  const site=W.D.west?.yard;
  if(!site)return;
  facades(W,site.plan[0]);
  roofs(W);
  pavingMesh(W);
  steps(W);
  shelters(W);
  yardFittings(W);
}
