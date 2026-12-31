// Clifford School, south garden ② on 绿怡南路. See docs/dorm-gate.md.
// The cars, gate and fence share the same drop to the kerb in both tiers.
import {CircleGeometry,CylinderGeometry,SphereGeometry} from './lib/three.module.min.js';
import {gateReturn} from './dorm-plan.js';
import {clippedHedge} from './street-hedge.js';
import {dormFront,dormGateLift,dormWalkStart} from './college-road.js';

const ivory='#e3e0d4',cap='#c9c6b9',iron='#252624',up=[0,1,0];
const ink=[.017,.021,.028],white=[.93,.92,.9],silver=[.55,.58,.61];
const rows=[
  [264.7,1,[.022,.051,.135]],[282.95,0,[.389,.039,.043]],[294.3,0,white],[297.95,1,ink],
  [312.55,0,ink],[316.2,0,white],[339.35,4,white],[357.6,2,silver],[368.55,0,ink]
];

export function dormPlant(t){
  if(t.k>2||t.x<251.6||t.x>410||t.z<74.6||t.z>83.9)return false;
  if(t.k===2)return true;
  // Retain the roadside crowns behind the railings. Protect the gate
  // opening and a view of the east shop wall through the gap in the trees.
  if(t.x>394.28)return true;
  if(t.z<76.63&&Math.abs(t.x-325)>9)return false;
  if(Math.abs(t.x-325)<9)t.x=t.x<325?314.2:335.6;
  else if(t.x>389)t.x=388.7;
  t.z=t.z>80?73.2:70.6;
  return false;
}

function paving(W){
  const {buf,ground,lin}=W,light=lin('#d6d2c8'),paint=lin('#ddd8bb');
  function quad(m,x,X,z,Z,c,y=0,dx=0){
    const v=[[x,z],[x+dx,Z],[X+dx,Z],[X,z]];
    buf(m,x,z).quad(...v.map(([a,b])=>[a,ground(a,b)+y,b]),up,v.map(([a,b])=>[a*.21,b*.21]),c);
  }
  // The diagonal flags at the mart already cover the final 1.55 m.
  for(const [a,b,z] of [[251.6,394.9,76.64],[394.9,411.4,78.19]]){
    for(let x=a;x<b;x+=2)for(let v=z;v<84.18;v+=1.88)
      quad('lane',x,Math.min(b,x+2),v,Math.min(84.18,v+1.88),light,.143);
  }
  for(const [x,n] of [[262.875,15],[337.525,14]]){
    for(let i=0;i<=n;i++){
      const a=x+i*3.65-1.95;
      for(let j=0;j<3;j++){
        const X=a+1.3*j,z=77.24+1.53*j;
        quad('plain',X,X+.076,z,z+1.53,paint,.155,1.3);
      }
    }
  }
  const P=buf('pave',325,70);
  const walk=v=>P.quad(...v.map(([x,z])=>[x,ground(x,z)+dormGateLift(x,z),z]),
    up,v.map(([x,z])=>[x*.35,z*.35]),lin('#b6b3a8'));
  // Follow the rim of the curved bed, including the shoulders of the tie.
  for(let i=0;i<8;i++){
    const x=321.75+i*.8125,X=x+.8125;
    walk([[x,dormWalkStart(x)],[x,72.4],[X,72.4],[X,dormWalkStart(X)]]);
  }
  walk([[319.66,72.4],[319.66,76.64],[330.34,76.64],[330.34,72.4]]);
}

// Use the existing alpha-tested ironwork on the long boundary. The
// opening has extra stiles, lock plates and lower cross rails.
function fence(W,x,z,X,Z,sill=.57,leaf=false){
  const {solid,buf,ground,lin,box}=W;
  const n=Math.hypot(X-x,Z-z),ry=-Math.atan2(Z-z,X-x);
  const a=ground(x,z),b=ground(X,Z),u=(x+X)/2,v=(z+Z)/2;
  const bar=(h,w,d,c,m='plain')=>box(m,u,(a+b)/2+h,v,n+.024,w,d,c,ry,0,Math.atan2(b-a,n));
  if(sill>.26){
    bar(-.19,sill+.18,.263,ivory);
    bar(sill-.037,.071,.305,cap);
  }
  const q=buf('rail',u,v);
  q.quad([x,a+sill,z],[X,b+sill,Z],[X,b+2.18,Z],[x,a+2.18,z],
    [(z-Z)/n,0,(X-x)/n],[[0,0],[n*.89,0],[n*.89,1],[0,1]],lin(iron));
  if(leaf){
    for(const h of [.237,.826,1.946,2.154])bar(h,.039,.067,iron,'metal');
    // End stiles are buried inside the masonry. Both centre leaves
    // meet at one exposed upright, shared at the garden axis.
    box('metal',u,(a+b)/2+.22,v,.054,1.986,.079,iron,ry);
    if(X===325&&x<X)box('metal',X,b+.22,Z,.054,1.986,.079,iron,ry);
  }
  solid(u,v,n,.227,ry);
}

