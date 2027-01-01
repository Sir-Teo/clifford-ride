// Clifford Science Lab. The entrance, display cases and glimpse through
// the door follow the school photograph. The reverse wall is illustrative.
// The railway study follows a separate open-day photograph.
import {turned,switches} from './school-details.js';
import {scienceWorkshop} from './school-workshop.js';
import {westernRailway,railwayPaint} from './school-railway.js';
import {DoubleSide,MeshPhongMaterial} from './lib/three.module.min.js';

export const scienceViews=[
  [-.096,1.626,4.573,0,-.6,53,{turn:-20,widen:.17}],
  [-1.829,1.453,2.493,1,6,65],
  [.07,1.519,1.919,39,2,54],
  [-2.18,1.53,-1.139,326,-6,64],
  [-1.472,1.372,4.64,284,-14,51],
  [.085,1.559,3.218,182,-16,49],
  [1.86,1.376,3.31,158,-11,49],
  [2.633,1.451,4.096,180,-17,37,{widen:.1,turn:9}],
  [3.718,1.588,4.102,212,-19,36,{widen:.04,turn:-14}],
  [-1.547,1.55,-1.844,21,-11,51,{turn:16}],
  [-1.443,1.309,-.848,68,-6,44],
  [1.641,1.498,2.78,311,-1,48,{turn:-3,widen:.085}],
  [3.359,1.586,1.086,113,2,51]
];

const pi=Math.PI,shale='#515963',white='#eeeae2',alloy='#a5acb2',ink='#253344',navy='#20416c';
const width=8.64,half=width/2,height=3.38,back=6.12,front=-6.73;
const centre=-1.829,opening=.795,head=2.331;
const doorX=-1.83,doorHalf=.85,doorTop=2.41;
const bridgeX=-3.544,bridgeZ=4.14,village=.241;
export function scienceExit(x,z){
  // Approach the door between the west bridge and the village model.
  if(z>=.215){
    if(z<.52)return [x,.8];
    if(x>3.77&&z<4.5&&z>.58)return [3.65,z];
    if(x< -3.86&&z>5.55)return [-3.71,z];
    if(z>5.43&&x< -2.81)return z>5.75?[x,5.68]:[doorX,5.68];
    if(z>5.34&&Math.abs(x-doorX)>.45)return [doorX,5.65];
    if(x< -2.82)return [doorX,Math.min(2.38,z+.87)];
    if(x> -1.41&&z<4.68)return z>4.36?[x,4.03]:[doorX,4.07];
    if(Math.abs(x-doorX)>.41)return [doorX,4.69];
    return;
  }
  if(z> -.45&&x> -1.48)return [-1.72,z];
  if(z> -.45)return [doorX,z+.163];
  // Workbench rows have two cross aisles and a narrow centre aisle.
  if(x> -1.105){
    if(z< -5.58&&x<3.72)return z> -5.78?[x,-6.03]:[3.855,-6.03];
    const cross=z< -3.76?-3.976:-2.102;
    if(Math.abs(z-cross)<.074)return [-1.315,cross];
    if(z> -.902||Math.abs(z+3.661)<.104||Math.abs(z+5.515)<.081){
      if(x>3&&x<3.73)return [3.89,z];
      if(x<3&&(x<1.265||x>1.409))return [1.334,z];
    }
    return [x,cross];
  }
  // Round the teaching desk and align with the open glass leaves.
  if(x< -1.418&&z> -3.665&&z< -3.44)return [x,-3.354];
  if(z< -3.63){
    if(x< -2.48&&z> -5.09)return [x,-5.22];
    if(x< -1.37)return z< -5.23? [x,-5.16]:[-1.29,-5.16];
    return [-1.31,-3.24];
  }
  if(x< -3.65&&z> -1.34)return [-3.35,z];
  if(z< -1.11){
    if(z< -2.78&&x> -1.245)return [-1.56,z];
    if(x> -1.937&&x< -1.526&&z> -1.64)return [-1.742,.3];
    if(x< -2.24&&z> -1.73)return [-1.736,-1.413];
    if(x> -1.59&&z> -1.5)return [-1.715,-1.321];
    return [-1.73,-1.34];
  }
  if(x< -2.29)return [-3.33,-1.395];
  if(Math.abs(x+1.73)>.166)return [-1.73,z];
  return [-1.735,.892];
}
const rng=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
const uv=(x,y,w,h,W,H)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/W,1-v/H]);
const cases=[
  [.786,1.691,1.024,.723],[2.043,1.686,1.066,.751],[3.207,1.674,.798,1.02],
  [.688,.574,.754,1.011],[1.902,.51,1.102,.76],[3.258,.579,.826,1.012]
];

function halo(g,x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w,h);
  const c=g.createRadialGradient(0,0,0,0,0,1);
  c.addColorStop(0,color);c.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
}

