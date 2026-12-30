import {nurseryEnds} from './dqu-nursery-ends.js';
// The D区 courts at 福临路 and both pairs of end sections at 福宁路.
import {dquSiteIndex} from './dqu-site.js';
import {dquBuilding} from './dqu-elevation.js';
import {dquWalks} from './dqu-walks.js';
import {dquDoors} from './dqu-doors.js';
import {apartmentGlass} from './kangyi-walk.js';
import {bicycle,carCover} from './cuiyi-south-details.js';
import {funingWalls} from './dqu-funing.js';
import {threeStoreyD,courtLine,eastLine} from './dqu-courts.js';

let blocked=()=>false;
export let compactDquLift;
export const atDquCourt=t=>blocked(t);
export function compactDquCourts(W,tops){
  blocked=()=>false;
  compactDquLift=undefined;
  const {D,inside,pts,ground,buf}=W;
  if(!D?.dquCourts||!D.estate?.[0])return;
  const estate=pts(D.estate[0]),plans=dquSiteIndex(D,W);
  const rings=new Map(tops.filter(t=>t.st===0&&t.flat&&(t.floors===3||t.floors===4)&&t.p.length===4).map(t=>[t.p.join(),t]));
  const chosen=[];
  for(const dqu of plans.values()){
    // The first isolated pair and the next three pairs beyond the gap.
    const low=threeStoreyD(dqu);
    if(!low&&!(dqu.roadIndex===4&&[1210,1223,1216,1218].includes(dqu.members[0])))continue;
    const {p,base,members:[bi],cx,cz}=dqu,t=rings.get(p.join());
    if(!t||t.floors!==(low?3:4)||Math.abs(t.lo-base)>.006||Math.abs(t.top-base-(low?10.03:13.13))>.006||
       !p.every(q=>inside(estate,...q)))continue;
    const glass={quad(a,b,c,d,n,uv,tint,id){
      buf(apartmentGlass(W,id),cx,cz).quad(a,b,c,d,n,uv,tint,id);
    }};
    const local=(m,x,z)=>m==='dquPane'?glass:buf(m==='dquTrim'?'plain':m,x,z);
    const lo=Math.min(...p.map(q=>ground(...q)))-.6;
    dquBuilding(dqu,{bi,lo,base,compact:true,buf:local,fits:W.fits,rng:W.rng,lin:W.lin});
    for(let i=0;i<4;i++)W.walls.push([...p[i],...p[(i+1)%4]]);
    chosen.push({p,dqu});
  }
  if(!chosen.length)return;
  W.tops.push(...chosen);
  dquDoors(chosen,W);
  const path=dquWalks(chosen,{...W,items:D.items,bays:D.bays});
  compactDquLift=path.lift;
  blocked=t=>(t.x>860&&t.x<934&&t.z> -26&&t.z<58||
    t.x>877&&t.x<945&&t.z>88&&t.z<112||
    t.x>1068&&t.x<1135&&t.z> -25&&t.z<78||
    t.x>1175&&t.x<1208&&t.z> -7&&t.z<78||
    t.x>1131&&t.x<1221&&t.z>87&&t.z<210)&&(path(t)||plans.blocksItem(t));
}

const plates=[
  [258,863.69,-.11,'第 十 七 街','SEVENTEENTH'],
  [709,863.76,40.94,'第 十 八 街','EIGHTEENTH'],
  [4,879.83,94.97,'第 十 九 街','NINETEENTH']
];
function corner({sign,ground,box,cyl,walls},[i,x,z,name,english]){
  const south=i===4,green='#3d957a',white='#edf5ee',y=ground(x,z),yaw=south?Math.PI:-Math.PI/2;
  const foot=(x,z)=>walls.push([x-.048,z,x+.048,z]);
  cyl('metal',x,y-.095,z,.045,2.537,green,10);
  foot(x,z);
  const u=south?x+.603:x,v=south?z:z-.603;
  box('metal',u,y+2.366,v,.08,.077,1.2,green,south?Math.PI/2:0);
  box('metal',u,y+1.868,v,.04,.493,1.143,green,south?Math.PI/2:0);
  sign('',south?u:u-.023,y+2.115,south?v-.023:v,yaw,1.14,.49,{streetPlate:true,day:.061,glow:.145,draw:(g,w,h)=>{
    g.scale(w/300,h/126);
    g.fillStyle='#09654e';g.fillRect(0,0,300,126);
    g.lineWidth=4;g.strokeStyle=white;g.strokeRect(3,3,294,120);g.fillStyle=white;g.fillRect(57,3,3,120);
    g.font='700 39px sans-serif';g.fillText('◇',30,37);g.fillText('D',30,90);
    g.font='700 36px "PingFang SC","Noto Sans SC",sans-serif';g.fillText(name,179,40);
    g.font='700 20px sans-serif';g.fillText(english,179,91);
  }});
  // The two ends of the one-way pair have different instructions.
  const X=south?885.16:x+.535,Z=south?95.16:z-1.466;
  const disc=(height,colour,draw)=>{
    sign('',south?X:X-.053,y+height,south?Z-.053:Z,yaw,.615,.615,{streetPlate:true,day:.05,glow:.153,draw:(g,w,h)=>{
      g.scale(w/100,h/100);
      g.beginPath();g.arc(50,50,49,0,2*Math.PI);g.fillStyle=colour;g.fill();
      g.fillStyle=white;draw(g);
    }});
  };
  cyl('metal',X,y-.08,Z,.043,2.51,'#6da38f',10);
  foot(X,Z);
  if(i===258||south){
    if(!south)disc(2.21,'#106bc7',g=>{
      g.fillRect(43,29,14,54);g.beginPath();g.moveTo(24,43);g.lineTo(50,12);g.lineTo(76,43);g.fill();
    });
    disc(south?2.21:1.57,'#c63624',g=>{
      g.beginPath();g.arc(50,50,41,0,2*Math.PI);g.fill();
      g.fillStyle='#252b28';g.font='700 49px sans-serif';g.fillText('20',50,51);
    });
  }else disc(2.15,'#c6321b',g=>g.fillRect(12,42,76,16));
}

