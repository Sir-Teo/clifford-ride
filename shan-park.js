import {northBoundary} from './shan-boundary.js';
import {makeSideGate} from './shan-side-gate.js';
import {sideClear,sideLift} from './shan-side-plan.js';
import {stepClear,stepLift} from './shan-steps-plan.js';
// Spring Garden. The half-disc, three stretches of water and radial walks
// follow the overhead plan and Fang's 2011/2020 views. The terrace heights,
// individual column bays and gate fittings are estimates, in world metres.
import * as T from './lib/three.module.min.js';
import {curveClear,curveLift,makeCurve} from './shan-curve.js';
import {makeGates,gateClear,gateLift} from './shan-gates.js';
import {shanWaterLevel} from './shan-site.js';

const X=-1134,Z=168.15,R=14.75,rad=Math.PI/180;
const arc=(r,a)=>[X-r*Math.cos(a*rad),Z+r*Math.sin(a*rad)];
const buff='#b99d77',cap='#e4d4b7',cream='#f6f2e4',pine='#36584c',ink='#2d3235';
const west=Array.from({length:73},(_,i)=>arc(R,2.5*i-90));
// A raised, leaf-shaped weir runs from the western rim to the straight
// edge. Two gently curved crests make a shallow third pool between them.
const rib=side=>Array.from({length:25},(_,i)=>{
  const t=i/24;
  return [X+R*(t-1),Z+6.6*(3-2*t)*t*t+side*1.62*Math.sin(Math.PI*t)];
});
const lower=rib(-1),upper=rib(1);
const pools=[
  [...west.slice(0,36),...lower],
  [...upper,...lower.slice(1,-1).reverse()],
  [...west.slice(36),...upper.slice(1).reverse()]
];
export const shanPools=()=>pools;

export function shanBanks(){
  return [-75,-59,-38,-20,20,38,59,75].map((a,i)=>{
    const [x,z]=arc(28.7,a);
    return {x,z,k:1,s:1.13+.12*(i%3)};
  }).concat([-15.7,-8.2,-.6,7,14.6].map((v,i)=>({
    x:X+4.4,z:Z+v,k:0,s:i%2?.67:.74,lift:.53
  })),[{x:-1131.6,z:195.6,k:1,s:1.3},{x:-1131.7,z:139.7,k:1,s:1.2}]);
}

export function shanParkBlocked({x,z,k,s=1}){
  if(sideClear({x,z,k,s})||stepClear({x,z,k,s})||gateClear({x,z,k,s})||curveClear({x,z,k,s}))return true;
  const d=k===4?2.7:k===0||k===1?Math.min(4.5,3*s):.6;
  return (x<X+7.5+d&&Math.hypot(Math.min(0,x-X),z-Z)<31+d)||
    (x>-1138-d&&x<-1124+d&&z>190-d&&z<204+d)||
    (Math.abs(x+1125)<.27+d&&z>147-d&&z<189+d);
}

function kit(env){
  const {buf,lin,box,walls}=env;
  function put(mat,g,x,y,z,c){
    const b=buf(mat,x,z),k=b.nv,col=lin(c);
    const {position:p,normal:n,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      b.v(x+p.getX(i),y+p.getY(i),z+p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),
        uv.getX(i),uv.getY(i),...col);
      if(!g.index)b.tri(k+i);
    }
    if(g.index)for(const i of g.index.array)b.tri(k+i);
  }
  function rail([x,z],[a,b],y,w,h,c,mat='plain'){
    box(mat,(x+a)/2,y,(z+b)/2,Math.hypot(x-a,z-b)+.018,h,w,c,Math.atan2(z-b,a-x));
  }
  const wall=(a,b)=>walls.push([...a,...b]);
  function surface(mat,p,col){
    const [a,b,,d]=p;
    const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      .cross(new T.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();
    if(n.y<0)n.negate();
    buf(mat,a[0],a[2]).quad(...p,n.toArray(),p.map(([x,,z])=>[x*.47,z*.47]),lin(col));
  }
  return {...env,put,rail,wall,surface};
}