function shell(W,b){
  for(const s of [-1,1]){
    b(s*(half+.062),0,(back+front)/2,.125,height,back-front,white);
    b(s*(half-.013),.012,(back+front)/2,.043,.111,back-front,alloy);
    const jamb=doorX+s*doorHalf,edge=half*s;
    b((edge+jamb)/2,0,back+.085,Math.abs(edge-jamb),height,.17,white);
    b(jamb+.04*s,0,back+.074,.08,doorTop,.192,ink,'metal');
  }
  b(doorX,doorTop,back+.085,2*doorHalf,height-doorTop,.17,white);
  b(doorX,doorTop,back+.073,2*doorHalf+.16,.079,.192,ink,'metal');
  W.plane('metal',doorX,.002,back+.085,2*doorHalf,.17,alloy);
  b(0,0,front-.085,width,height,.17,white);
  b(0,height,(front+back)/2,width,.125,back-front,'#ebeae5');
  // Only the underside of each ceiling joint faces the room.
  const seam=(x,y,z,w,d,c)=>{
    const p=(u,v)=>[x+w*u/2,y,z+d*v/2];
    W.buf('plain').quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,-1,0],uv(0,0,1,1,1,1),W.lin(c));
  };
  for(let j=-8;j<=7;j++)seam(0,height-.011,j*.744,width,.012,'#c8c9c6');
  for(let j=-5;j<=5;j++)seam(j*.746,height-.008,(back+front)/2,.013,back-front,'#cdccc9');
  // Recessed strips and spots in the hall. The classroom has pendants.
  for(const x of [-3.028,0,3.028]){
    b(x,height-.081,2.76,.312,.081,1.347,alloy);
    for(const s of [-1,1])W.box('glow',x+.058*s,height-.097,2.76,.065,.037,1.237,'#fffdf8');
    for(const d of [-.573,.573])b(x,height-.112,2.76+d,.246,.057,.018,white);
    for(const z of [.66,4.936]){
      W.cyl('metal',x,height-.061,z,.092,.067,alloy,12,.092,1);
      W.cyl('glow',x,height-.067,z,.076,.007,'#fff6d3',12,.076,1);
    }
  }
  W.art('labTiles',W.compact?512:768,W.compact?768:1152,(g,w,h)=>{
    g.scale(w/width,h/(back-front));g.translate(half,-front);
    g.fillStyle='#a3a49f';g.fillRect(-half,front,width,back-front);
    const r=rng(34);
    for(let i=-7;i<7;i++)for(let j=-11;j<10;j++){
      const v=Math.floor(r()*10);
      g.fillStyle=j>=0?'rgb('+(202+v)+' '+(198+v)+' '+(193+v)+')':
        'rgb('+(193+v)+' '+(200+v)+' '+(193+v)+')';
      g.fillRect(i*.672,j*.672,.664,.664);
    }
    for(const x of [-3.12,0,3.12])halo(g,x,2.76,1.153,1.986,'#fffffb81');
    halo(g,bridgeX,bridgeZ,1.073,1.965,'#121425e5');
    for(const x of [village,2.701]){
      halo(g,x,5.482,1.965,1.073,'#121425e5');
    }
    for(const s of [-1,1]){
      halo(g,half*s,-.06,1.171,10.7,'#23233c73');
      halo(g,.21,s>0?back:front,6.43,1.383,'#18203578');
      halo(g,centre+1.446*s,.026,1.242,.542,'#071637ab');
    }
    halo(g,2.35,.803,2.764,.843,'#8298f492');
    halo(g,-2.376,-3.527,1.125,2.981,'#1d1412b0');
    for(const x of [-1.94,1.552])for(const z of [-2.014,-5.208])
      halo(g,x,z,1.153,1.986,'#fffffb81');
    for(const [x,z,w,d] of [[-3.283,-3.741,.998,3.15],[-2.032,-4.316,.717,.916],
      [-2.587,-4.316,.503,.492],[-1.776,-5.942,2.224,.769]])halo(g,x,z,w,d,'#352422ad');
    for(const x of [.072,2.58])for(const z of [-1.33,-3.174,-5.018]){
      halo(g,x,z,1.676,.831,'#18223591');
      for(const s of [-1,1]){
        halo(g,x+s*.829,z,.316,.633,'#1f242e7d');
        halo(g,x+s*.477,z+.58,.318,.289,'#141627a2');
      }
    }
    for(let i=0;i<8;i++)halo(g,centre+Math.sin(i)*1.5,1.07+i*.11,.28,.956,'#7090c23c');
    for(const [x,y,w] of cases)halo(g,x,.244+y*.49,w*.566,.73,'#c1dfff93');
  });
  W.plane('labTiles',0,0,(back+front)/2,width,back-front);
}

// The 2026 film looks across the entrance to a pale blue display on
// the return wall. Illustrate the panels with projects from the room.
function projectBoard(g,rect,dot){
  g.save();g.translate(464,0);
  rect(0,0,432,236,'#b9dbfb');
  for(let i=0;i<6;i++){
    const x=i*72+6;
    rect(x,3,68,230,'#ecfaff');
    rect(x+4,7,43,5,'#44688b');
    for(let j=0;j<4;j++){
      const y=j*54+17;
      const n=(i+j)%3;
      rect(x+4,y,60,34,['#5c8aa3','#324773','#6587a9'][n]);
      rect(x+4,y+24,60,10,'#728ca2');
      for(let k=0;k<3;k++){
        const u=x+7+18*k;
        rect(u,y+14,14,12,k===1?'#eae9df':'#eac560');
        if(n===2){
          dot(u+7,y+22,7,'#13233d');dot(u+7,y+22,5,'#bac7e6');
        }else if(n===1)dot(u+7,y+13,7,k===2?'#e88e4d':'#f4d86c');
        else rect(u+2,y+8-k,9,6+k,'#aedeef');
        rect(u+4,y+17,6,9,'#293f66');
      }
      for(let k=0;k<3;k++)rect(x+6,y+38+4*k,50-(i+j+k)%3*9,2,'#7da2ba');
    }
  }
  g.restore();
}

