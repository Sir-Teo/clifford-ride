// Recreation Center Gymnasium. The school gallery faces the performance
// platform. Sister-school event photos show the opposite end. See
// docs/school-arena.md for the different gymnasia and estimated dimensions.
import {firePoint} from './school-details.js';
import {courtKit,courtLines,goal} from './school-gym.js';

import {seats,audienceShadows} from './school-assembly.js';

// The timber court and the alumni stage meet at the same apron.
export const apronOffset=35.2;
export const arenaViews=[
  [6.62,1.42,10.16,355,4,43],
  [0,2.35,-17.53,180,1,42],
  [10.48,1.61,6.12,158,14,54],
  [9.34,1.56,1.76,288,7,60],
  [-13.75,1.79,8.64,34,6,57]
];
const courts=[-8.5,10.5],bays=[-13,-3.5,6,15.5];
const plaster='#e1e0db',cream='#e1d1b9',iron='#39393e',silver='#9ea4a6';
const stacks=[-16.1,-15.38,-14.66,-12.04,-11.38,-10.72,-6.04,-5.34,-4.64,
  -3.95,-3.25,2.5,3.22,3.94,4.66,5.38,13.4,14.12,14.84];

function boards(g,w,h){
  g.scale(w/36,h/40);g.translate(18,18);
  let seed=5773;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle='#c9a578';g.fillRect(-18,-18,36,40);
  for(let j=0;j<240;j++){
    const z=-18+j/6;
    for(let x=-20;x<18;){
      const length=1.1+rand()*2.7;
      g.fillStyle=rand()>.45?'#fff6da27':'#53281112';
      g.fillRect(x,z,length,1/6);
      g.fillStyle='#36180655';
      g.fillRect(x,z,length,.009);g.fillRect(x,z,.01,1/6);
      for(let k=0;k<6;k++){
        g.fillStyle=k%2?'#683c2419':'#ffecbe44';
        g.fillRect(x+rand()*length*.4,z+rand()*.15,length*rand()*.6,.014);
      }
      x+=length;
    }
  }
  const light=(x,z,a,b,tone)=>{
    g.save();g.translate(x,z);g.scale(a,b);
    const c=g.createRadialGradient(0,0,0,0,0,1);
    c.addColorStop(0,tone);c.addColorStop(1,'#0000');
    g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
  };
  for(const z of bays){
    light(-16,z,15,4.5,'#e0f3ff91');
    light(-16,z,9,2.6,'#f5fdff99');
  }
  // The stage apron and its recesses reflect faintly in the lacquer.
  light(0,-17.84,21,7.43,'#46426492');
  for(const s of [-1,1]){
    for(const x of [9.28,11.83])light(s*x,-17.91,.65,1.79,'#271e2862');
    for(const x of [3.5,10.5])light(s*x,-16.95,4,4,'#eee4ff2e');
  }
  for(const x of [-18,18])light(x,2,2,32,'#1d1a17b5');
  for(const z of [-18,22])light(0,z,27,2,'#231708b2');
  for(const z of courts)for(const s of [-1,1]){
    light(s*15.56,z,2.4,1.1,'#130f099e');
    light(s*15.56,z,1.58,.82,'#21160df0');
  }
  for(const z of stacks)light(17.1,z,.78,.57,'#1f1622a8');
  for(const s of [-1,1]){
    light(s*5.25,21.6,1.25,6.6,'#fffceeaa');
    for(const a of [-1,1])light(s*5.25+a*.48,21,.51,5.38,'#fffbeb77');
  }
  light(.88,21.48,1.05,.63,'#221a17cd');
  for(const s of [-1,1])light(s*13.59,21.52,1.15,.67,'#2c201db5');
  for(let j=0;j<8;j++)for(const x of lampPositions(j))
    light(x,j*5-15.5,3.66,4,'#fff6df43');
  g.save();g.translate(0,-apronOffset);audienceShadows(g);g.restore();
}

