// 祈福精英幼儿园. Nominal floor areas are controlled by the 3,100 m²
// school profile. The 2.4 m shift from aerial roof to ground is estimated.
// The light middle roof is modelled as a canopy. The north blue patch is
// the pool photographed beside the D terraces, not a fourth block.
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
function local({box,cyl,sign,buf,lin,ground,walls},base){
  const block=(x,y,z,w,h,d,col,mat='plain',a=0)=>box(mat,x,y+base,z,w,h,d,col,a);
  const post=(x,y,z,r,h,c,n=10,top=r)=>cyl('metal',x,base+y,z,r,h,c,n,top);
  const quad=(p,n,col,mat='plain',tex=uv,key)=>
    buf(mat,p[0][0],p[0][2]).quad(...p.map(([x,y,z])=>[x,base+y,z]),n,tex,lin(col),key);
  const atGround=(x,z)=>ground(x,z)-base;
  return {box,block,post,quad,atGround,sign,walls,base};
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
      const y=roof+h+.07;
      quad([at(l,y,-.083),at(0,y,-.083),at(0,height,-.083),at(l,height,-.083)],
        normal,steel,'rail',[[0,0],[l*.77,0],[l*.77,1],[0,1]]);
      band(l/2,height-.045,-.084,l,.045,.05,steel,'metal');
    }
    const tall=gate&&(i===1||i===0);
    const count=tall?(i===1?4:3):Math.max(1,Math.floor(l/3.48));
    const unit=(l-1.27)/count;
    for(let f=0;f<floors;f++)for(let n=0;n<count;n++){
      const mid=.635+(n+.5)*unit,y=pitch*f;
      const code=wallSeed(id.charCodeAt(1)+2200,i,15*f+n);
      const w=tall?unit*.666:Math.min(3.04,unit*.71);
      const door=f===0&&((id==='K1'&&i===3&&n===1)||(id==='K2'&&!i&&n===count-2)||
        (gate&&!i&&n===0));
      const Y=y+(door?.075:tall?.57:.91),top=y+(tall?3.29:2.96);
      const A=mid-w/2,B=mid+w/2;
      if(!tall&&((i===0&&id==='K2')||(id==='K1'&&i>1&&i<8)||i===2))
        panel(mid-unit*.498,mid+unit*.498,y+.298,top+.21,.024,
          accent[(f*3+n+2*i)%accent.length],'plain');
      panel(A,B,Y,top,.044,frame);
      panel(A+.074,B-.074,Y+.068,top-.076,.064,code%2?'#4b7073':'#547377','dquPane',code);
      const panes=tall||door?2:3;
      for(let k=1;k<panes;k++){
        const t=A+w*k/panes;
        panel(t-.033,t+.033,Y,top,.086,trim);
      }
      for(const height of tall?[Y+.78,Y+1.72,top-.4]:[top-.55])
        panel(A,B,height-.03,height+.03,.093,frame);
      if(!door)band(mid,Y-.063,.08,w+.11,.075,.194,trim);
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
  // Dark blue relief lettering and a small abstract roundel where the
  // details of the crest are indistinct in the available photographs.
  g.save();g.scale(w/800,h/128);
  const f='"Noto Serif CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei",serif';
  const ink='#213556';
  g.textAlign='center';g.textBaseline='middle';
  for(const [offset,c] of [[2,'#abb2ba'],[0,ink]]){
    g.fillStyle=c;g.font='700 76px '+f;
    [...'祈福精英幼儿园'].forEach((ch,i)=>g.fillText(ch,185+94*i+offset,45+offset));
    g.font='700 36px Georgia,serif';g.fillText('CLIFFORD ELITE KINDERGARTEN',461+offset,106+offset,665);
  }
  g.beginPath();g.arc(71,61,51,0,Math.PI*2);
  g.fillStyle='#f0e8cc';g.fill();g.strokeStyle=ink;g.lineWidth=8;g.stroke();
  for(const x of [55,86]){
    g.beginPath();g.arc(x,53,11,0,Math.PI*2);g.fillStyle=ink;g.fill();
    g.beginPath();g.moveTo(x-15,85);g.quadraticCurveTo(x,53,x+15,85);g.fill();
  }
  g.strokeStyle='#d4af50';g.lineWidth=11;
  g.beginPath();g.moveTo(17,105);g.quadraticCurveTo(70,91,125,105);g.stroke();
  g.restore();
}

