// 绿怡花园, from 鸿福路 to the southern junction. See docs/garden-lane.md.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping} from './lib/three.module.min.js';
import {gardenGate} from './garden-gate.js';
import {gardenPlants} from './garden-plants.js';
import {gardenVilla} from './garden-villa.js';

export const COURT={x:215.4,z:-527.8,dx:0,dz:-1,width:9.4,depth:6.85};
export const gardenView={x:221.75,z:COURT.z-2.29,yaw:-1.294,p:.288,d:13.14};
export const gardenSpaces=[-530.8,-527.8,-524.8,-521.8].map((z,i)=>({
  x:226.1,z,k:4,parkModel:[2,1,3,0][i],s:i===1?Math.PI/2:-Math.PI/2,
  c:[[.74,.75,.73],[.84,.84,.81],[.98,.51,.045],[.07,.08,.09]][i]}));
// The source has 49 generic terrace lots here. Keep the raw records for
// review but replace this group as a whole, including its old gate positions.
export function replacedGardenBuilding(b){
  if(b[0]!==0||b[3])return false;
  const p=b[4];
  return p[0]>=1420&&p[0]<=2160&&p[1]>=-3920&&p[1]<=-1280;
}
export const replacedGardenYard=(a,z)=>a>=1420&&a<=2160&&z>=-3920&&z<=-1280;
export const villas=[],gardenTrees=[];
const streets=[-575.15,-515.36,-455.46,-395.64,-350.45,-305.3,-260.18,-215.05,
  -169.8,-124.58,-96.58,-68.7,-40.52,-12.38,15.63,43.6,71.77];
function row(j,z,front,street,wide=false){
  // Six detached roofs down to 九街, then seven rows of four broader roofs.
  const shift=(z+575)*.0036;
  const xs=wide?[150.25,169.3,188.35,207.4]:[148.25,160.48,172.71,184.94,197.17,209.4];
  for(let i=0;i<xs.length;i++){
    const feature=j===1&&i===5;
    // Leave room for the east-facing courtyard, rotating just this corner.
    const X=j===1?[147.3,157.95,168.6,179.25,189.9,202.05][i]:xs[i]+shift;
    const Z=feature?COURT.z:z;
    const width=wide?16.6:9.6,depth=13;
    const w=(feature?depth:width)/2,d=(feature?width:depth)/2;
    const p=[[X-w,Z-d],[X-w,Z+d],[X+w,Z+d],[X+w,Z-d]];
    const edge=street-front*4.15;
    villas.push({x:X,z:Z,width,depth,seed:9100+j*6+i,feature,front,p,edge,row:j});
    if(!feature){
      const offset=width/2-1.2;
      gardenTrees.push({x:X+offset*(i%2?-1:1),z:edge-front*1.35,k:0,s:.8+.065*((i+j)%5)});
    }
  }
}
for(let i=0;i<9;i++){
  const a=streets[i],b=streets[i+1],mid=(a+b)/2,d=i<3?11.25:8.82;
  row(i*2,mid-d,-1,a);
  row(i*2+1,mid+d,1,b);
}
for(let i=9;i<16;i++){
  const a=streets[i],b=streets[i+1];
  row(18+i-9,(a+b)/2-1,1,b,true);
}
export const gardenTurf=(x,z)=>x>141&&x<221&&z> -573&&z<69&&
  (x>=194&&z> -534&&z< -522||villas.some(v=>Math.abs(x-v.x)<v.width/2+.3&&Math.abs(z-v.z)<7));
// Leave the service lanes clear of obsolete parking pads and their cars.
export const gardenBayBlocked=(x,z)=>
  x>140&&x<220&&z> -580&&z<76||x>222&&x<229&&z> -535&&z< -519;
export function gardenBlocked({x,z,k}){
  if(k===4)return gardenBayBlocked(x,z);
  if(k>2||x<140||x>230||z< -578||z>74)return false;
  return x>194&&x<217&&z> -534.5&&z< -521||x>223&&z> -534&&z< -519||
    villas.some(v=>Math.abs(x-v.x)<v.width/2+1.24&&Math.abs(z-v.z)<Math.max(7.3,Math.abs(v.edge-v.z)+.7));
}