function score(g,w,h){
  g.save();g.scale(w/384,h/192);
  g.fillStyle='#161a30';g.fillRect(0,0,384,144);
  g.textAlign='center';g.fillStyle='#c2cbde';
  g.font='bold 15px sans-serif';
  for(const [x,t] of [[67,'主 队'],[192,'时 间'],[317,'客 队']])g.fillText(t,x,24);
  g.fillStyle='#df5347';g.font='bold 49px monospace';
  for(const x of [67,317])g.fillText('00',x,84);
  g.fillStyle='#e4b565';g.font='bold 31px monospace';g.fillText('00:00',192,68);
  g.fillStyle='#638da3';g.font='bold 11px sans-serif';g.fillText('第  1  节',192,102);
  for(const x of [38,284])for(let i=0;i<5;i++)g.fillRect(x+14*i,111,9,5);
  // Reuse the bottom quarter of this sheet for both red exit notices.
  g.restore();g.fillStyle='#fff7ed';g.fillRect(0,108,384,36);
  g.fillStyle='#a23230';g.font='bold 16px sans-serif';g.textAlign='center';
  for(const s of [-1,1]){
    const x=64+32*s;
    g.fillText(s<0?'← 出口':'出口 →',x,124,58);
    g.font='bold 12px sans-serif';g.fillText('E X I T',x,138);
    g.font='bold 16px sans-serif';
  }
  // Use the unprinted section beside the notices for the six pools of
  // light above the board. The upper eave shadows their leading edge.
  g.fillStyle='#928d89';g.fillRect(132,108,128,36);
  g.save();g.translate(196,112);g.scale(1.69,1.11);
  const beam=g.createRadialGradient(0,0,0,0,0,34);
  beam.addColorStop(0,'#fafcff');beam.addColorStop(.48,'#b8c8d1');beam.addColorStop(1,'#d0d0cc00');
  g.fillStyle=beam;g.fillRect(-37,-3,74,31);g.restore();
  g.fillStyle='#514f52';g.fillRect(132,108,128,3);
  // The small blue notices in the corners are too distant to read.
  g.fillStyle='#233660';g.fillRect(270,108,34,36);
  g.fillStyle='#eae8dd';
  for(let i=0;i<4;i++)g.fillRect(277,115+5*i,i===3?13:20,i?1:2);
}

function platform(W){
  const {box,cyl}=W;
  const frame='#e9d9bf',black='#191822';
  box('plain',0,0,-20.21,17.04,1.018,4.12,black);
  box('plain',0,0,-23.92,36,10.04,.16,black);
  box('plain',0,7.63,-19.93,36,2.41,3.4,frame);
  box('plain',0,7.57,-20.22,1.72,.065,2.6,black);
  box('plain',0,6.61,-21.74,26,1.7,.46,black);
  for(const s of [-1,1]){
    box('plain',10.86*s,0,-21.04,4.79,1.22,6,cream);
    box('plain',10.86*s,1.22,-21.04,4.79,.056,6,'#795441');
    box('plain',10.86*s,1.24,-22.06,4.79,5.55,.36,'#100e18');
    box('plain',15.57*s,0,-21.14,4.86,9.1,5.85,frame);
    box('plain',13.17*s,1.24,-20.74,.17,6.4,4.39,'#c8b79d');
    for(let j=0;j<15;j++){
      const c=['#14121a','#221e28','#2c222d'][j%3];
      box('plain',s*(10.83+j*.153),1.275,-21.46+.04*Math.cos(j*2),.16,6.1,.29,c);
    }
    box('plain',s*15.13,4.01,-18.185,1.51,2.74,.098,'#9d8e80');
    box('metal',s*15.13,4.09,-18.128,1.39,2.58,.063,black);
    box('plain',s*15.13,0,-18.14,1.61,2.84,.20,'#ab9986');
    box('plain',s*15.13,0,-18.026,1.44,2.73,.053,'#abaeae');
    box('metal',s*15.56,1.17,-17.969,.23,.043,.084,iron);
    for(const x of [9.28,11.83]){
      const w=x>10?1.25:.64;
      box('metal',s*x,.094,-18.016,w,.751,.066,'#7c756b');
      box('plain',s*x,.12,-17.977,w-.063,.7,.026,black);
      for(let k=0;k<6;k++)box('metal',s*x,.18+k*.107,-17.964,w-.078,.017,.024,iron);
    }
  }
  // Recessed vents and a shallow sill on the two end doors.
  for(const s of [-1,1]){
    box('metal',s*15.13,.031,-18.068,1.62,.055,.229,silver);
    for(const k of [-1,1])box('metal',s*15.13+k*.52,4.16,-18.091,.023,2.41,.027,iron);
    for(let i=0;i<6;i++)box('metal',s*15.13,4.297+i*.432,-18.09,1.054,.023,.03,iron);
  }
  // Traverse, pelmet and a line of individually aimed stage lamps.
  box('plain',0,8.51,-16.28,35.78,.92,.52,'#ddd9cb');
  box('metal',0,8.46,-16.28,35.91,.063,.65,silver);
  box('metal',0,8.19,-15.34,26,.067,.079,iron);
  for(let j=-8;j<=8;j++){
    const x=j*1.55;
    if(j%4===0)box('metal',x,8.19,-15.34,.036,1.74,.046,iron);
    box('metal',x,7.82,-15.34,.054,.39,.072,iron);
    box('metal',x,7.59,-15.45,.197,.39,.455,'#211f25',.025*j,-.64);
    cyl('metal',x,7.455,-15.55,.099,.18,'#171920',8);
  }
}