// 02:09–02:12. Pinned rainbow loops and circular clear holders on blue
// felt. Share five variations of the woven band and embossed medallion.
function ribbons(g,rect,dot){
  g.save();g.translate(0,240);
  const r=rng(911),blue='#315da1';
  rect(0,0,462,240,blue);
  for(let j=0;j<8400;j++)rect(462*r(),240*r(),1,1,j%2?'#5393e770':'#0f236a4d');
  for(let i=0;i<5;i++){
    g.save();g.translate(i*92+40,0);
    const loop=g.createLinearGradient(0,16,0,207);
    for(const [k,c] of ['#39b87a','#ffee3a','#ef6526','#942234','#172b7d','#704b94','#ea4888'].entries())
      loop.addColorStop(k/6,c);
    g.lineCap='round';g.lineWidth=10;g.strokeStyle=loop;g.beginPath();
    g.moveTo(1,94);g.lineTo(4,60);g.lineTo(-9,14);
    g.bezierCurveTo(8,65,26,137,40,167);g.quadraticCurveTo(55,205,10,181);g.stroke();
    rect(-4,72,11,22,'#8b2720');dot(2,87,3,'#fae4bc');
    dot(-9,14,3,'#87ff64');dot(17,105,3,'#f73c68');
    rect(-1,93,3,24,alloy);rect(-7,114,15,6,white);
    const ring=(x,y,r,c,w=1)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,pi*2);g.stroke();
    };
    dot(0,166,39,'#192d578c');
    for(const size of [33,36,38])ring(0,158,size,'#caecffb4',1.3);
    const gold=g.createLinearGradient(-16,141,24,188);
    for(const [u,c] of [[0,'#8a4e0d'],[.46,'#ffe480'],[.62,'#e7ad4d'],[1,'#ffde74']])gold.addColorStop(u,c);
    const rad=31-i*2,y=191-rad;
    dot(0,y,rad,gold);ring(0,y,rad-2,'#fff4a3');ring(0,y,rad-5,'#a85b25');
    for(let t=0;t<24;t++)dot((rad-4)*Math.sin(t*pi/12),y+(rad-4)*Math.cos(t*pi/12),.8,'#fff6ba');
    g.fillStyle='#8c551b';g.textAlign='center';g.font='bold 21px serif';g.fillText(i%2?'✧':'✶',0,y+7);
    g.restore();
  }
  g.fillStyle='#fff0ae';g.textAlign='center';g.font='bold 33px sans-serif';g.fillText('★',44,231);
  g.restore();
}

function sideBoards(W,b){
  for(const s of [-1,1]){
    const angle=-s*pi/2,z=1.478;
    b(s*4.268,.692,z,.093,1.822,2.287,alloy,'metal');
    if(s<0){
      W.panel('prizes',-4.214,.723,z,2.214,1.742,angle,'#ffffff',uv(465,1,430,233,896,480));
      for(let i=-1;i<=1;i++)b(-4.208,.702,z+i*.738,.019,1.792,.016,white);
      continue;
    }
    W.panel('prizes',4.211,.723,z,2.214,1.742,angle,'#ffffff',uv(365,444,46,28,896,480));
    for(let j=0;j<3;j++)for(let i=0;i<(j===2?8:9);i++){
      const t=z+.241*(i-(j===2?3.5:4));
      W.panel('prizes',4.186,1.903-j*.531,t,.241,.531,angle,'#ffffff',uv(92*((i+3*j)%5)+1,241,90,199,896,480));
    }
    for(let i=-3;i<=3;i++)W.panel('prizes',4.159,.727,z+i*.134,.13,.119,angle,'#ffffff',uv(25,441,39,38,896,480));
    W.panel('clear',4.15,.715,z,2.218,1.766,angle,'#aac8db');
    for(const d of [-1,1]){
      b(4.195,d<0?.699:2.467,z,.106,.041,2.228,shale,'metal');
      b(4.195,.705,z+d*1.123,.106,1.79,.033,shale,'metal');
    }
  }
}

