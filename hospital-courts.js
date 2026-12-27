// North forecourts at 祈福医院. Positions in game metres, see docs/hospital.md.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping,Vector2,ShapeUtils} from './lib/three.module.min.js';

const hash=p=>p?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function hospitalSite(d){
  return d.buildings?.[919]?.[6]?.podium===6&&d.buildings?.[921]?.[6]?.height===20&&
    hash(d.roads?.[613]?.[5])===-1019288446&&hash(d.roads?.[604]?.[5])===327751802;
}
export const hospitalAxis=-242.35;
const cx=-241.6,cz=-758.6,pi=Math.PI;
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const arc=(x,z,r,s,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n;
  return [x+r*Math.cos(t),z+s*Math.sin(t)];
});
// Four round lobes separated by paired square shoulders.
function clover(){
  const p=[];
  for(let i=0;i<4;i++){
    const a=pi*i/2,co=Math.cos(a),si=Math.sin(a);
    for(const [x,z] of [[2.56,-2.56],[2.56,-1.88],...arc(2.27,0,1.83,1.88,-pi/2,pi/2,18),
      [2.56,1.88]])p.push([cx+x*co-z*si,cz+x*si+z*co]);
  }
  return p;
}
const lobes=clover();
// Keep the curved water features between the two mapped drives. The axial
// opening continues to the glass entrance on the older wing.
const west=[
  [[-411,-765.55],[-384.72,-765.55],[-384.72,-759.2],[-389,-759.42],[-394,-760.12],[-400,-761.4],[-406.5,-763.2]],
  [[-369.1,-759.2],[-369.1,-765.55],[-345,-765.55],[-350.8,-763.1],[-357,-761.3],[-363,-759.94]]
];
const decks=[rect(-249,-767.42,-234.6,-742.62),rect(-262,-735.92,-223,-724.65),
  rect(-382.7,-766.78,-371.2,-758.6)];
const beds=[rect(-272,-765.95,-249,-747.3),rect(-234.6,-765.95,-208.5,-747.3),
  rect(-259.7,-735.24,-249.8,-728.9),rect(-234.9,-735.24,-225,-728.9)];
const trees=[];
for(const s of [-1,1]){
  for(let i=0;i<3;i++)trees.push({x:hospitalAxis+s*(9.6+3.2*i),z:-732.35,k:1,s:.72+.08*(i%2),lift:1.13});
  for(let i=0;i<12;i++)trees.push({x:hospitalAxis+s*(8.1+.8*i),z:-734.81,k:2,s:.6+.08*Math.cos(i),lift:1.05});
}
export const hospitalMap={pools:[lobes,...west],decks,beds,trees,courts:[]};
// Perpendicular parking visible across the north drive from the pools.
// Keep the middle walk and the return to the side lane open.
const courtRows=[[-400.3,6,1],[-369.9,6,4]],stall=2.84;
const edgeOfBay=x=>x< -380?-772.62:-772.76;
const onNorthBay=(x,z)=>z>=-779.31&&z<=edgeOfBay(x)&&
  courtRows.some(([start,n])=>x>=start&&x<=start+n*stall);