// The number sits below a round fitting on the street face. Only its
// outer half shows. Both pier sizes have a neck and a flared square cap.
const dome=new SphereGeometry(.089,6,4,0,Math.PI);
const flare=w=>new CylinderGeometry((w+.22)*Math.SQRT1_2,(w-.1)*Math.SQRT1_2,.103,4,1,true)
  .rotateY(Math.PI/4);
const smallCap=flare(.295),gateCap=flare(.397);
function pier(W,x,z,large=false){
  const h=W.ground(x,z),w=large?.397:.295;
  W.box('plain',x,h-.12,z,w,2.39,w,ivory);
  W.box('plain',x,h+2.27,z,w-.1,.077,w-.1,cap);
  W.put('plain',large?gateCap:smallCap,W.at(x,h+2.3985,z),cap);
  W.box('plain',x,h+2.45,z,w+.37,.065,w+.37,ivory);
  W.put('metal',dome,W.at(x,h+2.146,z+w/2),'#605747');
  W.solid(x,z,w,w);
}

function frontage(W){
  const {ground,box,solid}=W;
  fence(W,250.5,68,251.7,75.64);
  for(const [a,b] of [[251.7,316.65],[333.35,390.27]]){
    const count=Math.round((b-a)/4.46),w=(b-a)/count;
    for(let j=0;j<count;j++){
      const x=a+j*w,u=x+w/2,y=ground(u,76.53);
      pier(W,x,75.64);
      fence(W,x,75.64,x+w,75.64);
      box('plain',u,y-.045,76.81,w+.015,.31,.136,cap);
      clippedHedge(W,()=>u,75.83,76.803,w+.017,.754,[.73,.94,.49]);
      if(j%4!==2)clippedHedge(W,()=>u,75.57,76.651,w-.82,1.944+.171*Math.sin(j),[.49,.68,.39],.516);
    }
    solid((a+b)/2,76.21,b-a,1.26);
    pier(W,b,75.64);
  }
  fence(W,390.27,75.64,394.71,76.42,.195,true);
  pier(W,394.71,76.42);
  for(const s of [-1,1]){
    const [[X,Z],[u,v],[x,z]]=gateReturn.map(([d,h])=>[325+s*d,h]);
    pier(W,x,z,true);pier(W,X,Z,true);
    fence(W,325+s*8.35,75.64,x,z,.196,true);
    fence(W,x,z,u,v,.66);
    fence(W,u,v,X,Z,.66);
    fence(W,X,Z,325,Z,.21,true);
  }
  // In the 2017 street view the blue placard has a pale lower strip.
  // Seat each backing against the grille at z 72.4 and clear the rails.
  const face=W.buf('metal',325,72.4),Z=72.438;
  for(const [x,h,w,d,c] of [[321.98,1.66,.247,.284,ivory],[327.18,1.75,.375,.211,'#d6c989'],
    [327.93,1.53,.416,.471,'#3d5c85']]){
    const y=ground(x,72.4)+h;
    box('metal',x,y,72.417,w,d,.038,c);
    for(let i=1;i<4;i++){
      const band=i===1&&x>327.5,l=x-w*(band?.47:.35),r=2*x-l;
      const b=y+i*d*.193,t=b+(band?.071:.013);
      face.quad([l,b,Z],[r,b,Z],[r,t,Z],[l,t,Z],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],
        W.lin(band?ivory:i===1?iron:cap));
    }
  }
  // A single blue bevel from the pier to the pale face. No hidden backs.
  const X=319.55,Y=ground(X,76.53)+1.829,blue='#1b4065';
  W.put('metal',new CylinderGeometry(.135,.162,.016,24,1,true),W.at(X,Y,76.736,0,Math.PI/2),blue);
  W.put('metal',new CircleGeometry(.135,24),W.at(X,Y,76.744),'#dae3e5');
  W.sign('2',X,Y,76.746,0,.178,.236,{fg:[blue],fill:.99,weight:900,glow:.036,pixelsPerMetre:210});
}

export function dormGate(W){
  if(!W.D?.academy||!dormFront(W.roads))return [];
  paving(W);frontage(W);
  return rows.map(([x,parkModel,c],i)=>({x,z:79.74,k:4,s:Math.PI+.705+.052*Math.sin(i*4.56),parkModel,c}));
}