function plaques(W){
  // One atlas holds the six certificates, twenty-six medal positions,
  // the bright project display and the three model captions.
  W.art('prizes',896,480,g=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const stroke=(x,y,w,h,c,t)=>{g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
    g.save();g.scale(.6,.6);
    // Abstract certificate layouts. Omit names, seals and award wording.
    for(let i=0;i<6;i++){
      const x=i%3*256,y=Math.floor(i/3)*192;
      const tall=[2,3,5].includes(i),blue=i===1||i===4;
      const h=tall?170:139,w=tall?177:218;
      g.save();g.translate(x,y);
      rect(0,0,256,192,blue?'#6566a2':'#f0f8ff');
      const a=g.createLinearGradient(0,0,256,162);
      a.addColorStop(0,blue?'#aca9e3':'#ffffff');
      a.addColorStop(.47,blue?'#7980c5':'#ddf6fa');a.addColorStop(1,blue?'#7474ac':'#fff8e6');
      rect(8,6,240,180,a);
      g.translate((256-w)/2,(192-h)/2);
      rect(0,0,w,h,blue?'#a4a8e0':'#fffced');
      const c=blue?'#545486':tall?'#2a887c':'#b19751';
      stroke(0,0,w,h,c,3);stroke(6,6,w-12,h-12,c,.91);
      if(tall){
        for(let k=0;k<16;k++)rect(7+k*10,h-13-k%3*5,9,6+k%3*5,['#609881','#a1c3a2','#45847c'][k%3]);
      }
      for(let j=0;j<16;j++){
        const t=j*pi/8;
        dot(w*.5+Math.cos(t)*10,22+Math.sin(t)*10,2.146,c);
      }
      dot(w*.5,22,7,c);
      rect(w*.29,42,w*.42,4,c);rect(w*.34,51,w*.32,2,c);
      for(let j=0;j<6;j++){
        const d=.354+.214*Math.sin(3.5*j+i);
        rect(w*(.5-d*.5),65+j*6,d*w,1.667,blue?'#646698':'#bbc3ba');
      }
      rect(w*.26,h-26,w*.207,2,c);dot(w*.705,h-33,8,blue?'#5a5484':'#ba8866');
      g.restore();
    }
    g.restore();
    projectBoard(g,rect,dot);
    ribbons(g,rect,dot);
    g.translate(464,240);g.scale(432/512,240/288);
    const words=[['竹签桥','Bamboo truss bridge'],['我的社区','A model community'],['西部高铁','Western high-speed rail']];
    for(const [i,[a,b]] of words.entries()){
      const t=i*96;
      g.fillStyle='#193352';g.fillRect(0,t,512,96);
      g.fillStyle='#ecad55';g.fillRect(8,t+9,6,78);
      g.fillStyle='#f4f1df';g.font='bold 36px sans-serif';g.fillText(a,33,t+45);
      g.font='25px sans-serif';g.fillText(b,33,t+76);
      for(let j=0;j<4;j++){
        g.fillStyle=j%2?'#447095':'#84a8ba';g.fillRect(444+j*13,t+34-j*7,6,45+j*7);
      }
    }
  },true);
  // The raised lettering is offset to the left in Chinese, and right
  // in English. Use one transparent texture for both lines and shadows.
  W.art('scienceTitle',768,161,g=>{
    g.save();g.transform(1,0,-.172,1,27,0);
    for(const k of [5,0]){
      g.fillStyle=k?'#35344166':'#455a92';
      g.font='bold 80px sans-serif';g.fillText('彭磷基科学馆',17+k,83+k,581);
      g.font='italic 900 58px sans-serif';g.fillText('CLIFFORD SCIENCE LAB',144+k,142+k,581);
    }
    g.restore();
  },true);
  W.mats.scienceTitle.alphaTest=.32;
  W.art('portal',256,256,(g,w,h)=>{
    const t=g.createLinearGradient(0,0,48,h);
    t.addColorStop(0,'#4781b9');t.addColorStop(.45,'#224a80');t.addColorStop(1,'#12365f');
    g.fillStyle=t;g.fillRect(0,0,w,h);
    g.fillStyle='#d9e7f10c';
    for(let i=0;i<5;i++)g.fillRect(128+23*i,64+i*4,21,86);
    g.fillStyle='#dce9f417';g.beginPath();g.moveTo(133,160);g.lineTo(256,146);
    g.lineTo(256,191);g.lineTo(140,167);g.fill();
    for(const y of [28,134]){
      g.fillStyle='#13182966';g.fillRect(0,y,256,1);
      g.fillStyle='#c7e3fe40';g.fillRect(0,y+1,256,1);
    }
  });
}

