// 月明轩. The aerial places the island in front of the central walk.
// The gatehouse and pool details follow the Fang street photographs.
// The precise splitter, basin edges and changes of level are inferred.
import {yueSurfaces} from './yue-water.js';
import {gateDetails,gateMaterials} from './yue-entrance.js';
import {islandBed,pondEdges} from './yue-banks.js';
import * as T from './lib/three.module.min.js';
import {yueFountain as island} from './yue-roads.js';

const stone='#c2ac8f',cream='#ece1c8',ink='#293534',silver='#c4cfce';
const tau=Math.PI*2;
const X=-987.35,Z=682.85,angle=2.324;
const co=Math.cos(angle),si=Math.sin(angle);
const gate=(u,v)=>[X+u*co+v*si,Z-u*si+v*co];
const ring=(x,z,r,n=40)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),z+r*Math.sin(i*tau/n)]);
const pools=[
  [[-936,670],[-934,669],[-930,669],[-928.5,670],[-928.5,677.9],
    [-931,677.6],[-934,675.9],[-936.1,672.8]],
  [[-927.8,670.3],[-924,671.1],[-919.5,670.4],[-919.5,682.6],[-922,681.8],
    [-925,679.6],[-927.8,678.2]],
  [[-918.8,670.3],[-914.2,668.2],[-910.8,668],[-908.8,670],[-909.1,672.6],
    [-912.8,674.4],[-914.3,678.8],[-915.8,682],[-918.8,682.6]]
];
const fountain=ring(island.x,island.z,3.48);
export const yuePools=()=>[...pools,fountain];
export const yueBanks=()=>[[-937,674,1.21],[-935.8,677.4,1.08],[-932.4,679,1.24],
  [-910.4,677.8,1.06],[-917,665,1.27]].map(([x,z,s])=>({x,z,s,k:1}));

// Preserve the public road outside the entrance. Allow room for canopy
// and for the full body of vehicles beside the planted divider.
export function yueParkBlocked({x,z,k,s=1}){
  const dx=x-X,dz=z-Z;
  const m=k===4?2.75:k===0||k===1?Math.min(5,3*s):.6;
  const v=dx*si+dz*co;
  const start=k===4?-5.8:-7.3;
  return (v>start-m&&v<15+m&&Math.abs(dx*co-dz*si)<11+m)||
    Math.hypot(x-island.x,z-island.z)<11+m||
    (x> -940-m&&x< -906+m&&z>664-m&&z<685+m);
}

function kit(env){
  const {box,ground,buf,lin,mats,waterMat,walls}=env;
  yueSurfaces(env,island);gateMaterials(env);
  mats.yueWater??=new T.MeshStandardMaterial({normalMap:waterMat?.normalMap??null,
    normalScale:new T.Vector2(.14,.14),roughness:.11,metalness:.14,vertexColors:true});
  function panel(name,p,n,c,uv=[[0,0],[1,0],[1,1],[0,1]]){
    buf(name,p[0][0],p[0][2]).quad(...p,n,uv,lin(c));
  }
  function slab(name,p,y,c){
    const b=buf(name,...p[0]),k=b.nv,col=lin(c);
    for(const [x,z] of p)b.v(x,y,z,0,1,0,x*.23,z*.23,...col);
    for(const [a,d,e] of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
      b.tri(k+a,k+e,k+d);
  }
  function side(p,y,c){
    for(const [i,[x,z]] of p.entries()){
      const [a,b]=p[(i+1)%p.length],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
      panel('plain',[[a,ground(a,b)-.4,b],[x,ground(x,z)-.4,z],[x,y,z],[a,y,b]],
        [dz/l,0,-dx/l],c,[[0,0],[l/2,0],[l/2,1],[0,1]]);
      walls.push([x,z,a,b]);
    }
  }
  function rail([x,z],[a,b],y,w,h,c,mat='plain'){
    box(mat,(x+a)/2,y,(z+b)/2,Math.hypot(x-a,z-b)+.025,h,w,c,Math.atan2(z-b,a-x));
  }
  function mesh(mat,g,x,y,z,c,turn=0){
    const b=buf(mat,x,z),k=b.nv,col=lin(c),C=Math.cos(turn),S=Math.sin(turn);
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      b.v(x+p.getX(i)*C+p.getZ(i)*S,y+p.getY(i),z+p.getZ(i)*C-p.getX(i)*S,
        C*n.getX(i)+S*n.getZ(i),n.getY(i),C*n.getZ(i)-S*n.getX(i),
        uv.getX(i)*2,uv.getY(i),...col);
    }
    for(const i of g.index.array)b.tri(k+i);
  }
  return {...env,panel,slab,side,rail,mesh};
}