function parking(W,lo,hi,line,s,width){
  const {ground,buf}=W;
  for(let x=lo;x<hi;x+=.71){
    const X=Math.min(x+.71,hi);
    const p=(u,d)=>[u,ground(u,line(u)+s*d)+.121,line(u)+s*d];
    const q=[p(x,2.54),p(x,width),p(X,width),p(X,2.54)];
    buf('lane',x,line(x)).quad(...q,[0,1,0],q.map(([a,,b])=>[a*.42,b*.42]),[.826,.804,.777]);
  }
}
export function dquStreet(W){
  funingWalls(W);
  nurseryEnds(W);
  const {buf,ground,drawDrain}=W;
  for(const row of plates)corner(W,row);
  // Stop the concrete between neighbouring groups at the existing
  // trees. Paired cars share one apron so its triangles never overlap.
  for(const [i,side] of [[258,-1],[709,1]]){
    const trunks=W.D.items.filter(([x,z,k])=>k===0&&x>=8640&&x<9400&&
      Math.abs(z/10-courtLine(i,x/10)-side*3.9)<.6).map(([x])=>x/10);
    const spans=[];
    for(const [X,Z] of W.D.dquCourts.cars){
      if(Math.sign(Z)!==side)continue;
      const x=X/10;
      let l=x-3.07,r=x+3.07;
      for(const t of trunks){
        if(t<x)l=Math.max(l,t+.375);
        else r=Math.min(r,t-.375);
      }
      spans.push([l,r]);
    }
    spans.sort((a,b)=>a[0]-b[0]);
    for(let j=0;j<spans.length;j++){
      let [a,b]=spans[j];
      while(spans[j+1]?.[0]<b)b=Math.max(b,spans[++j][1]);
      parking(W,a,b,u=>courtLine(i,u),side,5.734);
    }
  }
  // 十八街, south verge. Keep the gate and its tiled approach open.
  bicycle({...W,solid(x,z,w,depth,a){
    const dx=w*.5*Math.cos(a),dz=w*.5*Math.sin(a);
    W.walls.push([x-dx,z+dz,x+dx,z-dz]);
  }},887.42,39.87,1.23);
  if(W.D.dquCourts.park)parkFurniture(W);
  if(W.D.dquCourts.park)for(const i of [258,709]){
    const sign=i===258?-1:1;
    for(const [X,Z,,angle] of W.D.dquCourts.park){
      if(Math.sign(Z)!==sign)continue;
      parking(W,X/10-2.64,X/10+2.64,u=>courtLine(i,u),sign,angle>=130?4.58:5.14);
    }
  }
  for(const [X] of W.D.dquCourts.parallel)parking(W,X/10-2.53,X/10+2.53,eastLine,1,3.347);
  for(const [i,x,side] of [[258,864.85,1],[709,864.98,-1],[709,887.36,-1]]){
    const z=courtLine(i,x)+2.72*side;
    drawDrain(buf('kerb',x,z),(u,v)=>[x+u,ground(x+u,z-side*v)+.144,z-side*v]);
  }
}

// The approach from the west has white globes on dark fluted poles,
// a short return wall behind the end house, and plain wheeled bins.
function parkFurniture(W){
  const {box,cyl,walls,ground,D}=W;
  for(const [X,Z,,a] of D.dquCourts.covered)
    carCover(W,{x:X/10,z:Z/10,s:a/100});
  for(const [x,a,b] of [[1070.99,13.8,18.1],[1133.49,13.6,18],[1133.89,54.4,58.8]]){
    const z=(a+b)*.5,h=ground(x,z)+2.24,base=Math.min(ground(x,a),ground(x,b))-.18;
    box('plain',x,base,z,.176,h-base,b-a+.03,'#e7e6de');
    box('plain',x,h,z,.222,.059,b-a+.03,'#c0c1b6');
    walls.push([x,a,x,b]);
  }
  for(const [x,z] of [[1070.4,-1.76],[1125.22,-1.86],[1084.83,32.29],[1131.51,32.19]]){
    const h=ground(x,z),iron='#30322b';
    cyl('metal',x,h-.105,z,.054,2.719,iron,8);
    cyl('metal',x,h-.075,z,.103,.56,iron,8,.077);
    cyl('metal',x,h+2.563,z,.073,.16,iron,8,.192);
    for(let j=0;j<6;j++){
      const a=.245*Math.sin(j*Math.PI/6),b=.245*Math.sin((j+1)*Math.PI/6);
      const y=h+2.714+.245*(1-Math.cos(j*Math.PI/6));
      const H=.245*(Math.cos(j*Math.PI/6)-Math.cos((j+1)*Math.PI/6));
      cyl('white',x,y,z,Math.max(a,.008),H,'#f7efda',10,Math.max(b,.008));
    }
    walls.push([x-.082,z,x+.082,z]);
  }
  for(const [x,z] of [[1069.82,-1.629],[1106.22,32.373]]){
    const h=ground(x,z),color='#2e5978';
    box('white',x,h+.075,z,.527,.744,.502,color);
    box('white',x,h+.815,z,.596,.059,.534,color);
    for(const s of [-1,1])box('metal',x+.21*s,h-.021,z+.183,.071,.153,.135,'#2e2d2b');
    walls.push([x-.256,z,x+.256,z]);
  }
}
