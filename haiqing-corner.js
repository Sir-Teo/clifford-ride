// White louvred building and the two garden approaches between the
// last south rows of 海晴居. See docs/haiqing-corner.md.
import {landingHeight,cornerRing,cornerBase,cornerRoof,doors,walks,east,west,north,south} from './haiqing-corner-plan.js';
import {hupanEnv} from './hupan-kit.js';
import {cornerBirds} from './haiqing-corner-birds.js';
import {streetlamp} from './haiqing-channel.js';
import {wheelie} from './shan-walk-kit.js';

const pale='#e9eae5',cream='#e7e4d7',iron='#322f2a';
const cx=(east+west)/2,cz=(south+north)/2;
function shell({box,buf,lin},y){
  const slab=(h,H,w,c,m='plain')=>box(m,cx,y+h,cz,east-west+2*w,H-h,south-north+2*w,c);
  slab(-1.31,.21,0,'#cbc4b4');
  slab(.21,7.731,0,pale);
  slab(7.72,7.814,.11,'#b8b5a9');
  slab(7.813,7.94,.147,cream);
  slab(7.94,7.979,.183,'#b9a190');
  slab(7.978,8.039,-.493,'#96958a','pave');
  const point=(i,d,h)=>{
    const [x,z]=cornerRing[i%4];
    return [x+Math.sign(x-cx)*d,y+h,z+Math.sign(z-cz)*d];
  };
  // Red cap visible between the branches, with a darker deck inside.
  const profile=[[.185,7.974],[-.416,8.291,[.961,.761,.623],'tile'],
    [-.491,8.31,'#b87d65'],[-.533,8.31,'#956856'],[-.533,8.028,'#766c60']];
  for(let i=0;i<4;i++)for(let j=1;j<profile.length;j++){
    const [d,h]=profile[j-1],[D,H,c,m='plain']=profile[j];
    const p=[point(i,d,h),point(i+1,d,h),point(i+1,D,H),point(i,D,H)];
    const u=i%2?0:2,l=Math.hypot(D-d,H-h);
    const n=[0,(d-D)/l,0];
    n[2-u]=Math.sign(p[0][2-u]-(i%2?cz:cx))*(H-h)/l;
    buf(m,cx,cz).quad(...p,n,p.map((q,k)=>[q[u]/2.25,k<=1?0:l/1.37]),m==='tile'?c:lin(c));
  }
}

function stack({quad,block},x,w,first=0){
  const panel=(l,r,h,H,d,D,c,m='plain')=>
    quad(m,[[l,h,d],[r,h,d],[r,H,D],[l,H,D]],c);
  const a=x-w/2,b=x+w/2;
  block(x,.145,.023,w+.151,7.56,.052,'#cbc6b9');
  for(const t of [a-.102,b+.102])block(t,.144,.067,.114,7.58,.15,pale);
  // Four visible openings high on the north wall. This is a vent
  // pitch independent of the estimated floor count used on the map.
  for(let j=first;j<4;j++){
    const y=.21+j*1.964,Y=y+1.006;
    panel(a,b,y,Y,.055,.055,iron,'metal');
    for(let k=0;k<19;k++){
      const h=y+.052*k;
      panel(a,b,h,h+.044,.103,.062,k%2?'#78736a':'#635d54','metal');
    }
    if(!j)continue;
    // Three bands carry the same 68 cm stain below each louvre.
    for(let k=0;k<3;k++)
      panel(a,b,y-(k+1)*.68/3,y-k*.68/3,.054,.054,
        ['#887f74','#a49b8d','#bab3a4'][k]);
    // Shallow galvanized guards with canted ends at the upper vents.
    block(x,y-.053,.211,w+.167,.058,.391,iron,'metal');
    for(const t of [y+.049,y+.219])panel(a-.086,b+.086,t,t+.026,.391,.391,iron,'metal');
    for(let k=0;k<=9;k++){
      const u=a-.063+(w+.126)*k/9;
      panel(u-.009,u+.009,y-.009,y+.248,.392,.392,iron,'metal');
    }
    for(const u of [a-.076,b+.076]){
      block(u,y+.222,.237,.024,.024,.331,iron,'metal');
      block(u,y-.016,.394,.021,.269,.021,iron,'metal');
    }
  }
}