function facade(W,b){
  // Opening in the wall, left unfilled so the classroom really is visible.
  const L=centre-opening,R=centre+opening;
  b((L-half)/2,0,-.116,L+half,height,.232,white);
  b((R+half)/2,0,-.116,half-R,height,.232,white);
  b(centre,head,-.116,2*opening,height-head,.232,white);
  W.art('awardWall',1024,416,(g,w,h)=>{
    g.translate(w/2,h);g.scale(w/width,-h/height);
    const t=g.createLinearGradient(-half,0,half,height);
    t.addColorStop(0,'#eecea3');t.addColorStop(.343,'#fff6e1');
    t.addColorStop(.73,'#d8d8ed');t.addColorStop(1,'#b9c4df');
    g.fillStyle=t;g.fillRect(-half,0,width,height);
    for(const [x,y,w,h] of cases){
      halo(g,x,y+.5*h,w*1.16,h*.91,'#b3c6fff2');
      halo(g,x,y+.5*h,w*.951,h*.856,'#fffffffe');
    }
    halo(g,centre-.67,2.974,1.914,1.072,'#fffff4fa');
    halo(g,centre+1.08,2.76,1.27,.999,'#fffef4ff');
    g.lineWidth=.012;g.strokeStyle='#5a576d';
    for(const points of [
      [[-.96,2.442],[1.361,2.442],[1.614,2.705],[3.48,2.705],[3.847,2.389],[half,2.389]],
      [[-.53,1.917],[.68,1.917],[.912,2.124],[half,2.124]],
      [[-.12,1.245],[.35,1.245],[.642,1.066],[1.845,1.066],[2.092,.9],[half,.9]],
      [[-.45,.671],[.151,.671],[.507,.323],[1.997,.323],[2.261,.485],[half,.485]]]){
      g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke();
    }
    for(const x of [-3.283,-.937])halo(g,x,1.712,.634,2.942,'#ffd382ad');
    g.fillStyle='#187544';g.fillRect(-4.26,.34,.452,.12);
    g.translate(-4.224,.364);g.scale(.001,-.001);
    g.fillStyle='#fffde3';g.font='bold 91px sans-serif';g.fillText('出口 →',0,0);
  });
  const wall=(l,r,y,h)=>{
    const a=(l+half)/width,c=(r+half)/width;
    W.panel('awardWall',(l+r)/2,y,.003,r-l,h,0,'#ffffff',
      [[a,y/height],[c,y/height],[c,(y+h)/height],[a,(y+h)/height]]);
  };
  wall(-half,L,0,height);wall(R,half,0,height);wall(L,R,head,height-head);
  W.panel('scienceTitle',centre+.129,2.612,.047,2.436,.511,0,'#ffffff');
  // Two layers of the hexagonal surround with a slim dark bevel between.
  const poly=(m,p,z,c)=>{
    const at=([x,y])=>[centre+x,y,z],uv=([x,y])=>[.5+x/4.2,y/2.604];
    W.buf(m).quad(...p.map(at),[0,0,1],p.map(uv),W.lin(c));
  };
  for(const s of [-1,1]){
    const left=([x,y])=>[s*x,y];
    const draw=(m,p,z,c)=>poly(m,p.map(left),z,c);
    const lip=(x,y,X,Y,z,t,c)=>W.beam('metal',W.V(centre+s*x,y,z),W.V(centre+s*X,Y,z),t,t,c);
    for(const [y,Y,r,R] of [[.008,1.242,1.407,2.043],[1.242,2.326,2.043,1.467]]){
      draw('glow',[[.774,y],[r,y],[R,Y],[.774,Y]],.028,'#e5881c');
      lip(r,y,R,Y,.028,.017,'#844b1a');
      W.beam('glow',W.V(centre+s*(r+.018),y,.031),W.V(centre+s*(R+.018),Y,.031),.021,.019,'#ffebae',true);
    }
    for(const [y,Y,r,R] of [[.009,1.242,1.056,1.703],[1.242,2.555,1.703,.966]]){
      draw('portal',[[opening,y],[r,y],[R,Y],[opening,Y]],.084,'#ffffff');
      lip(r,y,R,Y,.081,.037,'#172c47');
    }
    lip(1.467,2.326,.824,2.326,.025,.016,'#905717');
    b(centre+s*opening,.008,.009,.071,head,.211,'#393034','metal');
  }
  poly('portal',[[-opening,head],[opening,head],[opening,2.555],[-opening,2.555]],.084,'#ffffff');
  b(centre,head-.017,.008,1.655,.054,.22,'#403738','metal');
  for(const offset of [-.53,0,.53])W.panel('glow',centre+offset,head-.007,.122,.077,.026,0,'#fff3c8');
  b(centre,2.53,.079,1.943,.027,.037,ink,'metal');
  b(.24,.219,.018,.107,.128,.035,'#e9decd');
  for(const s of [-1,1])b(.24+s*.02,.279,.037,.009,.023,.006,'#605e63');
  for(const s of [-1,1])b(s<0?-3.93:1.74,0,.015,s<0?.78:5.16,.032,.031,ink);
}

function cabinets(W,b){
  for(const [i,[x,y,w,h]] of cases.entries()){
    const blue=i===1||i===4,c=blue?'#394078':'#60667b',hi=blue?'#6a69bb':'#deeeff';
    const z=blue?.162:.102;
    b(x,y,.039,w-.078,h,.066,'#63667a');
    b(x,y+.031,.044,w,h-.062,.081,c,'metal');
    for(const s of [-1,1]){
      b(x+s*(w-.039)/2,y+.031,z/2,.039,h-.062,z,c,'metal');
      b(x,y+(s<0?.009:h-.041),z/2,w-.062,.032,z,c,'metal');
      // Keep the luminous rim just behind the certificate. The old
      // strips sat inside the metal backing on all four shallow cases.
      W.panel('glow',x+s*(w/2-.049),y+.051,z-.012,.018,h-.102,0,hi);
      W.panel('glow',x,y+(s<0?.041:h-.059),z-.012,w-.116,.018,0,hi);
      for(const t of [-1,1]){
        const u=x+s*(w/2-.058),v=y+(t>0?h-.056:.056);
        W.beam('metal',W.V(u+.036*s,v,z-.017),W.V(u,v+.036*t,z-.017),.038,.041,c);
        b(u,v-.008,z+.003,.014,.014,.013,alloy,'metal');
      }
    }
    W.panel('prizes',x,y+.059,z-.01,w-.116,h-.117,0,'#ffffff',
      uv(i%3*153.6+1,Math.floor(i/3)*115.2+1,151.6,113.2,896,480));
    W.panel('clear',x,y+.041,z+.009,w-.084,h-.082,0,hi);
  }
  // Both glass leaves and their long metal pulls are visible in the
  // open-day close-up. The right leaf folds further around to the wall.
  for(const s of [-1,1]){
    const a=s<0?1.411:1.617,hinge=centre+s*(opening-.064),pivot=s<0?-.093:.041;
    const part=(u,y,v,w,h,d,c)=>b(hinge+Math.cos(a)*u+Math.sin(a)*v,y,
      pivot-Math.sin(a)*u+Math.cos(a)*v,w,h,d,c,'metal',a);
    for(const u of [0,.786])part(u,.013,0,.049,2.271,.057,ink);
    for(const v of [.021,2.22])part(.389,v,0,.798,.065,.064,ink);
    const glass=(y,h,c)=>W.panel('clear',hinge+.391*Math.cos(a),y,pivot-.391*Math.sin(a),.762,h,a,c);
    glass(.077,2.15,'#95c1c0');
    for(const y of [.334,.534,1.736,1.934])glass(y,.067,'#ffffff');
    part(.692,.283,-s*.081,.029,1.738,.032,'#55483b');
    for(const v of [.283,1.993])part(.692,v,-s*.042,.024,.029,.112,alloy);
    for(const v of [.127,1.025,2.032])part(.012,v,-s*.051,.041,.126,.032,alloy);
    b(centre+s*.584,.001,-.2,.176,.006,.062,alloy,'metal');
  }
}