function northBays({buf,ground}){
  const cars=[],pave=buf('pave',-377,-776),lines=buf('white',-377,-776);
  function slab(b,a,c,l,r,h,col){
    const q=[[a,l],[a,r],[c,r],[c,l]].map(([x,z])=>[x,ground(x,z)+h,z]);
    b.quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),col);
  }
  for(const [x,n,gap] of courtRows){
    for(let j=0;j<n;j++){
      const a=x+j*stall,c=a+stall,step=(edgeOfBay(x)+779.31)/4;
      for(let k=0;k<4;k++){
        const z=-779.31+k*step;
        slab(pave,a,c,z,z+step,.102,j%3?[.42,.416,.38]:[.45,.44,.414]);
        slab(lines,a+.032,a+.115,z,z+step,.117,[.78,.74,.62]);
      }
      slab(lines,a,c,-779.24,-779.14,.117,[.78,.74,.62]);
      if(j!==gap)cars.push({x:a+stall/2,z:-776.2+.12*Math.cos(j*3),
        k:4,s:j%3===2?Math.PI:0,parkModel:[0,2,1,3,6,0][(gap+j)%6]});
    }
    const b=x+n*stall;
    slab(lines,b-.104,b-.024,-779.31,edgeOfBay(x),.117,[.78,.74,.62]);
  }
  return cars;
}
export function hospitalBlocked({x,z,k}){
  if(k<3&&onNorthBay(x,z))return true;
  if(k>=3||x< -414||x> -206||z< -767.54||z> -723.9)return false;
  if(x< -341)return z< -758.32;
  return (x> -263&&x< -222&&z> -736.52)||(x> -273&&x< -207&&z< -744);
}
export function courtLift(x,z){
  if(onNorthBay(x,z))return .102;
  if(z< -767.42||z> -724.65)return 0;
  if(z<= -742.62&&x>=-249&&x<=-234.6||
     z<= -758.6&&z>=-766.78&&x>=-382.7&&x<=-371.2)return .105;
  return 0;
}
const marble='#d7c5a9',granite='#928571',gold='#eac893',foam='#a7dfd8';
function material(W){
  if(!W.mats||W.mats.clinicWater)return;
  const {mats,night}=W;
  mats.clinicWater=new MeshStandardMaterial({color:'#369eaa',normalMap:W.waterMat?.normalMap,
    normalScale:new Vector2(.32,.32),roughness:.14,metalness:.1,emissive:'#13b4ab',emissiveIntensity:0});
  mats.clinicLight=new MeshStandardMaterial({color:'#fff0cc',roughness:.5,emissive:'#ffbd69',emissiveIntensity:.12});
  const [c,g]=W.cv(128,128),r=W.rng(919);
  // The same streak wraps over the lip and down the sheet. UV motion is
  // linear in fall time, so the water accelerates as it drops.
  for(let i=0;i<128;i++){
    const a=.22+.47*r(),phase=r()*pi*2;
    for(let j=0;j<128;j++){
      g.fillStyle='rgba(206,241,233,'+(a+.15*Math.sin(phase+pi*j/32)+.11*r())+')';
      g.fillRect(i,j,1,1);
    }
  }
  const t=W.tx(c);t.wrapS=t.wrapT=RepeatWrapping;
  mats.clinicFlow=new MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:DoubleSide,
    roughness:.19,normalMap:W.waterMat?.normalMap,normalScale:new Vector2(.33,.34),emissive:'#afede7',emissiveIntensity:.05});
  night.push([mats.clinicLight,2.2,.12],[mats.clinicWater,.54,0],[mats.clinicFlow,.72,.05]);
}
function surface(W,p,level){
  const b=W.buf('clinicWater',...p[0]),k=b.nv;
  for(const [x,z] of p)b.v(x,level,z,0,1,0,x/5,z/5,1,1,1);
  for(const tri of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))b.tri(...tri.map(i=>i+k));
}
function rim(W,p,level,fountain){
  surface(W,p,level);
  p.forEach(([x,z],i)=>{
    const [X,Z]=p[(i+1)%p.length],u=(x+X)/2,v=(z+Z)/2;
    const yaw=Math.atan2(z-Z,X-x),len=Math.hypot(X-x,Z-z);
    const bottom=Math.min(W.ground(x,z),W.ground(X,Z))-.24;
    W.box('plain',u,bottom,v,len+.092,level+.092-bottom,.316,granite,yaw);
    W.box('plain',u,level+.092,v,len+.13,.098,.438,marble,yaw);
    W.box('plain',u,level+.19,v,len+.12,.043,.39,'#b7a17e',yaw);
    if(!fountain&&len>4){
      // Separate the capstones and break the high retaining wall into
      // individual panels down the falling side of the northern drive.
      const nx=(Z-z)/len,nz=(x-X)/len;
      const n=Math.round(len/1.26);
      for(let j=1;j<n;j++){
        const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
        const y=W.ground(a,b)-.12;
        W.box('plain',a+nx*.157,y,b+nz*.157,.024,level+.092-y,.014,'#6f6455',yaw);
        W.box('plain',a,level+.09,b,.019,.146,.445,'#887966',yaw);
      }
      W.box('plain',u+nx*.164,level-.027,v+nz*.164,len,.087,.034,'#695f53',yaw);
    }
    W.walls.push([x,z,X,Z]);
    if(fountain&&i%21>=4&&i%21<=18)
      W.box('clinicLight',u,level+.026,v,len+.02,.045,.33,gold,yaw);
  });
}
function sheet(W,y,Y,r,R,phase){
  const b=W.buf('clinicFlow',cx,cz);
  const P=(a,t)=>[cx+(r+(R-r)*t)*Math.cos(a),y-(y-Y)*t*t,cz+(r+(R-r)*t)*Math.sin(a)];
  for(let i=0;i<64;i++){
    if(i%16===phase)continue;
    const a=i*pi/32,A=a+pi/32;
    for(let j=0;j<6;j++){
      const t=j/6,T=(j+1)/6,h=(y-Y)*(t+T),d=Math.hypot(R-r,h);
      b.quad(P(a,t),P(A,t),P(A,T),P(a,T),[h*Math.cos(a+pi/64)/d,(R-r)/d,h*Math.sin(a+pi/64)/d],
        [[i/8,t],[(i+1)/8,t],[(i+1)/8,T],[i/8,T]],[1,1,1]);
    }
  }
}
function cascade(W){
  const y=W.ground(cx,cz)+.49;
  rim(W,lobes,y,true);
  const lathe=(h,r,H,R,c)=>W.cyl('plain',cx,y+h,cz,r,H-h,c,48,R);
  for(const row of [[-.1,.41,.12,.48,granite],[.12,.48,.59,.28,marble],[.59,.28,.83,.52,granite],
    [.83,.52,1.13,1.26,marble],[1.13,1.26,1.24,1.30,granite],
    [1.23,.32,1.61,.17,marble],[1.61,.17,1.78,.33,granite],[1.78,.33,2.02,.69,marble],
    [2.02,.69,2.11,.71,granite],[2.11,.18,2.39,.10,marble]])lathe(...row);
  W.ball('plain',cx,y+2.41,cz,.153,marble,1.23);
  for(const [h,r,R,H,phase] of [[1.24,1.31,1.63,0,3],[2.11,.72,.94,1.25,11]]){
    W.cyl('clinicWater',cx,y+h,cz,r,.019,foam,48);
    sheet(W,y+h+.019,y+H,r,R,phase);
    for(let i=0;i<36;i++){
      const a=i*pi/18;
      W.box('clinicFlow',cx+R*Math.cos(a),y+H+.022,cz+R*Math.sin(a),.2,.029,R*.18,foam,-a);
    }
  }
}
export function makeHospitalCourts(W){
  material(W);
  for(const [i,[[x,z],,[X,Z]]] of decks.entries()){
    W.patch(x,z,X,Z,22,(g,w,h)=>{
      g.fillStyle='#d5c9b9';g.fillRect(0,0,w,h);
      const r=W.rng(613);
      for(let a=0;a<w;a+=.87)for(let b=0;b<h;b+=.58){
        g.fillStyle='rgba(103,93,82,'+(.085+.14*r())+')';g.fillRect(a,b,.83,.54);
      }
      for(const a of [1.32,w-1.62]){
        g.fillStyle='#d8ab54';g.fillRect(a,0,.31,h);
        g.fillStyle='#b79044';
        for(let b=0;b<h;b+=.42)for(let i=0;i<4;i++)g.fillRect(a+.031+i*.073,b,.032,.351);
      }
    },i===1?.071:.105,.86);
  }
  for(const [[x,z],,[X,Z]] of beds.slice(0,2)){
    W.patch(x,z,X,Z,10,(g,w,h)=>{
      g.fillStyle='#c4b5a3';g.beginPath();g.roundRect(0,0,w,h,2.96);g.fill();
      g.fillStyle='#69884c';g.beginPath();g.roundRect(.38,.38,w-.76,h-.76,2.64);g.fill();
    },.079,.93,false);
  }
  cascade(W);
  for(const p of west){
    const y=Math.max(...p.map(q=>W.ground(...q)))+.127;
    rim(W,p,y,false);
  }
  return trees.concat(northBays(W));
}