function roundabout(e){
  const {ground,mesh,slab,side}=e;
  const {x,z,r}=island;
  const edge=ring(x,z,r,48);
  // The terrain is steep by the gate. Step the stone base down to its
  // own local grade. Only the final water surface needs to be level.
  const y=Math.max(...fountain.map(p=>ground(...p)))+.18;
  islandBed(e,island,y,edge);
  side(fountain,y+.14,stone);
  slab('yueBasin',fountain,y,'#3a7176');
  mesh('white',new T.TorusGeometry(3.48,.145,6,56).rotateX(Math.PI/2),x,y+.15,z,cream);
  mesh('white',new T.CylinderGeometry(.6,.86,.71,24),x,y+.19,z,cream);
  mesh('white',new T.CylinderGeometry(1.06,.6,.23,28),x,y+.66,z,'#e1d5b8');
  mesh('metal',new T.SphereGeometry(.43,20,12),x,y+1.12,z,'#d1b276');
  const stream=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(.88,.74,0),
    new T.Vector3(1.89,2.62,0),new T.Vector3(2.79,-.05,0)),14,.022,5);
  const fitting=new T.CylinderGeometry(.05,.057,.147,7);
  const spray=[.012,.019,.024].map(r=>new T.SphereGeometry(r,4,3).scale(1,1.51,1));
  for(let i=0;i<12;i++){
    const t=i*tau/12;
    mesh('metal',fitting,x+.88*Math.cos(t),y+.757,z-.88*Math.sin(t),'#947551');
    mesh('yueJet',stream,x,y,z,'#b7d8de',t);
    for(let j=0;j<14;j++){
      const b=t+.043*Math.sin(j*2.4+i),r=2.765+.141*Math.cos(i+j*7);
      mesh('yueJet',spray[j%3],x+r*Math.cos(b),y+.042+.052*Math.sin(i*2+j),z-r*Math.sin(b),'#cee1de');
    }
  }
}

function garden(e,plants){
  const {ground,slab,side,rail,box,mesh}=e;
  const levels=pools.map(p=>Math.max(...p.map(a=>ground(...a)))+.13);
  // Keep the sandy shallow water level across each reach of the hillside.
  // Low sections of chain sag between the posts along the garden walk.
  const post=new T.CylinderGeometry(.029,.038,.52,7);
  const cap=new T.SphereGeometry(.069,8,6);
  for(const [j,p] of pools.entries()){
    const y=levels[j];
    side(p,y+.16,stone);
    slab('yueShallows',p,y,'#957843');
    for(const [i,a] of p.entries()){
      const b=p[(i+1)%p.length];
      rail(a,b,y-.02,.41,.245,cream);
      if(a[1]<673&&b[1]<673){
        const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.95);
        const at=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n];
        for(let k=0;k<n;k++){
          const [x,z]=at(k),[X,Z]=at(k+1);
          box('plain',x,y+.195,z,.211,.514,.211,stone);
          box('white',x,y+.681,z,.25,.08,.25,cream);
          mesh('metal',post,x,y+.62,z,ink);
          mesh('metal',cap,x,y+.89,z,ink);
          const len=Math.hypot(X-x,Z-z);
          for(let l=0;l<5;l++){
            const [u,v]=at(k+(l+.5)/5),dy=.078*(l-2);
            box('metal',u,y+.662+.039*(l-2)**2,v,Math.hypot(len/5,dy)+.01,.023,.023,
              ink,Math.atan2(z-Z,X-x),0,Math.atan2(dy,len/5));
          }
        }
      }
    }
    if(j===1){
      for(const x of [-924.67,-923,-921.33])box('plain',x,y+.15,670.98,.26,.39,.61,stone);
      box('white',-923,y+.54,670.98,4.45,.11,.7,cream);
    }
  }
  pondEdges(e,pools,levels,plants);
  plants.push(...yueBanks());
}