function tiles({cv,tx,mats,rng}){
  const [c,g]=cv(512,512),r=rng(28914);
  g.fillStyle='#877163';g.fillRect(0,0,512,512);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64;
    g.fillStyle='hsl('+(22+8*r())+' 32% '+(71+r()*9)+'%)';
    g.fillRect(x+1,y+1,62.8,62.8);
    g.fillStyle='#fff4';g.fillRect(x+1,y+1,62,1);
    for(let k=0;k<60;k++){
      g.fillStyle=k%2?'#58251409':'#fff4e511';g.beginPath();
      g.ellipse(x+r()*64,y+r()*64,.7+r()*5,.6+r()*3,.2,0,Math.PI*2);g.fill();
    }
  }
  const map=tx(c);map.wrapS=map.wrapT=RepeatWrapping;
  mats.gardenTile=new MeshStandardMaterial({map,roughness:.69,vertexColors:true,side:DoubleSide});
}
function signs({mats,night,cv,tx,box,buf,ground}){
  const [c,g]=cv(1024,512);
  g.fillStyle='#16598b';g.fillRect(0,0,1024,224);
  g.strokeStyle='#f3f4ed';g.lineWidth=7;g.strokeRect(6,6,1012,212);
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';
  g.font='bold 112px "Noto Sans CJK SC",sans-serif';g.fillText('绿怡花园十八街',512,79);
  g.font='600 40px sans-serif';g.fillText('LÜYI GARDEN   18TH STREET',512,177);
  g.fillStyle='#bd1933';g.beginPath();g.arc(138,371,134,0,7);g.fill();
  g.fillStyle='#fff';g.fillRect(20,342,236,58);
  g.fillStyle='#174576';g.fillRect(288,240,736,272);
  g.strokeRect(297,249,718,254);
  g.fillStyle='#fff';g.font='bold 73px "Noto Sans CJK SC",sans-serif';g.fillText('绿怡花园十八街',655,304);
  g.font='bold 168px sans-serif';g.fillText('2',648,422);
  const map=tx(c);
  mats.gardenSign=new MeshStandardMaterial({map,alphaTest:.4,roughness:.53,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:.06});
  night.push([mats.gardenSign,.37,.06]);
  function plate(x,z,height,w,h,l,t,r,b,n){
    const q=buf('gardenSign',x,z),a=z+n*w/2,u=z-n*w/2;
    q.quad([x,height,a],[x,height,u],[x,height+h,u],[x,height+h,a],[n,0,0],
      [[l/1024,1-b/512],[r/1024,1-b/512],[r/1024,1-t/512],[l/1024,1-t/512]],[1,1,1]);
  }
  const x=217.27,z=-531.24,h=ground(x,z);
  box('metal',x,h-.1,z,.058,2.72,.058,'#b7c4c6');
  for(const n of [-1,1])plate(x+n*.036,z,h+1.59,1.61,.352,1,1,1023,223,n);
  plate(x-.045,z,h+2.04,.67,.67,1,234,276,510,-1);
  plate(x+.045,z,h+2.04,.67,.67,1,234,276,510,1);
  plate(COURT.x+.251,COURT.z-1.935,ground(COURT.x,COURT.z)+1.13,.385,.142,289,241,1023,511,1);
}