// At 01:53 the cart stands alongside the two cones. Leave both lines
// from the doors and the centre of the return route unobstructed.
function equipment(W){
  const {box}=W;
  for(const s of [-1,1]){
    const x=.88+s*.492;
    box('metal',x,.108,21.455,.032,.793,.596,iron);
    for(const d of [-1,1])box('plain',x,.006,21.455+d*.234,.083,.122,.116,'#2b2926');
  }
  box('plain',.88,.182,21.455,.971,.561,.501,'#3a414b');
  for(const h of [.142,.704,.876])box('metal',.88,h,21.17,1.014,.035,.038,silver);
  for(let j=-4;j<=4;j++)W.panel('plain',.88+j*.102,.16,21.15,.015,.564,Math.PI,'#191d26');
  for(const s of [-1,1]){
    // The 2023 court photograph resolves the two-colour bins near the
    // corners and the separate teal door beyond each group.
    const u=s*15.8;
    box('plain',u,.017,21.833,1.318,2.401,.192,'#938979');
    box('metal',u,.024,21.736,1.164,2.315,.104,'#24746d');
    box('metal',u-s*.42,.976,21.642,.039,.378,.071,silver);
    W.panel('plain',u,.035,21.677,1.136,.177,Math.PI,'#a6acac');
    for(const a of [-1,1]){
      const x=(13.59+.25*a)*s;
      box('plain',x,.017,21.54,.459,.623,.494,a>0?'#476169':'#245785');
      box('plain',x,.626,21.54,.478,.068,.52,iron);
      W.panel('plain',x,.279,21.286,.254,.153,Math.PI,'#e4e4df');
      W.panel('plain',x,.496,21.286,.318,.089,Math.PI,'#181d26');
    }
    W.panel('score',s*14.85,1.53,21.896,.357,.431,Math.PI,'#ffffff',
      [[.71,.009],[.785,.009],[.785,.24],[.71,.24]]);
  }
}

function rearWall(W){
  const {box}=W;
  // The pan at 01:53.87 shows daylight through both sets of doors,
  // the scoreboard centred between them and orange cones off to one side.
  for(const [a,b] of [[-18,-6.47],[-4.03,4.03],[6.47,18]]){
    const x=(a+b)/2;
    box('plain',x,0,22.06,b-a,10,.12,plaster);
    box('plain',x,0,21.952,b-a,2.19,.096,cream);
    box('plain',x,0,21.88,b-a,.094,.071,'#9f9281');
    box('plain',x,2.189,21.949,b-a,.053,.136,'#f7f5e3');
  }
  W.art('score',384,144,score,true);
  equipment(W);
  for(const x of [-1.914,-1.618]){
    box('plain',x,0,21.468,.27,.039,.27,'#cc5037');
    W.cyl('plain',x,.038,21.468,.116,.397,'#f67534',9,.026);
    W.cyl('plain',x,.237,21.468,.076,.056,'#fff4da',9,.063);
  }
  box('plain',0,7.18,21.35,36,1.62,1.45,'#d8d7cc');
  box('plain',0,7.132,20.625,35.94,.117,.142,'#d1c8b9');
  box('metal',0,4.54,21.857,4.87,1.91,.259,'#292833');
  W.panel('score',0,4.603,21.714,4.73,1.78,Math.PI,'#ffffff',[[0,.25],[1,.25],[1,1],[0,1]]);
  for(const s of [-1,1]){
    const x=s*5.25;
    box('plain',x,2.61,22.06,2.44,7.39,.12,plaster);
    box('metal',x,2.56,21.94,2.585,.12,.42,iron);
    for(const a of [-1,1]){
      const u=x+1.164*a;
      box('metal',x+1.225*a,0,21.94,.115,2.56,.42,iron);
      for(const z of [20.711,21.81])box('metal',u,.015,z,.067,2.49,.061,iron);
      for(const y of [.041,1.055,2.431])box('metal',u,y,21.26,.068,.083,1.085,silver);
      box('metal',u-.053*a,1.057,21.265,.071,.059,.876,iron);
      // Small red notices flank both entrances in the film.
      box('plain',x+a*2.39,1.878,21.862,.613,.431,.042,'#f7f5ed');
      const atlasX=a<0?0:1/6;
      W.panel('score',x+a*2.39,1.905,21.835,.59,.374,Math.PI,'#ffffff',
        [[atlasX,0],[atlasX+1/6,0],[atlasX+1/6,.247],[atlasX,.247]]);
    }
    box('glow',x,2.76,21.765,.524,.189,.065,'#209567');
    box('glow',x,2.822,21.716,.269,.05,.048,'#c5ffe1');
    for(let j=0;j<3;j++){
      const lamp=s*(2.91+5.82*j);
      W.panel('score',lamp,7.249,20.616,5.82,1.55,Math.PI,'#ffffff',
        [[.35,.009],[.67,.009],[.67,.241],[.35,.241]]);
    }
  }
}

