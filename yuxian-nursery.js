// 祈福精英幼儿园. Nominal floor areas are controlled by the 3,100 m²
// school profile. The 2.4 m shift from aerial roof to ground is estimated.
// The light middle roof is modelled as a canopy. The north blue patch is
// the pool photographed beside the D terraces, not a fourth block.
import {climbingWall,tyre} from './elite-climb.js';
import {mosaicPool} from './elite-pool.js';
import {wallSeed} from './architecture.js';

const create=(id,p,floors,height)=>({id,p,floors,height});
export const nurseryPlan=[
  create('K1',[[1117,171.7],[1130,171.7],[1130,178.6],[1135.7,178.6],
    [1135.7,193],[1144.1,193],[1144.1,200.3],[1128,200.3],[1128,193],[1117,193]],3,11.85),
  create('K2',[[1132.4,213],[1160,213],[1160,233.5],
    [1145,233.5],[1145,223.2],[1132.4,223.2]],3,11.85),
  create('K3',[[1145.5,193.4],[1160.3,193.4],[1160.3,204.5],[1145.5,204.5]],2,8.9)
];

const trim='#e7e5df',render='#f6f6f3',frame='#697e7c',steel='#384949';
const accent=['#eab99a','#95c4d7','#f4d566','#e5c9bd','#b0d9d6'];
const uv=[[0,0],[1,0],[1,1],[0,1]];
const room=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const right=Math.PI/2;
function local({box,cyl,sign,buf,lin,ground,walls,mats},base){
  const block=(x,y,z,w,h,d,col,mat='plain',a=0)=>box(mat,x,y+base,z,w,h,d,col,a);
  const post=(x,y,z,r,h,c,n=10,top=r)=>cyl('metal',x,base+y,z,r,h,c,n,top);
  const quad=(p,n,col,mat='plain',tex=uv,key)=>
    buf(mat,p[0][0],p[0][2]).quad(...p.map(([x,y,z])=>[x,base+y,z]),n,tex,lin(col),key);
  const atGround=(x,z)=>ground(x,z)-base;
  return {box,block,post,quad,atGround,sign,walls,base,mats,buf,lin};
}

// The ground dips at the terrace transition between the plan corners.
// Sample the full exposed perimeter to keep the low side closed.
function footing(atGround,p){
  let low=-.16;
  for(const [i,[x,z]] of p.entries()){
    const [X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z));
    for(let j=0;j<n;j++)low=Math.min(low,atGround(x+(X-x)*j/n,z+(Z-z)*j/n));
  }
  return low-.39;
}