export function gardenLane(env){
  const {ground,buf,box,rng,lin,walls,tops}=env;
  const {x,z,width,depth}=COURT;
  tiles(env);
  function wall(a,b,c,d,h,w=.16,colour='#e2dfd2'){
    const len=Math.hypot(c-a,d-b),count=Math.ceil(len/2);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,X=a+t*(c-a),Z=b+t*(d-b),Y=ground(X,Z);
      const ry=Math.atan2(b-d,c-a);
      box('plain',X,Y-.23,Z,len/count+.003,h+.23,w,colour,ry);
      box('plain',X,Y+h,Z,len/count+.007,.072,w+.085,'#d5cfc1',ry);
    }
    walls.push([a,b,c,d]);
  }
  for(const v of villas){
    const {p,x:X,z:Z,front}=v,heights=p.map(q=>ground(...q));
    const base=Math.max(...heights)+.19,lo=Math.min(...heights)-.35;
    gardenVilla({...env,...v,lo,base});
    tops.push({p,st:0,lo:base,top:base+11.73,floors:3,name:v.feature?'绿怡花园18街2号':'',gardenVilla:v});
    for(let i=0;i<p.length;i++)walls.push([...p[i],...p[(i+1)%p.length]]);
    if(v.feature)continue;
    const edge=v.edge,end=v.width/2-.08;
    for(const side of [-1,1]){
      wall(X+side*1.46,edge,X+side*end,edge,1);
      const u=X+side*1.58;
      box('plain',u,ground(u,edge)-.15,edge,.35,1.71,.35,'#e3dfd0');
      const hx=X+side*(end+1.78)/2;
      box('hedge',hx,ground(hx,edge)-.07,edge-front*.58,end-1.78,1.34,.8,[.5,.61,.43]);
    }
    const q=buf('pave',X,Z),pts=[[X-1.4,Z+front*4],[X+1.4,Z+front*4],[X+1.4,edge+front*.62],[X-1.4,edge+front*.62]];
    q.quad(...pts.map(([a,b])=>[a,ground(a,b)+.069,b]),[0,1,0],[[0,0],[2,0],[2,4],[0,4]],[.82,.73,.65]);
  }
  // Grid follows the local grade. Use continuous grout at atlas boundaries.
  const q=buf('gardenTile',x,z);
  for(let i=-10;i<2;i++)for(let j=-5;j<5;j++){
    const pts=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([s,t])=>[x+s,z+t*width/10]);
    q.quad(...pts.map(([a,b])=>[a,ground(a,b)+.061,b]),[0,1,0],
      pts.map(([a,b])=>[(a-x)/3.2,(b-z)/3.2]),
      [1,.99,.96]);
  }
  for(const side of [-1,1]){
    wall(x,z+side*2.17,x,z+side*4.7,1.31);
    wall(x-depth,z+side*4.7,x,z+side*4.7,1.32);
    wall(x-depth,z+side*2.54,x-(side>0?1.4:.4),z+side*2.54,.155,.097,'#bdab8c');
  }
  gardenGate({...env,...COURT});
  gardenPlants({...env,...COURT});
  signs(env);
  // Boundary along 学院路. The tall black pickets stand on a rendered plinth.
  const X=229.51;
  for(let i=0;i<30;i++){
    const a=-575+4*i,b=a+4,H=ground(X,a);
    wall(X,a,X,b,.6,.27);
    box('plain',X,H-.21,a,.38,2.41,.38,'#e3e0d3');
    box('plain',X,H+2.2,a,.49,.112,.49,'#dbd6c9');
    const A=ground(X,a)+.62,B=ground(X,b)+.62;
    buf('rail',X,a).quad([X,A,a],[X,B,b],[X,B+1.47,b],[X,A+1.47,a],[-1,0,0],
      [[0,0],[3,0],[3,1],[0,1]],[.029,.031,.028]);
    for(const h of [.68,1.83,2.02])box('metal',X,(A+B)/2+h-.61,a+2,.06,.044,4,'#242721',0,Math.atan2(A-B,4));
  }
  for(const {x:X,z:Z} of gardenSpaces){
    const pts=[[X-2.66,Z-1.49],[X-2.66,Z+1.49],[X+2.66,Z+1.49],[X+2.66,Z-1.49]];
    buf('lane',X,Z).quad(...pts.map(([a,b])=>[a,ground(a,b)+.056,b]),[0,1,0],
      [[0,0],[0,1],[2,1],[2,0]],[.95,.91,.84]);
  }
}