// The stage-right side of the court has high window grids over a rail,
// a shutter in the solid panel and a low glazed exit next to the stage.
function leftWall(W){
  const {box}=W;
  const mullion='#808b8c';
  // The ends of the stiles meet the sill and header. These beams run
  // vertically but keep both broad faces visible from the side aisle.
  const stile=(x,y,z,w,h,d,c)=>W.beam('metal',W.V(x,y,z),W.V(x,y+h,z),w,d,c,true);
  for(const z of bays){
    for(const [y,h,rows] of [[.39,2.27,3],[4.63,2.34,3],[8.5,.79,1]]){
      box('metal',-17.849,y-.08,z,.201,h+.16,5.34,mullion);
      box('gymWindow',-17.711,y,z,.086,h,5.2,'#ebf4f7');
      box('plain',-17.635,y-.088,z,.35,.087,5.42,plaster);
      // The upper sash in the 2026 window view has seven lights of
      // alternating width. The lower side window uses the same rhythm.
      for(const d of [-1.74,-1.16,-.3,.3,1.16,1.74])
        stile(-17.637,y,z+d,.057,h,.051,mullion);
      for(let j=1;j<rows;j++)box('metal',-17.61,y+j*h/rows,z,.083,.049,5.21,mullion,0,0,0,true);
    }
    // A broad blind descends to the head of each seven-light opening.
    // A strip of sky remains visible above the roller behind the duct.
    box('plain',-17.668,7.035,z,.108,1.426,5.21,'#c9c7bf');
    box('metal',-17.605,7.018,z,.051,.062,5.24,mullion,0,0,0,true);
    if(z===bays[0]){
      box('metal',-17.575,0,z,.161,2.67,2.04,'#766e64');
      box('gymWindow',-17.484,.05,z,.042,2.54,1.92,'#fbf5e9');
      stile(-17.433,.026,z,.071,2.54,.056,iron);
      for(let j=1;j<=3;j++)box('metal',-17.435,j*.659,z,.055,.054,1.95,iron,0,0,0,true);
      box('glow',-17.654,2.79,z,.099,.156,.51,'#279969');
    }else{
      for(let j=-6;j<=6;j++)stile(-17.386,.29,z+j*.403,.031,.95,.031,iron);
      box('metal',-17.386,1.23,z,.072,.06,5.16,iron);
      for(const s of [-1,1])for(const y of [.29,1.22])box('metal',-17.636,y,z+2.41*s,.54,.04,.04,iron);
      box('metal',-17.386,.292,z,.06,.04,5.16,iron);
    }
  }
  // The high four-light corner window is visible beyond the yellow mast.
  W.panel('gymWindow',-17.925,5.57,20.153,1.196,1.516,Math.PI/2);
  stile(-17.894,5.57,20.153,.042,1.516,.046,mullion);
  box('metal',-17.892,6.306,20.153,.061,.044,1.201,mullion,0,0,0,true);
  box('plain',-17.77,0,-8.25,.219,2.99,2.84,'#b89473');
  box('metal',-17.628,0,-8.25,.067,2.88,2.68,'#82898a');
  for(let i=0;i<28;i++)box('metal',-17.558,.07+i*.1,-8.25,.098,.033,2.672,silver,0,0,0,true);
}