// Closed orthogonal plans run clockwise on the map. Each face receives
// its own room IDs and top coping. The gate-side stair has taller lights.
function school(e,s){
  const {block,quad,atGround}=e,{p,floors,height,id}=s,gate=id==='K3';
  const roof=gate?7.6:11.04,pitch=roof/floors;
  const lo=footing(atGround,p);
  const cuts=[...new Set(p.map(v=>v[1]))].sort((a,b)=>a-b);
  // Cut horizontal bands between consecutive changes of plan width.
  for(let j=1;j<cuts.length;j++){
    const z=cuts[j-1],Z=cuts[j],xs=p.filter(([x,v],i)=>{
      const V=p[(i+1)%p.length][1];
      return Math.min(v,V)<=z&&Math.max(v,V)>=Z;
    }).map(t=>t[0]).sort((a,b)=>a-b);
    const [l,r]=xs,w=r-l,x=(l+r)/2;
    block(x,lo,(z+Z)/2,w,roof-lo,Z-z,render);
    block(x,roof,(z+Z)/2,w-.14,.048,Z-z,gate?'#74945a':'#978f80','pave');
  }
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],l=Math.hypot(X-x,Z-z);
    const u=(X-x)/l,v=(Z-z)/l,a=Math.atan2(-v,u),normal=[v,0,-u];
    const at=(t,y,d)=>[x+u*t+v*d,y,z+v*t-u*d];
    const band=(t,y,d,w,h,b,c,mat='plain')=>block(...at(t,y,d),w,h,b,c,mat,a);
    const panel=(A,B,y,Y,d,c,mat='metal',key)=>quad(
      [at(B,y,d),at(A,y,d),at(A,Y,d),at(B,Y,d)],normal,c,mat,key===undefined?uv:room,key);
    const h=gate?.45:.62;
    band(l/2,roof,-.08,l,h,.18,trim);
    band(l/2,roof+h,-.074,l+.06,.069,.27,'#b7b7b1');
    band(l/2,roof-.153,.028,l,.127,.121,trim);
    band(l/2,lo,.006,l,.3-lo,.04,'#d4cbbb','pave');
    // Guardrail at the edge of the green terraces.
    const terrace=gate||id==='K2'&&(i===0||i===1);
    if(terrace){
      const y=gate?height-.176:roof+h+.07;
      quad([at(l,y,-.083),at(0,y,-.083),at(0,height,-.083),at(l,height,-.083)],
        normal,steel,'rail',[[0,0],[l*.77,0],[l*.77,1],[0,1]]);
      band(l/2,height-.032,-.084,l,.032,.04,steel,'metal');
      if(gate)band(l/2,roof+h+.068,-.09,l,y-roof-h-.068,.163,render);
    }
    const tall=gate&&(i===1||i===0);
    if(tall)for(const y of [3.6,3.68,7.24,7.32])
      panel(0,l,y,y+.018,.018,'#b1ada1','plain');
    const count=tall?(i===1?4:3):Math.max(1,Math.floor(l/3.48));
    const unit=(l-1.27)/count;
    for(let f=0;f<floors;f++)for(let n=0;n<count;n++){
      const mid=tall&&!i&&!n?1.92:.635+(n+.5)*unit,y=pitch*f;
      const code=wallSeed(id.charCodeAt(1)+2200,i,15*f+n);
      const w=tall?unit*.666:Math.min(3.04,unit*.71);
      const door=f===0&&((id==='K1'&&i===3&&n===1)||(id==='K2'&&!i&&n===count-2)||
        (gate&&!i&&n===0));
      const Y=y+(door?.075:tall?.57:.91),top=y+(tall?3.29:2.96);
      const A=mid-w/2,B=mid+w/2;
      // May 2017 northbound view from the speed bump on 福宁路.
      // Patches of lemon, peach and sky blue wrap the bottom storey.
      const street=(gate||id==='K2')&&i===1;
      if(street&&f===0){
        const hues=['#f2db54','#9ed2e4','#efb8a1','#92c7e4'];
        for(let k=0;k<4;k++){
          const t=.16+k*.89;
          panel(mid-unit*.499,mid+unit*.499,t,t+.889,.023,hues[(k+2*n)%4],'plain');
        }
      }
      if(!tall&&((i===0&&id==='K2')||(id==='K1'&&i>1&&i<8)||i===2))
        panel(mid-unit*.498,mid+unit*.498,y+.298,top+.21,.024,
          accent[(f*3+n+2*i)%accent.length],'plain');
      panel(A,B,Y,top,.044,tall?'#414947':frame);
      panel(A+.074,B-.074,Y+.068,top-.076,.064,tall?'#a7b5b0':code%2?'#4b7073':'#547377',tall?'foyer':'dquPane',code);
      const panes=tall&&!i?3:tall||door?2:3;
      for(let k=1;k<panes;k++){
        const t=A+w*k/panes;
        panel(t-.033,t+.033,Y,top,.086,tall?'#a5ada8':trim);
      }
      for(const height of tall?[Y+.68,Y+1.36,Y+2.04]:[top-.55])
        panel(A,B,height-.03,height+.03,.093,frame);
      if(!door){
        // Solid wall behind the ledge. Keep its narrow front and both
        // horizontal faces in the facade batch rather than a closed box.
        const L=A-.055,R=B+.055;
        panel(L,R,Y-.063,Y+.012,.177,trim,'plain');
        for(const v of [-1,1]){
          const h=v>0?Y+.012:Y-.063;
          quad([at(L,h,.012),at(R,h,.012),at(R,h,.177),at(L,h,.177)],
            [0,v,0],v>0?render:'#b3b3ae');
        }
      }
      else{
        for(const k of [-1,1])band(mid+k*.106,Y+.74,.125,.032,.67,.061,steel,'metal');
        band(mid,top+.085,.441,w+.34,.118,.917,trim);
      }
    }
  }
  if(id==='K2'){
    // Narrow paired green roof strips in the northeast quarter.
    for(let i=0;i<6;i++)block(1147.1+2.08*i,roof+.048,218,2.07,.018,9.27,
      i%2?'#627f54':'#718f61','pave');
  }else if(id==='K1'){
    for(let n=0;n<3;n++){
      block(1120.1+n*3.2,roof+.05,182,2.2,.28,3.6,'#aba599');
      block(1120.1+n*3.2,roof+.33,182,2.32,.08,3.72,trim);
    }
  }
  return {...s,lo:e.base+lo,top:e.base+height};
}