function basin({mats,waterMat,buf,lin,rail,wall},y){
  mats.shanWater=new T.MeshStandardMaterial({normalMap:waterMat?.normalMap??null,
    normalScale:new T.Vector2(.11,.11),vertexColors:true,roughness:.12,metalness:.09});
  for(const [i,p] of pools.entries()){
    const b=buf('shanWater',X,Z),k=b.nv,col=lin(['#6eb5ce','#80b8b9','#649fba'][i]);
    for(const [x,z] of p)b.v(x,y+i*.15,z,0,1,0,x*.095,z*.095,...col);
    for(const [a,c,d] of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
      b.tri(k+a,k+c,k+d);
  }
  function curb(p,q,h,w){
    rail(p,q,y-.42,w-.046,h+.42,buff);
    rail(p,q,y+h,w,.065,cap);
  }
  for(let i=0;i<west.length;i++){
    const a=west[i],b=west[(i+1)%west.length];
    // The lower northern pool has its own low coping up to the weir.
    curb(a,b,i<36?.195:.435,.47);
    wall(a,b);
  }
  for(const r of [upper,lower])for(let i=1;i<r.length;i++)
    curb(r[i-1],r[i],r===lower?.184:.336,.235);
}

// Small slots cast into the drain strip immediately behind the coping.
function drains({surface},deck){
  const slot=(p,q)=>{
    const at=([x,z],r)=>[x,deck(x,z,r)+.012,z];
    surface('white',[at(p(.28),15.03),at(q(.28),15.03),
      at(q(.42),15.17),at(p(.42),15.17)],'#685946');
  };
  for(let i=0;i<288;i++){
    const a=(i+.5)*.625-90;
    slot(t=>arc(R+t,a-.065),t=>arc(R+t,a+.065));
  }
  for(let i=0;i<184;i++){
    const z=Z+R*((i+.5)/92-1);
    slot(t=>[X+t,z-.017],t=>[X+t,z+.017]);
  }
}

// Granite bands separate the radial fans of red-brown block paving.
// Taper to the underlying hillside at the perimeter, keeping the water
// level and the inner promenade clear of the sharp slope towards the west.
const deckHeight=(grade,y,r)=>Math.max(grade+.155,y-.11-Math.max(0,r-16)*.026);

export function shanParkLift(x,z,ground){
  const t=sideLift(x,z,ground)||stepLift(x,z,ground);
  if(t)return t;
  if(x<X-30||x>X+6||Math.abs(z-Z)>30)return gateLift(x,z)||curveLift(x,z);
  const r=Math.hypot(Math.min(0,x-X),z-Z);
  if(r>30)return gateLift(x,z)||curveLift(x,z);
  if(x<X&&r<14.35)return 0;
  const grade=ground(x,z);
  return deckHeight(grade,shanWaterLevel(ground),r)-grade;
}

function paving({ground,surface,box,buf,lin,wall},y){
  const deck=(x,z,r)=>deckHeight(ground(x,z),y,r);
  function point(r,a){
    const [x,z]=arc(r,a);
    return [x,deck(x,z,r),z];
  }
  function skirt(p,q){
    const [x,b,z]=p,[u,h,v]=q,dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
    buf('plain',x,z).quad([x,ground(x,z)-.15,z],[u,ground(u,v)-.15,v],q,p,
      [-dz/L,0,dx/L],[[0,0],[L/2,0],[L/2,.25],[0,.25]],lin(buff));
  }
  const rings=[14.35,15.12,15.54,16.8,18.5,20,21.5,23.3,25,26,26.4,28.4,30];
  for(let k=1;k<rings.length;k++){
    const r=rings[k-1],s=rings[k];
    for(let j=-6;j<6;j++){
      const angles=[0,1.3,5,10,15].map(t=>t+15*j);
      for(let l=1;l<angles.length;l++){
        const a=angles[l-1],b=angles[l];
        const band=k===2||k===10||l===1;
        surface('pave',[point(r,a),point(r,b),point(s,b),point(s,a)],
          band?'#898580':k===1?'#ddcaa7':k>=11?'#d4c2ac':'#bf9079');
        if(s===30)skirt(point(s,a),point(s,b));
      }
    }
  }
  // Close the straight side and both ends of the semicircle. The uphill
  // sidewalk also carries a clipped hedge inside the road's bollard line.
  for(let j=-30;j<30;j++){
    const at=(i,t)=>{
      const x=X+i,z=Z+t;
      return [x,deck(x,z,Math.abs(t)),z];
    };
    for(let i=0;i<6;i++)surface('pave',[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],
      i===0?'#cfc4ad':j%5===0?'#948b84':'#bc937e');
    skirt(at(6,j+1),at(6,j));
    if(j===-30)skirt(at(6,-30),at(0,-30));
    if(j===29)skirt(at(0,30),at(6,30));
    if(j>=-22&&j<22){
      const z=Z+j+.5,x=X+6.67;
      box('hedge',x,ground(x,z)-.13,z,1.28,.82,1.016,j%5?'#ccdf89':'#b8d279');
    }
  }
  // Clipped yellow and green shrubs separate the paving from the road.
  // Step the beds up the bank, keeping a clear walk along the water.
  for(const [row,tint] of ['#dddf76','#84ac59','#a4bb66'].entries()){
    const x=X+2.1+row*1.3;
    for(let j=-19;j<19;j++){
      const z=Z+j+.5,top=ground(x+1.3,z)+.34;
      box('pave',x+.65,top-1.2,z,1.3,1.2,1.012,buff);
      box('plain',x+.65,top-.04,z,1.33,.07,1.013,cap);
      box('hedge',x+.67,top,z,1.23,.42+.042*Math.cos(j*1.2+row),1.02,tint);
    }
  }
  const boundary=[[2.1,-19],[2.1,19],[6,19],[6,-19],[2.1,-19]];
  for(let i=1;i<boundary.length;i++){
    const point=([x,z])=>[X+x,Z+z];
    wall(point(boundary[i-1]),point(boundary[i]));
  }
  return deck;
}

function colonnade({box,rail,put,wall},deck){
  const shaft=new T.CylinderGeometry(.174,.19,2.52,14);
  const column=new T.CylinderGeometry(.2,.22,3.4,12);
  const capital=new T.CylinderGeometry(.26,.23,.18,14);
  // Break the arc at the cross walks. The upper rails are level within
  // each stretch, with green slats between the two rows of posts.
  for(const side of [-1,1])for(const from of [7,48]){
    const angles=Array.from({length:6},(_,i)=>side*(from+6.7*i));
    const grade=(r,a)=>deck(...arc(r,a),r);
    const top=Math.max(...angles.map(a=>grade(21.9,a)))+3.41;
    for(const [i,a] of angles.entries()){
      for(const r of [21.9,24.8]){
        const p=arc(r,a),[x,z]=p,h=grade(r,a);
        const outer=r>23;
        const base=h+.73;
        box('pave',x,h-.37,z,.66,base-h+.37,.66,buff,a*rad);
        box('plain',x,base-.115,z,.77,.115,.77,cap,a*rad);
        const post=outer?column:shaft,height=top-base+(outer?.74:-.09);
        put('plain',post.clone().scale(1,height/(outer?3.4:2.52),1),
          x,base+height/2,z,outer?'#b89c77':cream);
        if(outer){
          put('plain',capital,x,top+.79,z,cap);
          put('plain',capital,x,top+.62,z,buff);
        }else box('white',x,top-.12,z,.59,.12,.59,cream,a*rad);
        wall([x-.26,z],[x+.26,z]);
        if(!i)continue;
        const prev=arc(r,angles[i-1]);
        rail(prev,p,top,.26,.27,pine);
        rail(prev,p,top-.045,.31,.058,'#c8b58f');
        if(!outer){
          rail(prev,p,(h+grade(r,angles[i-1]))/2+.42,.5,.105,'#b3a994');
          wall(prev,p);
        }
      }
    }
    for(let i=0;i<=25;i++){
      const a=side*(from+6.7*i/5);
      rail(arc(21.35,a),arc(25.36,a),top+.27,.14,.17,i%5?'#65775c':'#a69573');
    }
  }
}

// As viewed from the public street. The marker has a broad split stone
// face backed by a leaf, a separate spout stone and dark raised lettering.
function marker({box,put,wall,buf,lin,ground,cv,tx,mats,night},plants){
  const x=-1128.15,z=195.54,y=ground(x+1.14,z)+.3;
  function rock(points,u,v,depth,c){
    const shape=new T.Shape(points.map(([u,h])=>new T.Vector2(u,h)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.07,
      bevelSize:.067,bevelSegments:1}).rotateY(Math.PI/2);
    put('plain',g,x+v,y,z-u,c);
  }
  const stone='#ebdfba';
  rock([[-2.4,-1.52],[-2.6,-.06],[-2.3,.17],[2.3,.25],[2.53,.08],[2.1,-1.52]],0,-1.13,1.96,'#bba887');
  rock([[-1.71,.11],[-1.63,2.1],[-1.41,2.8],[-.11,2.88],[.09,2.82],
    [.05,1.93],[-.09,1.82],[-.15,.52],[.04,.09]],0,-.88,1.04,stone);
  rock([[.08,.08],[-.11,.52],[-.045,1.77],[.12,1.94],[.17,2.85],[1.35,3.04],
    [1.54,2.69],[1.41,2.5],[1.45,1.86],[1.3,1.21],[1.44,.21]],0,-.93,1.09,'#e2d6ae');
  rock([[-.65,.1],[-.47,1.15],[.15,1.21],[.47,.86],[.58,.15]],1.65,-.35,1.13,stone);
  rock([[-.93,.18],[-.89,1.09],[-.62,1.79],[0,2.16],[.55,1.72],[.8,.38]],
    -.99,-1.06,.095,'#497a4f');
  rock([[-.77,1.4],[-.94,2.1],[-.81,2.6],[-.16,3.79],[.21,3.07],[.25,2.28]],
    -1.37,-1.03,.14,'#34634a');
  const pipe=new T.CylinderGeometry(.125,.125,.35,16).rotateZ(-Math.PI/2);
  put('metal',pipe,x+.98,y+.8,z-1.69,'#786651');
  put('metal',new T.CircleGeometry(.094,16).rotateY(Math.PI/2),x+1.161,y+.8,z-1.69,ink);
  box('metal',x+.248,y+2.51,z+.11,2.85,.051,.071,pine,Math.PI/2);
  wall([x,z-2.54],[x,z+2.54]);
  const [c,g]=cv(768,384);
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold 216px "Noto Serif CJK SC","Songti SC",serif';
  g.fillStyle='#173d31';
  [...'山泉居'].forEach((v,i)=>g.fillText(v,144+i*240,125));
  g.font='bold 76px Georgia,serif';g.fillText('SPRING GARDEN',384,305);
  const map=tx(c);
  mats.shanName=new T.MeshStandardMaterial({map,alphaTest:.35,roughness:.54,
    emissiveMap:map,emissive:0xffffff});
  night.push([mats.shanName,.54]);
  const A=(u,v)=>[x+.305,y+v,z-u+.08];
  buf('shanName',x,z).quad(A(-1.48,1.47),A(1.48,1.47),A(1.48,2.95),A(-1.48,2.95),
    [1,0,0],[[0,0],[1,0],[1,1],[0,1]],lin('#ffffff'));
  for(let i=0;i<10;i++){
    const a=(i/9-.5)*2.62;
    plants.push({x:x+1.58*Math.cos(a),z:z+3.02*Math.sin(a),k:2,s:.71,c:[1.25,1.4,.73]});
  }
}

function bollards({ground,box,wall}){
  const posts=Array.from({length:10},(_,i)=>[-1125,147.4+4.58*i]);
  for(const [x,z] of posts){
    const y=ground(x,z);
    for(let j=0;j<5;j++){
      const w=.33-.023*j;
      box('metal',x,y+(j?j*.14:-.15),z,w,j?.141:.291,w,j%2?'#e8b632':ink);
    }
    wall([x-.13,z],[x+.13,z]);
  }
}

export function makeShanPark(env,sites){
  if(!sites.length)return [];
  const e=kit(env),plants=shanBanks();
  const y=shanWaterLevel(e.ground);
  basin(e,y);
  const deck=paving(e,y);
  drains(e,deck);
  colonnade(e,deck);
  marker(e,plants);
  makeGates(e,plants);
  plants.push(...makeCurve(e),...makeSideGate(e),...northBoundary(e));
  bollards(e);
  return plants;
}