// Water-green guard booth with a deep silver canopy and louvred glass.
// The vertical lettering and the crescent grille share a pale stone frame.
function booth(e,plants){
  const {ground,box,cv,tx,mats,night,panel,walls,mesh}=e;
  const grade=(u,v)=>ground(...gate(u,v));
  const block=(m,u,y,v,w,h,d,c)=>{
    const [x,z]=gate(u,v);
    box(m,x,y,z,w,h,d,c,angle);
  };
  const wall=(u,v,U,V)=>walls.push([...gate(u,v),...gate(U,V)]);
  const h=grade(0,.92)+.24;
  block('plain',0,h-1.18,2,2.54,1.18,2.62,stone);
  block('white',0,h-.13,2,2.67,.13,2.75,'#d2d7d4');
  block('white',0,h,2,2.21,.92,2.34,'#c1d1c8');
  block('metal',0,h+.92,2,2.17,1.51,2.31,'#256768');
  block('metal',0,h+.89,2,2.37,.067,2.47,silver);
  for(const side of [-1,1]){
    for(const u of [-1.099,0,1.099])block('metal',u,h+.93,2+1.16*side,.064,1.52,.1,silver);
    for(const v of [1.42,2.38])block('metal',1.1*side,h+.93,v,.054,1.53,.075,silver);
    for(let l=0;l<4;l++){
      const y=h+2.01+l*.103;
      block('metal',0,y,2+side*1.207,2.34,.036,.123,'#93a8a0');
      block('metal',side*1.14,y,2,.124,.036,2.46,'#93a8a0');
    }
    wall(-1.25,2+side*1.28,1.25,2+side*1.28);
    wall(1.25*side,.72,1.25*side,3.28);
  }
  block('metal',0,h+2.42,2,3.01,.124,3.22,ink);
  block('metal',0,h+2.54,2,3.13,.15,3.35,silver);
  block('metal',0,h+2.69,2,1.98,.48,2.03,'#38706c');
  block('metal',0,h+3.17,2,2.15,.08,2.27,'#d3e1dd');
  // The narrow planted traffic island follows the two diverging lanes.
  for(const side of [-1,1])for(let j=0;j<14;j++){
    const v=j-4.1,u=side*(j<3?1.13:1.44);
    const y=grade(u,v-.501),Y=grade(u,v+.501);
    const [x,z]=gate(u,v);
    box('plain',x,(y+Y)/2-.343,z,.134,.57,Math.hypot(1,Y-y)+.035,
      cream,angle,Math.atan(y-Y));
    if(j<4||j>8){
      const [x,z]=gate(u*.55,v);
      plants.push({x,z,k:2,s:.73,c:[1.15,1.43,.71]});
    }
  }
  for(const v of [-3.48,-1.842,-.208,4.68,6.29,8.03]){
    const [x,z]=gate(0,v);
    mesh('hedge',new T.SphereGeometry(.647,11,7),x,ground(x,z)+.789,z,'#c4de85');
  }
  wall(-1.19,-4.56,-1.19,9.3);
  wall(1.19,-4.56,1.19,9.3);

  // Looking in from road 20, decreasing u runs to the right. The
  // inscription is on the left end of the wall, beside the crescent.
  const U=-9.765,V=-4.73,Y=Math.max(grade(U-1.56,V),grade(U+1.56,V))+.109;
  block('plain',U,Y-1.23,V,3.381,1.39,.523,stone);
  block('white',U,Y+.121,V,3.417,.083,.548,cream);
  const label=U+1.037;
  block('pave',label,Y+.2,V,1.203,1.934,.365,'#ded7be');
  block('plain',U,Y+2.122,V,3.334,.111,.437,cream);
  block('plain',U-1.598,Y+.2,V,.141,1.923,.382,cream);
  for(let j=0;j<24;j++){
    const q=(j+.5)/24,t=q*2-1,w=.117+.794*(1-Math.sqrt(1-t*t));
    block('plain',U+.443-w/2,Y+.192+q*1.929-.041,V,w,.085,.365,'#ded7be');
  }
  for(let j=0;j<13;j++)
    block('metal',U-.59,Y+.264+j*.148,V,1.95,.037,.09,ink);
  wall(U-1.657,V,U+1.657,V);
  for(const side of [-1,1]){
    block('metal',U+.461,Y+.209,V+.189*side,.027,1.911,.032,'#ac925c');
    for(const h of [.221,2.083])block('metal',U,Y+h,V+.19*side,3.208,.027,.026,'#ad8e59');
  }
  const [c,g]=cv(256,640);
  g.fillStyle='#422d22';g.font='bold 160px "Noto Serif CJK SC","Songti SC",serif';
  g.textAlign='center';g.textBaseline='middle';
  [...'月明轩'].forEach((letter,i)=>g.fillText(letter,117,96+i*175));
  const map=tx(c);
  mats.yueSign=new T.MeshStandardMaterial({map,alphaTest:.32,roughness:.5,emissiveMap:map,emissive:0xffffff});
  night.push([mats.yueSign,.48]);
  const pt=(u,v,y)=>{const [x,z]=gate(u,v);return [x,y,z]};
  for(const d of [-1,1]){
    const corner=(a,b)=>pt(label+a*d,V+.188*d,Y+b);
    panel('yueSign',[corner(-.363,.318),corner(.363,.318),corner(.363,2.027),corner(-.363,2.027)],
      [si*d,0,co*d],'#ffffff');
  }
  for(const u of [-1.34,1.34,-6.52]){
    const v=5.21,y=grade(u,v);
    for(let j=0;j<6;j++)block('metal',u,y-.215+.195*j,v,.138,.196,.138,j%2?'#ffc72b':ink);
    wall(u-.08,v,u+.08,v);
  }
  gateDetails(e,{block,wall,h,grade,point:gate,angle},plants);
  const P=-6.792,B=-5.461,H=grade(P,B);
  block('metal',P,H-.25,B,.082,2.66,.082,silver);
  const [x,z]=gate(P,B-.1);
  mesh('metal',new T.CylinderGeometry(.39,.39,.07,32).rotateX(Math.PI/2),x,H+2.33,z,'#b72e25',angle);
  block('white',P,H+2.26,B-.142,.56,.13,.025,'#faf7ed');
  // Galvanised reverse and fastening bands face the kiosk.
  mesh('metal',new T.CylinderGeometry(.393,.393,.035,32).rotateX(Math.PI/2),x+si*.038,H+2.33,z+co*.038,'#848b88',angle);
  for(const h of [2.134,2.429])block('metal',P,H+h,B-.002,.612,.037,.1,silver);
}

export function makeYuePark(env,sites){
  if(!sites.length)return [];
  const local=kit(env),plants=[];
  roundabout(local);
  garden(local,plants);
  booth(local,plants);
  return plants;
}