function lettering(g,w,h){
  // The tiny marks around the roundel are too blurred to transcribe.
  g.save();g.scale(w/800,h/128);
  const f='"Noto Serif CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",serif';
  const ink='#111a33';
  g.textAlign='center';g.textBaseline='middle';
  for(const [offset,c] of [[-1,'#697590'],[0,ink]]){
    g.fillStyle=c;g.font='700 71px '+f;
    [...'祈福精英幼儿园'].forEach((ch,i)=>g.fillText(ch,185+94*i+offset,45+offset));
    g.font='700 33px Georgia,serif';g.fillText('CLIFFORD ELITE KINDERGARTEN',461+offset,106+offset,665);
  }
  for(const [r,c] of [[50,'#16224a'],[48,'#7284a0'],[45,'#263355'],[36,'#efeee6']]){
    g.beginPath();g.arc(68,62,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  }
  g.fillStyle='#354a77';
  for(let j=0;j<4;j++){
    g.save();g.translate(68,62);g.rotate(j*right);
    g.beginPath();g.moveTo(1,-2);g.quadraticCurveTo(-7,-29,0,-32);
    g.bezierCurveTo(8,-34,28,-23,29,-16);
    g.quadraticCurveTo(28,-7,1,-2);g.fill();g.restore();
  }
  g.beginPath();g.moveTo(11,106);g.quadraticCurveTo(68,79,124,106);
  g.lineTo(121,117);g.quadraticCurveTo(68,94,14,117);g.closePath();g.fillStyle='#ebce70';g.fill();
  g.restore();
}

// A shallow stack of the same cutout gives the letters visible sides
// when approached obliquely from the north. There is one canvas.
function letterDepth(mesh){
  if(!mesh?.material)return;
  mesh.material.roughness=.98;
  mesh.material.metalness=.13;
  const edge=mesh.material.clone();
  edge.color.setHex(0x42485c);
  edge.emissiveIntensity=0;
  for(const d of [.024,.048,.072]){
    const q=mesh.clone(false);
    q.position.set(0,0,-d);q.rotation.set(0,0,0);
    q.material=edge;mesh.add(q);
  }
}

function entrance(e){
  const {block,sign,walls,base,atGround}=e;
  // View west from 福宁路. The solid corner of the south building is
  // to the viewer's left and the pool is to the right.
  const z=188.4;
  for(const [start,end] of [[193.6,204.39],[213,233.51]]){
    const n=Math.ceil((end-start)/2.73);
    for(let i=0;i<n;i++){
      const Z=start+(end-start)*(i+.5)/n;
      const y=atGround(1161,Z);
      block(1161,y-.085,Z,.61,.813+(i%3)*.04,(end-start)/n,[.82,1.06,.66],'hedge');
    }
  }
  for(const Z of [183.77,193.03]){
    const lo=Math.min(-.17,atGround(1161,Z)-.23);
    block(1160.75,lo,Z,1.45,4.12-lo,.692,render);
    for(const dz of [-.09,.09])block(1161.49,.08,Z+dz,.038,3.98,.061,'#adaea9');
    block(1156.62,lo,Z,.7,4.12-lo,.692,render);
    block(1158.7,3.94,Z,5.62,.41,.743,render);
    walls.push([1156.32,Z,1161.47,Z]);
  }
  for(const x of [1156.23,1161.19])block(x,3.97,z,.765,.52,10.68,render);
  for(let j=0;j<=6;j++){
    const t=z-4.59+j*1.53;
    block(1158.73,3.992,t,4.76,.48,.636,render);
    if(j<6)block(1158.72,4.389,t+.765,4.35,.05,.934,'#cce0e1','eliteSkylight');
  }
  for(const x of [1156.23,1161.15])block(x,4.49,z,.808,.046,10.67,'#b4b5b0');
  for(const y of [4.55,5.34])block(1161.393,y,z,.021,.013,8.3,'#647174','metal');
  letterDepth(sign('',1161.681,base+4.871,z,right,8.51,1.64,{draw:lettering,glow:.29,day:.015}));
  // Recess the folding grille behind the portal and keep the frontage
  // clear. It closes the private garden at the back of the gateway.
  for(let j=0;j<8;j++){
    const Z=z-4.28+j*1.07;
    block(1156.64,0,Z,.068,1.68,.056,steel,'metal');
    for(const flip of [-1,1])e.box('metal',1156.64,base+.828-Math.hypot(1.07,1.44)/2,
      Z+.535,.045,Math.hypot(1.07,1.44),.049,steel,0,flip*Math.atan2(1.07,1.44));
  }
  block(1156.64,1.59,z,.09,.083,8.56,steel,'metal');
  walls.push([1156.64,183.87,1156.64,192.93]);
}

export function nurserySchool(env,base){
  const e=local(env,base);
  if(env.mats?.white){
    const m=env.mats.eliteSkylight=env.mats.white.clone();
    m.emissive.setHex(0xc4e4f5);m.emissiveIntensity=.58;
    env.night?.push([m,.13,.58]);
  }
  const plans=nurseryPlan.map(s=>school(e,s));
  entrance(e);
  mosaicPool(e);
  grounds(e);
  return plans;
}

// The curved uphill boundary is obscured by trees. Keep the visible
// street fence on the east and the pool side of the northern verge.
function fence(e,x,z,X,Z){
  const {block,quad,atGround,walls}=e;
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,n=Math.ceil(L/2.7);
  const at=(i,h)=>[x+(X-x)*i/n,h,z+(Z-z)*i/n];
  for(let i=0;i<=n;i++){
    const [a,,b]=at(i,0),lo=Math.min(-.15,atGround(a,b)-.15);
    block(a,lo,b,.103,1.85-lo,.103,steel,'metal');
    if(!i)continue;
    const [u,,v]=at(i-1,0),bottom=Math.min(lo,atGround(u,v)-.19);
    block((u+a)/2,bottom,(v+b)/2,L/n,.35-bottom,.19,'#c2b6a8','pave',Math.atan2(-s,c));
    block((u+a)/2,1.73,(v+b)/2,L/n,.067,.084,steel,'metal',Math.atan2(-s,c));
    quad([at(i,.291),at(i-1,.291),at(i-1,1.75),at(i,1.75)],[s,0,-c],steel,'rail',
      [[0,0],[2,0],[2,1],[0,1]]);
  }
  walls.push([x,z,X,Z]);
}

function grounds(e){
  const {block,quad,post,atGround}=e;
  // Low mosaic walls carry a shared raised court on the sloping east side.
  function deck(x,z,X,Z,col){
    const lo=footing(atGround,[[x,z],[X,z],[X,Z],[x,Z]]);
    block((x+X)/2,lo,(z+Z)/2,X-x,-lo-.044,Z-z,'#d9cfc0','pave');
    block((x+X)/2,-.044,(z+Z)/2,X-x,.044,Z-z,col,'pave');
  }
  deck(1135.71,178.71,1152.31,193,'#dac5ad');
  deck(1152.32,183.18,1160.11,193.39,'#e4ded4');
  // Keep the top landing level with the pool. Ease the transition to
  // the graded verge in five shallow treads below the portal.
  const drop=Math.max(.16,-atGround(1161.91,188.4));
  for(let i=0;i<5;i++){
    const x=1160.295+i*.37;
    const lo=Math.min(-drop-.29,atGround(x,184.14)-.17,atGround(x,192.62)-.17);
    block(x,lo,188.38,.37,-i*drop/5-lo,8.45,'#c2b8ad','pave');
    block(x+.147,-i*drop/5-.017,188.38,.08,.023,8.45,trim);
  }
  e.walls.push([1161.96,184.1,1161.96,192.68]);
  deck(1130.03,172,1152.31,178.59,'#8aab84');
  deck(1118.3,200.44,1145.33,212.77,'#759596');
  deck(1145.36,204.62,1161.73,212.77,'#759596');
  // High, open-sided cover between the main wing and pool, translucent
  // skylights and regularly spaced eaves beams above the paved court.
  for(const x of [1136.34,1150.93]){
    for(const z of [179.42,185.95,192.52])post(x,0,z,.134,4.12,trim);
    block(x,4.12,185.95,.22,.29,13.96,trim);
  }
  for(let j=0;j<=8;j++){
    const z=179.1+1.706*j;
    block(1143.66,4.41,z,15.45,.148,.154,render);
    if(j<8)block(1143.66,4.495,z+.853,15.36,.056,1.57,'#a9c0c5','metal');
  }
  // Red rubber straight and two climbing panels beside its uphill end.
  block(1134.35,.001,207.31,30,.025,3.64,'#b46351','pave');
  for(const side of [-1,0,1])block(1134.35,.026,207.31+side*1.68,30,.008,.06,'#f2e1cd','white');
  for(const x of [1119.6,1149.1])block(x,.026,207.31,.079,.008,3.42,trim,'white');
  block(1129.34,0,202.11,18,.192,2.88,'#619148','pave');
  block(1129.34,0,200.79,18,2.62,.21,'#6bb3a5');
  // Openings in the mint wall and a yellow guardrail along the crest.
  block(1129.34,2.62,200.79,18,.94,.21,'#93dbcc');
  block(1129.34,4.17,200.79,18,.25,.21,'#bce5d7');
  for(let j=0;j<=8;j++){
    const x=1120.58+j*2.19;
    block(x,3.56,200.79,.46,.61,.21,'#a0dccc');
    block(x,2.56,200.97,.035,.77,.035,'#f7be37');
  }
  for(const y of [2.81,3.04,3.27])block(1129.34,y,200.97,17.6,.035,.035,'#f7be37');
  climbingWall(e);
  for(const [x,X,col] of [[1120.35,1129.3,'#638942'],[1129.3,1138.3,'#e1bc8f']]){
    const slope=[[x,.18,203.98],[X,.18,203.98],[X,2.57,200.88],[x,2.57,200.88]];
    if(x<1125)quad(slope,[0,.792,.611],'#dfedc3','hedge',[[0,0],[9,0],[9,4],[0,4]]);
    else quad(slope,[0,.792,.611],col);
    if(x<1125){
      // Six columns of five rings on the grass in the 2021 view.
      const colours=['#368bc8','#e49869','#368bc8','#e0cd28','#e8c47b','#368bc8'];
      for(let j=0;j<5;j++)for(let i=0;i<6;i++){
        const t=(j+.5)/5;
        tyre(quad,x+(X-x)*(i+.5)/6,.18+2.39*t,203.98-3.1*t,colours[i]);
      }
    }else for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      block(x+.66+1.07*i,.527+j*.512,203.52-j*.664,.149,.121,.17,
        ['#fece34','#4a9cce','#d67956','#87a52c'][(j+i*3)%4]);
    }
  }
  // Low play pieces on the outer verge. Alternating strips suggest
  // the ribs on the purple hump without a new texture or material.
  const z=209.64;
  for(const [x,h,c] of [[1126.9,.17,'#ce515e'],[1127.47,.14,'#65cdb2'],
    [1129.12,.21,'#eb6480'],[1129.69,.12,'#5abf8b'],[1130.26,.16,'#69b2d7']])
    block(x,0,z,.56,h,.63,c,'white');
  const arch=(i,d)=>[1127.75+i*1.08/11,.24*Math.sin(i*Math.PI/11),z+.385*d];
  for(let i=0;i<11;i++){
    const a=arch(i,1),b=arch(i+1,1),m=(a[1]-b[1])/(b[0]-a[0]),l=Math.hypot(m,1);
    quad([a,b,arch(i+1,-1),arch(i,-1)],[m/l,1/l,0],i%2?'#a665bd':'#9054ae','white');
  }
  for(const d of [-1,1])for(let i=0;i<5;i++){
    const side=[arch(i,d),arch(11-i,d),arch(10-i,d),arch(i+1,d)];
    quad(d>0?side:side.reverse(),[0,0,d],'#78408e','white');
  }
  playTower(e);
  fence(e,1130.08,172.19,1161.6,172.19);
  fence(e,1161.6,172.19,1161.6,183.77);
  fence(e,1161.6,193.03,1161.6,234.53);
  fence(e,1161.6,234.53,1144.28,234.53);
}