function lab(W,b){
  const wood='#914e37',oak='#743b2b';
  // Inside the doorway the photograph shows a long green sliding board,
  // a pale top on a dark wood teaching desk and an overhead fitting.
  // Leave the project sheet beside the far slider in view from the door.
  const board=-3.31;
  b(-half+.086,.817,board,.173,1.496,3.84,ink);
  b(-half+.176,.875,board,.033,1.38,3.71,'#386355');
  for(const d of [-1,1]){
    b(-half+.246,.868,board+d*1.344,.067,1.411,1.014,alloy,'metal');
    b(-half+.287,.914,board+d*1.344,.042,1.318,.925,'#2e5147');
  }
  b(-half+.215,.768,board,.289,.055,3.83,alloy,'metal');
  for(let i=0;i<4;i++)b(-half+.316,.824,-2.459-.151*i,.022,.018,.112,[white,'#dfba80',white,'#afc3ea'][i]);
  b(-half+.312,.823,-4.81,.074,.047,.152,ink);
  W.art('diagram',384,256,g=>{
    g.fillStyle='#31594f';g.fillRect(0,0,384,256);
    g.lineWidth=2.3;g.strokeStyle='#dde8d6';
    g.beginPath();g.moveTo(32,146);
    for(let j=0;j<=8;j++)g.lineTo(32+j*40,j%2?86:146);
    g.moveTo(32,146);g.lineTo(352,146);g.moveTo(72,86);g.lineTo(312,86);g.stroke();
    g.fillStyle='#f6e389';
    for(let j=0;j<=8;j++){
      g.beginPath();g.arc(32+j*40,j%2?86:146,4,0,2*pi);g.fill();
    }
    g.fillStyle='#d8e2d6';g.font='22px sans-serif';g.fillText('Triangles and bridges',31,43);
    g.font='19px sans-serif';g.fillText('A',25,177);g.fillText('B',348,177);g.fillText('L',187,207);
    g.lineWidth=1.32;g.beginPath();g.moveTo(30,201);g.lineTo(169,201);
    g.moveTo(218,201);g.lineTo(350,201);g.stroke();
  });
  W.panel('diagram',-half+.198,1.056,board,1.554,1.075,pi/2);
  const x=-3.283;
  b(x,.807,-3.741,.969,.066,3.734,wood);
  b(x,.872,-3.741,.973,.027,3.738,'#d6d4d2');
  b(x-.404,.167,-3.741,.086,.692,3.591,oak);
  for(const s of [-1,1]){
    b(x,.014,-3.741+s*1.727,.835,.807,.111,wood);
    b(x,.009,-3.741+s*1.283,.794,.791,.685,oak);
    for(let i=0;i<3;i++){
      b(x+.424,.094+.23*i,-3.741+s*1.283,.075,.211,.667,wood);
      b(x+.468,.227+.23*i,-3.741+s*1.283,.034,.031,.175,alloy,'metal');
    }
  }
  for(let j=0;j<4;j++)b(x,.901+j*.018,-4.81,.284,.017,.35,j%2?white:navy);
  // Lab windows and work benches continue past the visible threshold.
  W.art('sky',192,256,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#bcdded');c.addColorStop(.62,'#f2f8fb');c.addColorStop(1,'#b7cfac');
    g.fillStyle=c;g.fillRect(0,0,w,h);
    const r=rng(186);
    for(let i=0;i<94;i++){
      g.fillStyle=i%2?'#91a57444':'#c2ce9147';g.beginPath();
      g.arc(r()*w,h-r()*62,5+r()*12,0,2*pi);g.fill();
    }
  },true);
  function windowBay(x,y,z,yaw,w,h){
    W.panel('sky',x,y,z,w,h,yaw);
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const piece=(u,v,d,a,k,f)=>b(x+u*c+s*d,y+v,z-u*s+c*d,a,k,f,white,'metal',yaw);
    for(let i=0;i<4;i++)piece(w*(i/3-.5),0,.027,.053,h,.082);
    for(const v of [0,.69,1])piece(0,h*v,.031,w+.043,.057,.09);
    piece(0,-.078,.044,w+.147,.083,.272);
  }
  for(let j=-1;j<=1;j++)windowBay(j*2.547,.908,front+.044,0,2.416,1.921);
  for(const s of [-1,1])windowBay(s*(half-.063),.928,4.436,-s*pi/2,2.151,1.856);
  windowBay(1.699,1.793,back-.068,pi,4.796,1.139);
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    // A slightly shorter right-hand bench leaves a usable centre aisle.
    const x=i?2.58:.072,z=-1.33-1.844*j,w=i?1.79:1.955;
    b(x,.734,z,w-.028,.053,.819,white);
    b(x,.788,z,w,.052,.857,'#9ea5ac','metal');
    for(const s of [-1,1]){
      b(x+(w*.5-.149)*s,.015,z,.054,.734,.645,alloy,'metal');
      const u=x+.477*s;
      turned(W,'plain',u,.421,z+.58,[[.158,0],[.168,.048],[0,.056]],'#486d79',10);
      W.cyl('metal',u,.041,z+.58,.028,.392,alloy,7,.028,0);
      W.cyl('metal',u,.006,z+.58,.16,.047,shale,8,.114,2);
    }
  }
}