function seat(W,z,i){
  const {box,beam,V}=W,x=17.1;
  const n=i%6===4?1:3+i%4,blue=n>1;
  const colour=blue?'#3252b5':'#f0e9da',lip=blue?'#284190':'#c0c1bf';
  for(const s of [-1,1])for(const t of [-1,1])
    beam('plain',V(x+s*.183,.004,z+.177*t),V(x+s*.213,.435,z+.193*t),.045,.046,colour,true);
  for(let j=0;j<n;j++){
    const h=.428+j*.074;
    box('plain',x-.005,h,z,.494,.051,.447,colour);
    W.panel('plain',x-.2545,h-.019,z,.432,.024,-Math.PI/2,lip);
  }
  // Only the upper back rises above the nested seats. A shallow crown
  // rounds the shoulders against the pale wall in the gallery photo.
  const h=.428+(n-1)*.074;
  const face=(a,b,c,d,n)=>W.buf('plain').quad(a,b,c,d,n,[[0,0],[1,0],[1,1],[0,1]],W.lin(colour));
  const p=(s,t,y,w)=>[x+.172+y*.09+s*.017,h+y,z+t*w];
  const base=(s,t)=>p(s,t,.045,.201),edge=(s,t)=>p(s,t,.344,.201),top=(s,t)=>p(s,t,.416,.112);
  face(top(-1,-1),top(-1,1),top(1,1),top(1,-1),[0,1,0]);
  for(const s of [-1,1]){
    const normal=[s*.996,-s*.09,0];
    face(base(s,s),base(s,-s),edge(s,-s),edge(s,s),normal);
    face(edge(s,s),edge(s,-s),top(s,-s),top(s,s),normal);
    face(edge(s,s),top(s,s),top(-s,s),edge(-s,s),[0,.778,.629*s]);
    box('plain',x+.188,h+.028,z+s*.211,.049,.316,.038,lip,0,0,-.09);
    box('plain',x+.12,.455,z+s*.205,.221,.063+n*.074,.039,colour);
  }
}

function walls(W){
  const {box}=W;
  W.art('gymWindow',128,128,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#e0f2ff');c.addColorStop(.64,'#f4fafa');c.addColorStop(1,'#dce5de');
    g.fillStyle=c;g.fillRect(0,0,w,h);
    for(let i=0;i<155;i++){
      g.fillStyle=i%2?'#95b38e26':'#ffffff46';
      g.beginPath();g.arc(64+68*Math.sin(i*3.42),98+31*Math.sin(i),2+i%6,0,Math.PI*2);g.fill();
    }
  },true);
  for(const s of [-1,1]){
    box('plain',18.09*s,0,1.85,.18,10,41.02,plaster,0,0,0,true);
    box('plain',17.95*s,0,1.85,.1,2.27,41.02,cream,0,0,0,true);
    box('plain',17.886*s,0,1.85,.065,.086,41.02,'#a49483',0,0,0,true);
    for(const z of bays)for(const a of [-1,1]){
      box('plain',17.817*s,0,z+a*2.98,.53,9.2,.582,'#e9e8e4');
      box('plain',17.796*s,0,z+a*2.98,.594,2.254,.59,'#dfceb6');
    }
    if(s<0)continue;
    const z=-17.02;
    box('plain',17.793*s,0,z,.238,2.57,1.85,'#8e877f');
    for(const t of [-1,1]){
      box('metal',17.641*s,0,z+t*.44,.104,2.504,.85,'#266963');
      box('metal',17.548*s,1.09,z+t*.07,.103,.342,.037,silver);
      box('gymWindow',17.56*s,1.32,z+t*.43,.064,.97,.167,'#fffff9');
    }
    box('glow',17.644*s,2.61,z,.073,.168,.56,'#2a815a');
  }
  // Wide pale acoustic panels are faintly jointed above the crash strip.
  for(let j=0;j<6;j++){
    const y=2.29+j*.969;
    if(j)W.panel('plain',0,y,21.9885,35.96,.016,Math.PI,'#bbb9b5');
    for(const s of [-1,1])W.panel('plain',s*17.986,y,1.95,39.96,.016,-s*Math.PI/2,'#bbb9b5');
  }
  for(let j=-9;j<=9;j++){
    const h=Math.abs(j)===3?2.68:2.24;
    W.panel('plain',j*1.88,h,21.9895,.021,7.62-h,Math.PI,'#c7c6c1');
    for(const s of [-1,1])W.panel('plain',s*17.987,2.3,j*1.91+1.91,.023,5.87,-s*Math.PI/2,'#c7c6c1');
  }
  leftWall(W);
  for(const s of [-1,1])for(const z of bays){
    // The pass behind the yellow hoop at 01:55.75 shows black cabinets
    // tipped towards the court on both the solid and glazed walls.
    box('metal',s*17.743,3.51,z,.49,.082,.168,iron);
    box('metal',s*17.39,3.23,z,.415,.715,.523,'#171922',0,0,s*.207);
    box('plain',s*17.18,3.219,z,.018,.651,.476,'#2a2b30',0,0,s*.207);
    box('metal',s*17.23,3.222,z,.031,.027,.089,silver);
  }
  for(const z of [1.96,11.48]){
    W.panel('score',-17.959,2.42,z,.59,.37,Math.PI/2,'#ffffff',[[0,0],[1/6,0],[1/6,.247],[0,.247]]);
  }
  // Inferred. Cylinders and alarm beside the double doors.
  firePoint(W,17.9,-8.4,-Math.PI/2);
  stacks.forEach((z,i)=>seat(W,z,i));
}