function doorway({block,quad},x,h){
  block(x,h,.076,1.958,2.53,.161,'#534f43','metal');
  for(const s of [-1,1]){
    const u=x+s*.467;
    block(u,h+.063,.158,.916,2.38,.048,'#b3ae9f','metal');
    for(const a of [.112,1.762]){
      block(u,h+a,.187,.833,.582,.037,'#625f54','metal');
      for(let k=0;k<11;k++){
        const l=u-.413,r=u+.413,y=h+a+.052*k;
        quad('metal',[[l,y,.239],[r,y,.239],[r,y+.043,.196],[l,y+.043,.196]],'#9a988b');
      }
    }
    block(x+s*.096,h+.92,.228,.037,.34,.06,iron,'metal');
    block(x+s*1.051,h-.093,.179,.174,2.749,.372,pale);
  }
  block(x,h+2.534,.404,2.421,.119,.911,cream);
  block(x,h+2.651,.406,2.457,.056,.966,'#bbb9ad');
  // The small coloured placards are illegible from the street.
  for(const [u,w,c] of [[-.578,.284,'#e8b445'],[-.162,.317,'#a3acad'],[.531,.19,'#a4473d']])
    block(x+u,h+1.297,.191,w,.299,.023,c,'plain');
}

function frontage(env,base){
  const face=(x,z,fx,fz)=>hupanEnv(env,{x,z,fx,fz,base});
  const street=face(cx,north,0,-1),end=face(west,cz,-1,0);
  for(const u of [-4.738,-1.587,1.587,4.738])stack(street,u,.937);
  for(const u of [-3.144,3.144])street.block(u,.112,.084,.071,7.59,.095,'#c1c1bb','metal');
  street.block(-2.284,2.417,.084,.381,.427,.121,'#3f403b','metal');
  for(const z of [325.196,329.71,331.47,333.23,337.61])stack(end,z-cz,.783);
  for(const z of doors)doorway(end,z-cz,env.ground(west,z)+.155-base);
  for(const z of [325.46,330.51,335.55,337.68])
    env.box('metal',east+.038,base-.81,z,.077,8.532,.072,'#b8b8af');
  // Only the corner of the opposite wall can be seen from the path.
  // Continue the plain plinth and paired pipes on the south wall.
  for(const x of [west+.246,east-.246])
    env.box('metal',x,base-.92,south+.052,.083,8.63,.081,'#b9b8b2');
}

function paving({buf,ground,lin}){
  const surface=buf('kerb',cx,north);
  for(const [id,path] of walks.entries()){
    const col=lin(id===2?'#d3c8b6':id===1?'#c3bdaf':'#e3d8c6');
    for(let i=1;i<path.length;i++){
      const [z,l,r]=path[i-1],[Z,L,R]=path[i];
      const n=Math.ceil((Z-z)/1.31),m=Math.ceil(Math.max(r-l,R-L)/(id===2?.48:1.34));
      const p=(j,k)=>{
        const t=k/n,u=j/m,a=l+(L-l)*t,b=r+(R-r)*t,x=a+(b-a)*u,d=z+(Z-z)*t;
        return [x,ground(x,d)+landingHeight(x,d),d];
      };
      // Keep the fine grid on the short zebra ramp. Beyond its toe,
      // join three strips where the parking surface has constant lift.
      for(let k=0;k<n;k++)for(let j=0,next;j<m;j=next){
        const stride=id===2&&Math.min(l+(r-l)*j/m,L+(R-L)*j/m)>=-632.48?3:1;
        next=Math.min(m,j+stride);
        const q=[p(j,k),p(j,k+1),p(next,k+1),p(next,k)];
        surface.quad(...q,[0,1,0],q.map(([x,,z])=>[x*.622,z*.622]),col);
        for(const h of [0,1,2,3]){
          if([j!==0,i!==path.length-1||k!==n-1,next!==m,i!==1||k!==0][h])continue;
          const a=q[h],b=q[(h+1)%4],dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
          const foot=([x,y,z])=>[x,y-.423,z];
          surface.quad(a,foot(a),foot(b),b,[-dz/d,0,dx/d],[[0,1],[0,0],[d,0],[d,1]],lin('#a99a87'));
        }
      }
    }
  }
}