// The school reports a bamboo bridge challenge and community models.
// The railway was photographed on a courtyard floor at an open day.

// Texture runs across each of the display bases. The separate relief
// models cast small contact patches, painted directly into that atlas.
function modelPaint(W){
  const r=rng(801);
  W.art('diorama',768,576,g=>{
    for(let i=0;i<3;i++){
      g.save();g.translate(384,96+192*i);g.scale(768/2.28,192/.95);
      g.fillStyle=i===1?'#87ad70':'#4d9fb4';g.fillRect(-1.14,-.475,2.28,.95);
      for(let k=0;k<680;k++){
        g.fillStyle=k%2?'#f9f6df41':'#19312d30';
        g.fillRect(r()*2.28-1.14,r()*.95-.475,r()*(i===1?.016:.065),.005);
      }
      if(i===1){
        g.fillStyle='#e2ca9e';g.fillRect(-.081,-.46,.162,.92);g.fillRect(-1.1,-.082,2.2,.094);
        g.fillStyle='#6d9580';g.fillRect(.085,-.412,.981,.277);
        g.fillStyle='#55a0ae';g.fillRect(.094,-.403,.964,.259);
        for(let j=0;j<89;j++){
          g.fillStyle='#e2efde43';g.fillRect(.107+.88*r(),-.397+.236*r(),.012+r()*.04,.005);
        }
        for(let j=-3;j<=3;j++)for(const v of [.186,-.255]){
          if(!j||j>0&&v<0)continue;
          halo(g,j*.298+.012,v+.018,.224,.213,'#212c19d9');
        }
      }else if(i===0){
        g.fillStyle='#0b253130';g.fillRect(-1.086,-.096,2.201,.255);
        for(const s of [-1,1])halo(g,s*.912,.021,.397,.719,'#29634693');
      }else{
        railwayPaint(g,halo,rng(411));
      }
      g.restore();
    }
  });
}

function displayCase(W,b,i,x,z){
  const steel='#b2b7af';
  b(x,.012,z,2.185,.074,.866,ink);
  b(x,.086,z,2.231,.664,.881,'#e3e1de');
  b(x,.751,z,2.323,.051,.982,navy);
  b(x,.804,z,2.281,.052,.95,i===1?'#91b770':i===2?'#adad98':'#4d9bb3');
  W.plane('diorama',x,.857,z,2.28,.95,'#ffffff',uv(1,192*i+1,766,190,768,576));
  b(x,.373,z-.451,1.196,.272,.039,alloy,'metal');
  W.panel('prizes',x,.404,z-.474,1.128,.209,pi,'#ffffff',uv(465,241+i*80,430,78,896,480));
  for(const s of [-1,1]){
    b(x,.852,z+.472*s,2.309,.018,.027,alloy,'metal');
    b(x+1.142*s,.852,z,.018,.02,.966,alloy,'metal');
    for(const t of [-1,1])b(x+1.116*s,.86,z+t*.447,.025,.682,.023,alloy,'metal');
    b(x,1.533,z+.443*s,2.251,.023,.024,alloy,'metal');
    b(x+1.117*s,1.532,z,.022,.023,.899,alloy,'metal');
  }
  W.panel('clear',x,.866,z-.45,2.21,.668,pi,'#d8e9eb');
  W.plane('clear',x,1.55,z,2.231,.891,'#d4e2e4');
  for(const s of [-1,1]){
    W.panel('clear',x+s*1.13,.869,z,.889,.658,s*pi/2,'#c1dce0');
    for(const t of [-1,1]){
      const X=x+s*1.115,Z=z+t*.45;
      b(X,.851,Z,.059,.064,.057,steel,'metal');
      b(X,1.502,Z,.038,.046,.043,steel,'metal');
    }
    b(x+s*.93,.183,z-.452,.012,.422,.018,alloy,'metal');
    b(x+s*.542,.404,z-.481,.012,.014,.011,steel,'metal');
    b(x+s*.542,.589,z-.481,.012,.014,.011,steel,'metal');
    W.box('glow',x,1.527,z+.445*s,2.138,.008,.017,'#fff7d8');
  }
  W.box('plain',x,.144,z-.442,2.227,.017,.008,'#b5ad9b');
}