// A short yellow chute beside the climbing bank. The shallow bottom
// section levels out before the edge of the red running strip.
function playTower({block,quad}){
  const z=203.43,green='#73b443',gold='#ffcc22';
  for(const x of [1138.74,1140.14])for(const d of [-.63,.63])
    block(x,0,z+d,.088,3.2,.088,'#844935');
  block(1139.44,1.31,z,1.57,.13,1.37,'#d1793f');
  block(1139.44,3.12,z,1.74,.19,1.56,green);
  for(const d of [-.63,.63])block(1139.44,1.44,z+d,1.34,.72,.088,green);
  for(let j=0;j<7;j++)block(1139.44,.18*(j+1),201.04+.27*j,1.16,.18,.29,'#d4935c');
  const profile=[[1140.2,1.44],[1140.65,1.4],[1142.72,.37],[1143.25,.22],[1143.99,.19]];
  for(let i=1;i<profile.length;i++){
    const [x,h]=profile[i-1],[X,H]=profile[i],l=Math.hypot(X-x,h-H);
    quad([[x,h,z+.46],[X,H,z+.46],[X,H,z-.46],[x,h,z-.46]],[(h-H)/l,(X-x)/l,0],gold);
    for(const d of [-1,1]){
      const a=z+.46*d,side=[[x,h-.09,a],[X,H-.09,a],[X,H+.15,a],[x,h+.15,a]];
      if(d<0)side.reverse();
      quad(side,[0,0,d],gold);
      quad(side.slice().reverse(),[0,0,-d],'#edaa16');
    }
  }
  block(1143.45,0,z,.15,.2,.85,'#c6782d');
}