function planting({ground,box,rng}){
  const plants=[],r=rng(21735);
  // Alternating lobes of low yellow and burgundy foliage along
  // the west wall and a clipped dark border below the street vents.
  for(let i=0;i<4;i++){
    const x=-635.12+i*2.26,z=322.79;
    box('hedge',x,ground(x,z)-.104,z,2.292,.524,.867,[.812,.953,.7]);
  }
  for(let i=0;i<9;i++){
    const z=320.8+i*1.843;
    for(let j=0;j<4;j++){
      const x=-640.52+j*.214+.038*Math.sin(i+j);
      plants.push({k:2,x,z:z+.236*Math.cos(j),s:.393+.071*r(),c:i%2?[1.521,.554,.956]:[1.46,1.61,.68]});
    }
  }
  for(const [x,z,s] of [[-625.23,321.64,.678],[-623.66,321.23,.596],[-622.7,322.77,.64],
    [-614.09,321.57,.643],[-612.86,321.28,.713]])plants.push({x,z,k:1,s});
  for(let j=0;j<13;j++)plants.push({x:-635.72+.84*r(),z:319.72+.23*j,k:2,s:.468+.106*r()});
  return plants;
}

// Empty white bay marks at the bowl, and the low lip and triangular
// pale cap visible immediately behind the row of wheelie bins.
function court(env){
  const {ground,buf,walls,cyl}=env;
  const paint=buf('white',cx,north),stone=buf('kerb',cx,north);
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  for(const x of [-629.02,-626.88,-624.73]){
    for(let i=0;i<3;i++){
      const z=315.183+i*1.455,Z=z+1.456,a=x-i*.132,b=a-.132;
      paint.quad(p(a,z,.173),p(b,Z,.173),p(b+.071,Z,.173),p(a+.071,z,.173),
        [0,1,0],[[0,0],[0,1],[1,1],[1,0]],[.82,.808,.772]);
    }
  }
  const y=ground(-622.08,316.92);
  const cap=[[-624.23,316.49],[-623.12,317.56],[-621.13,317.56],[-621.13,316.49]];
  const points=h=>cap.map(([x,z])=>[x,y+h,z]);
  const top=points(.478),low=points(-.169);
  const uv=[[0,0],[0,1],[1,1],[1,0]];
  stone.quad(...top,[0,1,0],uv,[.891,.911,.915]);
  for(const [i,[x,z]] of cap.entries()){
    const j=(i+1)%4,[X,Z]=cap[j],r=Math.hypot(x-X,z-Z);
    const n=[(z-Z)/r,0,(X-x)/r];
    const mid=points(.353);
    stone.quad(top[i],mid[i],mid[j],top[j],n,uv,[.715,.766,.784]);
    stone.quad(mid[i],low[i],low[j],mid[j],n,uv,[.181,.196,.203]);
    walls.push([x,z,X,Z]);
  }
  cyl('plain',-621.68,y+.475,317.02,.175,.245,cream,12,.211);
  cyl('plain',-621.68,y+.709,317.02,.216,.049,pale,12);
  cyl('white',-621.68,y+.753,317.02,.144,.006,'#534737',12);
  // The pale cards sit proud of the small moulded badge. Keep the
  // four red blocks separate without guessing the lettering.
  for(let i=0;i<7;i++){
    const x=-621.19-i*.557,z=315.79,h=ground(x,z)+.155;
    const blue=[0,2,3,6].includes(i);
    const panel=(u,y,w,H,c,d=.278,shift=0)=>{
      const v=(a,b)=>[x+u+a,h+y+b,z-d];
      paint.quad(v(0,0),v(shift,H),v(shift+w,H),v(w,0),[0,0,-1],uv,env.lin(c));
    };
    panel(-.169,.411,.338,.338,cream,.27);
    panel(-.163,.677,.326,.065,blue?'#203650':'#427355');
    for(let j=0;j<4;j++)panel(-.152+j*.078,.434,.064,.056,'#b34c40');
    if(blue){
      panel(-.009,.495,.018,.061,iron);
      for(const k of [-1,1])panel(k*.068-.009,.551,.018,.108,iron,.278,-k*.068);
    }
    // Three uncovered mouths show beside the pale stone corner.
    if(i===0||i===2||i===3){
      const lip=(u,v)=>[x+u,h+1.002,z+v];
      paint.quad(lip(-.222,-.238),lip(-.222,.238),lip(.222,.238),lip(.222,-.238),
        [0,1,0],uv,env.lin('#10254a'));
      panel(-.267,.47,.534,.51,'#17458c',-.315);
    }
  }
}