function bambooBridge(W,b){
  const x=0,z=0,y=.856,oak='#af623e';
  displayCase(W,b,0,x,z);
  const bamboo='#c79050',honey='#e1b97c';
  const span=(x,h,v,X,H,V,t,c)=>W.beam('plain',W.V(x,y+h,z+v),W.V(X,y+H,z+V),t,t,c,true);
  for(const s of [-1,1]){
    b(x+s*.942,y,z,.348,.127,.891,'#9eaf79');
    b(x+s*.903,y+.087,z,.126,.154,.411,'#a27959');
    const v=.16*s;
    span(x-.917,.166,v,x+.917,.166,v,.021,bamboo);
    span(x-.72,.418,v,x+.72,.418,v,.021,bamboo);
    for(let i=0;i<10;i++){
      const a=x-.9+i*.18,h=i%2?.418:.166;
      span(a,h,v,a+.18,.584-h,v,.022,honey);
      if(s===1)span(a,h,v,a,h,-v,.014,bamboo);
      W.cyl('plain',a,y+h-.019,z+v,.019,.045,oakBrown,7);
    }
  }
  for(let i=0;i<31;i++)b(x-.916+.061*i,y+.151,z,.056,.016,.333,i%3?honey:bamboo);
  for(let i=0;i<5;i++){
    const u=x-.72+i*.36;
    span(u,.418,-.16,u+.18,.166,.16,.01,honey);
    span(u,.418,.16,u+.18,.166,-.16,.01,honey);
  }
  for(let i=1;i<=9;i+=2){
    const u=-.9+i*.18;
    for(let j=-1;j<=1;j++)b(u+j*.014,y+.401,z,.007,.034,.033,oak);
  }
  // This first model now runs along the west wall. Turn the case and
  // its lighting together before drawing the rest of the room.
  W.turn(0,0);
  W.turn(bridgeX,bridgeZ,true);
}

function displays(W,b){
  const z=5.296,y=.856;
  modelPaint(W);
  bambooBridge(W,b);
  displayCase(W,b,1,village,z);
  displayCase(W,b,2,2.701,z);
  const steel='#b2b7af',pale='#d5d5cf';
  // A narrow footbridge and trees beside the miniature canal.
  for(let j=0;j<11;j++)b(village+.556,y+.016,z-.419+j*.029,.096,.016,.026,'#cba076');
  for(const s of [-1,1]){
    b(village+.556+s*.047,y+.064,z-.274,.009,.009,.307,white);
    for(let j=0;j<5;j++)b(village+.556+s*.047,y+.016,z-.416+j*.071,.007,.054,.008,pale);
  }
  for(let j=0;j<16;j++){
    const X=village-1.036+j*.137;
    b(X,y+.01,z-.042,.061,.003,.007,white);
    if(j%3===0){
      W.cyl('metal',X,y+.01,z+.037,.005,.091,steel,5,.005,0);
      W.cyl('glow',X,y+.101,z+.037,.012,.014,'#fffbc9',6);
    }
  }
  const r=rng(527);
  // Terracotta-roofed blocks and a small courtyard overlooking a canal.
  for(let i=-3;i<=3;i++)for(const v of [.186,-.255]){
    if(i===0||i>0&&v<0)continue;
    const X=village+i*.298,h=.146+r()*.169;
    b(X,y+.007,z+v,.225,h,.219,i%2?'#ead2a1':'#f3e2be');
    b(X,y+h,z+v,.239,.019,.23,'#a4563d');
    for(const d of [-1,1]){
      W.box('plain',X+.059*d,y+h+.034,z+v,.134,.008,.238,d>0?'#a1533a':'#c97043',0,0,-.346*d);
      // Keep the raised terracotta stripes and small inset panes as
      // single faces. Their backs are buried in the roofs and walls.
      for(let t=-3;t<=3;t++){
        const face=(u,k)=>[X+d*(.06+u*.062),y+h+.047-u*.0224,z+v+t*.033+k*.003];
        W.buf('plain').quad(face(-1,-1),face(1,-1),face(1,1),face(-1,1),
          [.339*d,.941,0],uv(0,0,1,1,1,1),W.lin('#cb7751'));
      }
    }
    for(const s of [-1,1]){
      for(let j=.053;j<h-.019;j+=.059){
        for(let k=-1;k<=1;k++)W.panel('plain',X+k*.061,y+j,z+v+s*.111,.032,.032,s<0?pi:0,navy);
      }
      W.panel('plain',X+s*.114,y+.043,z+v,.053,.065,s*pi/2,shale);
    }
  }
  for(let j=0;j<26;j++){
    const u=village-1.018+2.036*r(),v=j%2?.376:-.105;
    const h=.064+.041*r();
    W.cyl('plain',u,y+.002,z+v,.009,h,oakBrown,6,.009,0);
    W.cyl('plain',u,y+h*.64,z+v,.042,h, j%3?'#527f49':'#638853',7,.009);
  }
}
const oakBrown='#815238';

export function makeScience(W){
  const b=(x,y,z,w,h,d,c,m='plain',a=0)=>W.box(m,x,y,z,w,h,d,c,a);
  W.mats.clear=new MeshPhongMaterial({
    side:DoubleSide,forceSinglePass:true,transparent:true,opacity:.055,
    depthWrite:false,vertexColors:true,shininess:48,specular:0x545d66
  });
  plaques(W);
  displays(W,b);
  switches(W,doorX-doorHalf-.42,back,pi,3,{top:height});
  shell(W,b);
  sideBoards(W,b);
  facade(W,b);
  cabinets(W,b);
  lab(W,b);
  scienceWorkshop(W);
  // The railway captions use the workshop's project sheet atlas.
  westernRailway(W,2.701,.857,5.296,rng(265));
}