function entrance(e){
  const {block,sign,walls,base,atGround}=e;
  // View west from 福宁路. The solid corner of the south building is
  // to the viewer's left and the pool is to the right.
  const z=188.4;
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
    block(1158.73,3.992,t,4.76,.48,.47,render);
    if(j<6)block(1158.72,4.389,t+.765,4.35,.05,1.12,'#a2b8b7','solarium');
  }
  for(const x of [1156.23,1161.15])block(x,4.49,z,.808,.046,10.67,'#b4b5b0');
  sign('',1161.585,base+5.106,z,right,8.84,1.414,{draw:lettering,glow:.16,day:.035});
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

// Use an opaque mosaic surface for the shallow play pool. No extra
// transparent water pass, avoiding any dependence on the main lake.
function swimmingCourt(e){
  const {block,post,atGround}=e;
  const floor=Math.min(atGround(1152,173),atGround(1161,173),atGround(1161,183))-.23;
  block(1156.9,floor,177.81,9.15,-floor,10.63,'#d6d4c9');
  block(1156.68,0,177.82,6.68,.035,8.83,'#53b4d2','pave');
  for(let j=1;j<6;j++)block(1153.34+1.113*j,.034,177.82,.036,.004,8.81,'#439fc8');
  for(let j=1;j<8;j++)block(1156.68,.034,173.405+1.104*j,6.68,.005,.036,'#419ab9');
  for(const k of [-1,1]){
    block(1156.68+k*3.448,0,177.82,.21,.158,9.24,'#f7ca58');
    block(1156.68,0,177.82+k*4.514,6.69,.158,.203,'#f3c87d');
  }
  // Timber trellis beside the west pool edge.
  for(const x of [1149.58,1152.82]){
    for(const z of [173.5,176.58,179.66])block(x,-.11,z,.167,2.78,.167,'#995c36');
    block(x,2.67,176.58,.179,.19,6.86,'#87512e');
  }
  for(let i=0;i<16;i++)block(1151.21,2.844,173.31+i*.437,3.78,.114,.13,'#b57340');
  block(1156.77,0,172.98,6.63,.431,.684,'#296692','pave');
  // Small painted penguins on the tiled sill.
  for(const [x,h] of [[1154.7,.89],[1156.11,.51],[1157.38,1.12],[1158.93,.73]]){
    const y=.433;
    post(x,y,172.98,h*.239,h*.45,'#1e2831',10,h*.193);
    post(x,y+h*.45,172.98,h*.193,h*.321,'#1e2831',10,h*.138);
    post(x,y+h*.75,172.98,h*.157,h*.187,'#24313b',10,h*.106);
    post(x,y+h*.031,172.98+h*.127,h*.146,h*.671,'#f3f2dc',10,h*.094);
    block(x,y+h*.751,172.98+h*.14,h*.121,h*.071,h*.17,'#ee992e');
    for(const k of [-1,1])
      block(x+k*.116*h,y,172.98+h*.151,h*.134,h*.06,h*.206,'#ffab39');
  }
}

export function nurserySchool(env,base){
  const e=local(env,base);
  const plans=nurseryPlan.map(s=>school(e,s));
  entrance(e);
  swimmingCourt(e);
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
  for(const [x,X,col] of [[1120.35,1129.3,'#638942'],[1129.3,1138.3,'#e1bc8f']]){
    quad([[x,.18,203.98],[X,.18,203.98],[X,2.57,200.88],[x,2.57,200.88]],[0,.792,.611],col);
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const u=x+.66+1.07*i,y=.56+j*.512,v=203.52-j*.664;
      const c=x<1125?['#368bc8','#e49869','#368bc8','#e0cd28'][i%4]:['#fece34','#4a9cce','#d67956','#87a52c'][(j+i*3)%4];
      if(x>1125){
        block(u,y-.033,v,.149,.121,.17,c);
      }else{
        // Coloured tyres set at the same tilt as the grass ramp.
        for(let k=0;k<10;k++){
          const a=k*Math.PI/5,b=(k+1)*Math.PI/5;
          const edge=(angle,r)=>[u+r*Math.cos(angle),y+.079+r*.61*Math.sin(angle),v-r*.792*Math.sin(angle)];
          quad([edge(a,.215),edge(a,.357),edge(b,.357),edge(b,.215)],[0,.792,.61],c);
        }
      }
    }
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