export function haiqingCorner(env){
  if(!env.D.haiqingCorner)return [];
  const y=cornerBase(env.ground);
  shell(env,y);frontage(env,y);paving(env);
  env.tops.push(cornerRoof(env.ground));
  for(const [i,p] of cornerRing.entries())env.walls.push([...p,...cornerRing[(i+1)%4]]);
  const raised={...env,ground:(x,z)=>env.ground(x,z)+.155};
  for(const [i,k] of ['blue','dark','blue','blue','dark','dark','blue'].entries())
    wheelie(raised,-621.19-i*.557,315.79,k,1,Math.PI/2);
  streetlamp(env,-636.96,318.27);
  streetlamp(env,-609.11,319.71);
  court(env);cornerBirds(env);bendPaint(env);
  return planting(env);
}

// Yellow crosses on opposite kerbs and the double row of teeth west
// of the bend. Keep the zebra and its existing tactile approaches.
function bendPaint({buf,lin,ground}){
  const marks=buf('white',-640,311),up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
  const p=(d,v)=>{
    const x=-628-d+.3/153.9*v,z=311.4+.3/153.9*d+v;
    return [x,ground(x,z)+.166,z];
  };
  const yellow=lin('#c7a048'),chalk=lin('#dfdacc');
  const line=(d,v,D,V,col=yellow)=>{
    const h=.041/Math.hypot(D-d,V-v),a=(v-V)*h,b=(D-d)*h;
    marks.quad(p(d-a,v-b),p(D-a,V-b),p(D+a,V+b),p(d+a,v+b),up,uv,col);
  };
  for(const [d,v] of [[4.65,-2.46],[14.1,2.43]]){
    for(const s of [-1,1]){
      line(d+1.24*s,v-1.04,d+1.24*s,v+1.04,chalk);
      line(d+1.02*s,v-.81,d+1.02*s,v+.81);
      line(d-1.02,v+s*.81,d+1.02,v+s*.81);
      line(d-1,v-s*.79,d+1,v+s*.79);
    }
  }
  for(let j=0;j<12;j++){
    const v=(j-5.5)*.6,d=17.92;
    for(const s of [-1,1]){
      const tip=d+1.32*s;
      marks.quad(p(d,v-s*.29),p(tip,v-s*.012),p(tip,v+s*.012),p(d,v+s*.29),
        up,uv,j%3?yellow:lin('#bb974e'));
    }
  }
  buf('laneIron',-644,311).quad(p(15.58,.12),p(16.42,.12),p(16.42,.96),p(15.58,.96),
    up,uv,lin('#dbdcd6'));
}