function lampPositions(row){
  return row===7?[-14.55,-8.73,-2.91,2.91,8.73,14.55]:[-13.8,-9.2,-4.6,0,4.6,9.2,13.8];
}

// Shallow square coffers, suspended high bays and paired ducts with
// round outlets distinguish this ceiling from the badminton lattice.
function ceiling(W){
  const {box,cyl}=W;
  box('plain',0,9.93,0,36,.128,45,'#565258');
  for(let i=-4;i<=4;i++)box('plain',i*4.32,9.14,0,.345,.799,44.12,'#777174',0,0,0,true);
  for(let i=-5;i<=5;i++){
    box('plain',0,9.23,i*4.27,.256,.682,36,'#726e70',Math.PI/2,0,0,true);
    box('metal',0,8.984,i*4.27,34.78,.049,.086,silver);
  }
  for(const s of [-1,1]){
    box('metal',s*16.43,7.85,1.7,1.38,.817,40.62,'#534f52',0,0,0,true);
    box('metal',s*15.741,7.817,1.7,.096,.077,40.52,iron);
    const b=W.buf('metal'),lip=W.lin('#cacbcc'),inner=W.lin('#e7e5db'),hole=W.lin('#151b21');
    for(let i=0;i<20;i++){
      const z=i*1.94-16.78;
      box('metal',s*16.431,7.818,z+.88,1.45,.894,.034,'#716f71',0,0,0,true);
      const hanger=h=>W.V(s*16.431,h,z+.88);
      W.beam('metal',hanger(8.68),hanger(9.941),.042,.057,iron,true);
      // Shade the flared bezel between the two radii. The circular lip
      // and dark recessed centre share the same twelve angular samples.
      const base=b.v(s*15.646,8.255,z,-s,0,0,0,0,...hole);
      for(let k=0;k<12;k++){
        const a=Math.PI*k/6;
        const v=(r,f,c)=>b.v(s*(15.741-f),8.255+r*Math.cos(a),z+r*Math.sin(a),-s,0,0,0,0,...c);
        v(.237,.004,lip);v(.136,.132,inner);v(.136,.132,hole);
      }
      for(let k=0;k<12;k++){
        const p=base+1+k*3,q=base+1+(k+1)%12*3;
        b.tri(p,q,q+1,p,q+1,p+1,p+2,q+2,base);
      }
    }
  }
  for(let j=0;j<8;j++)for(const x of lampPositions(j)){
    const z=j*5-15.5,rise=j===7?.38:0;
    // The stem, collar and reflector overlap. The front of the lamp
    // is the only cap visible from the court.
    cyl('metal',x,8.667+rise,z,.017,1.27-rise,iron,4,.017,0);
    cyl('metal',x,8.481+rise,z,.09,.212,iron,6,.09,0);
    cyl('metal',x,8.318+rise,z,.221,.185,silver,9,.072,0);
    cyl('glow',x,8.287+rise,z,.211,.036,'#fff9e5',9,.221,1);
  }
}

export function makeArena(W){
  W.mats.chairs=W.mats.plain.clone();
  W.mats.chairs.name='chairs';
  seats(W,'chairs',apronOffset);
  courtKit(W);
  W.art('surface',W.compact?512:768,W.compact?576:864,boards);
  W.plane('surface',0,0,1.85,36,40.38);
  for(const z of courts){
    courtLines(W,z);
    for(const s of [-1,1])goal(W,s,z,'yellow');
  }
  platform(W);
  rearWall(W);
  walls(W);
  ceiling(W);
}
