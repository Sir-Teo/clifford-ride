// The founding assembly in the supplied low-angle photograph. This is an
// event set at the east end of the 1F timber court.
import {DoubleSide,Euler} from './lib/three.module.min.js';

const pi=Math.PI,uv=[[0,0],[1,0],[1,1],[0,1]];
const red='#ff292e',ink='#141424',blue='#103b9c';
const rect=(g,c,...p)=>{g.fillStyle=c;g.fillRect(...p)};

function assemblyScreen(g,w,h,r){
  g.scale(w/1920,h/800);
  const sky=g.createLinearGradient(0,0,0,800);
  sky.addColorStop(0,'#535dec');sky.addColorStop(.56,'#7884ff');sky.addColorStop(1,'#96a7ff');
  rect(g,sky,0,0,1920,800);
  // Watercolour canopy, swifts and a small stack of books.
  for(let i=0;i<1050;i++){
    const x=1290+660*r(),u=(x-1290)/660,y=(35+172*u*u*u+13*Math.sin(u*16))*r()-21;
    g.fillStyle=['#013037ac','#008050b9','#00b771a4','#006d4896','#001921aa'][i%5];
    g.beginPath();g.ellipse(x,y,6+20*r(),5+10*r(),r()*pi,0,2*pi);g.fill();
  }
  for(let i=0;i<13;i++){
    const x=12+18*i+15*r(),y=441-91*x/258+58*r(),s=5+21*r();
    g.strokeStyle='#2f416e';g.lineWidth=s*.145;g.beginPath();
    g.moveTo(x-s,y-s*.3);g.quadraticCurveTo(x-s*.32,y-s*.38,x,y+s*.2);
    g.quadraticCurveTo(x+s*.46,y-s*.46,x+s,y-s*.26);g.stroke();
  }
  for(let i=0;i<5;i++){
    g.save();g.translate(217+44*r(),737-i*61);g.rotate(-.018-.12*r());
    g.fillStyle=i%2?'#7f95d3':'#aebce9';
    g.beginPath();g.moveTo(-330,0);g.lineTo(0,0);g.lineTo(89,40);g.lineTo(-335,45);g.fill();
    rect(g,'#3c3d65',-330,0,330,60);rect(g,'#c6cdef',-330,5,327,49);
    for(const u of [-175,-99]){
      g.strokeStyle='#515280';g.lineWidth=2;g.beginPath();g.moveTo(u,3);
      g.quadraticCurveTo(u-12,27,u,55);g.stroke();
    }
    g.transform(1,.67,0,1,0,0);
    rect(g,'#404975',0,0,100,60);rect(g,'#e0e6fb',4,4,96,51);
    for(let j=1;j<5;j++)rect(g,'#8998bd',6,j*11,95,2);
    g.restore();
  }
  // Photo 4. A scalloped border surrounds the CS monogram, open pages
  // and pale ribbon. Paint on the existing screen at either resolution.
  g.save();g.translate(960,199);g.scale(1.42,.972);g.textAlign='center';
  const seal='#001aa8',paper='#6fa1f5';
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    g.fillStyle=seal;g.beginPath();g.arc(80*Math.sin(a),80*Math.cos(a),81,0,pi*2);g.fill();
  }
  g.fillStyle=paper;g.beginPath();g.arc(0,0,111,0,pi*2);g.fill();
  const name='CLIFFORD SCHOOL';
  g.fillStyle='#b6e2ff';g.font='bold 23px Georgia,serif';
  for(let i=0;i<name.length;i++){
    g.save();g.rotate((i-7)*.252);g.fillText(name[i],0,-121);g.restore();
  }
  g.fillStyle=seal;g.font='900 167px Impact,"Arial Black",sans-serif';
  g.fillText('C',-33,55,62);g.fillText('S',33,55,62);
  for(const d of [-1,1]){
    g.save();g.scale(d,1);
    for(let i=0;i<5;i++){
      // The leaves of the book fan out from one central spine.
      g.fillStyle=paper;g.beginPath();g.moveTo(0,22+i*3);
      g.quadraticCurveTo(29,-28+14*i,55+10*i,-45+17*i);
      g.lineTo(57+10*i,-28+17*i);g.lineTo(0,34+i*3);g.fill();
      g.fillStyle=seal;g.beginPath();g.moveTo(0,26+3*i);
      g.quadraticCurveTo(29,-17+12*i,53+9*i,-38+17*i);
      g.lineTo(53+9*i,-28+17*i);g.quadraticCurveTo(32,-5+11*i,0,34+i*3);g.fill();
    }
    g.restore();
  }
  g.scale(.94,1);g.strokeStyle=blue;g.lineWidth=5;g.fillStyle='#83c1f8';
  g.beginPath();g.moveTo(-181,118);g.quadraticCurveTo(0,63,181,118);
  g.lineTo(170,133);g.lineTo(181,157);g.quadraticCurveTo(0,105,-181,157);
  g.lineTo(-168,134);g.closePath();g.fill();g.stroke();
  g.fillStyle=blue;g.font='bold 27px serif';
  for(const d of [-1,1]){
    g.save();g.scale(d,1);g.fillStyle='#a0c7fc';g.beginPath();
    g.moveTo(124,105);g.lineTo(172,118);g.lineTo(138,125);g.lineTo(146,139);
    g.lineTo(112,132);g.closePath();g.fill();g.stroke();g.restore();
  }
  for(let i=0;i<4;i++){
    const u=i-1.5;g.save();g.translate(57*u,121+4*u*u);
    g.rotate(.111*u);g.fillText('祈福学校'[i],0,0);g.restore();
  }
  g.restore();
  g.textAlign='center';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#222954';
  const title='校友会成立大会';
  g.font='bold 133px "Kaiti SC","STKaiti","KaiTi",serif';
  for(let i=0;i<7;i++){
    const x=960+(i-3)*177;
    const fill=g.createLinearGradient(0,2,0,-116);
    for(let j=0;j<=5;j++)fill.addColorStop(j/5,'hsl('+([349,350,4,29,126,157,207][i]+j*[20,20,31,20,15,12,7][i])+',99%,47%)');
    g.save();g.translate(x,476);g.scale(1.21,.96);g.transform(1,0,-.14,1,0,0);g.rotate(.103*Math.sin(i*3.71));
    g.strokeText(title[i],0,0);g.fillStyle=fill;g.fillText(title[i],0,0);g.restore();
  }
  g.font='bold 40px Georgia,serif';
  const line=g.createLinearGradient(380,0,1540,0);
  for(const [k,c] of [[0,'#df3961'],[.33,'#ae7d48'],[.55,'#05a99a'],[1,blue]])line.addColorStop(k,c);
  g.fillStyle=line;g.fillText('The Founding Assembly of Alumni Association',960,555,1200);
  g.fillStyle=blue;g.font='bold 39px serif';g.fillText('祈 福 英 语 实 验 学 校',960,625);
  // Small red and violet handprints on the artwork behind the table.
  for(const [x,y,a,c] of [[68,735,-.73,'#d91b39'],[611,628,-.24,'#de147f'],
    [806,668,-.52,'#a3239b'],[1226,629,.46,'#9923a7']]){
    g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=c;g.fillStyle=c;
    rect(g,c,-8,1,16,165);g.beginPath();g.ellipse(0,0,11,16,0,0,2*pi);g.fill();
    g.lineCap='round';g.lineWidth=4;
    for(let j=-2;j<=2;j++){
      g.beginPath();g.moveTo(4*j,-4);g.lineTo(j*7,-26+2*j*j);g.stroke();
    }
    g.restore();
  }
  for(let i=0;i<7;i++)rect(g,'#3645ab0b',240*i,0,2,800);
  for(let i=0;i<800;i+=3)rect(g,'#445bc50e',0,i,1920,1);
}

function art({art,panel,compact},r){
  art('alumni',compact?1248:1920,compact?520:800,(g,w,h)=>assemblyScreen(g,w,h,r),true);
  panel('alumni',0,.991,13.08,10.15,4.062);
  art('marquee',compact?2048:3072,compact?88:132,(g,w,h)=>{
    g.scale(w/2048,h/88);
    rect(g,'#16121f',0,0,2048,88);
    g.font='bold 53px Arial,sans-serif';g.fillStyle=red;g.shadowColor='#ff1037';g.shadowBlur=3;
    g.save();g.scale(1.039,1);
    g.fillText('祈福英语实验学校校友会成立大会   The Founding Assembly of Clifford School Alumni Association',-98,68,2286);
    g.restore();g.shadowBlur=0;
    for(let j=0;j<88;j+=3)rect(g,'#09010e3a',0,j,2048,.64);
    for(let i=0;i<2048;i+=3)rect(g,'#09010e3a',i,0,.62,88);
  },true);
  panel('marquee',0,5.85,15.573,17,.708);
  art('placard',192,80,g=>{
    rect(g,'#b97185',0,0,192,80);rect(g,'#ffdee2',3,3,186,74);
    rect(g,'#fff0e3',3,2,186,5);rect(g,'#d6909c',8,71,176,2);
    g.textAlign='center';g.fillStyle='#84243a';g.font='bold 30px sans-serif';g.fillText('校友代表',96,37);
    g.font='bold 23px Georgia,serif';g.fillText('Alumni',96,64);
  },true);
}

// Folded velvet seen from below. The pleats vary along the bottom
// edge and their ridges catch the cool spill from the screen.
function drape({buf,lin,compact},r,z,y,w,h,n,palette,depth){
  const cloth=buf('glow'),tints=palette.map(lin);
  // The fold crosses its centre twice per repeat. Join the two nearly
  // straight faces here on mobile, keeping every ridge and trough.
  if(compact)for(const i of [1,4])tints[i]=tints[i].map((v,k)=>(v+tints[i-1][k])*.5);
  const gleam=lin(y>5.5?'#ffe4bd':'#ffeea5');
  const green=y>4&&y<5.5;
  const strips=n*6;
  let prev;
  for(let i=0;i<=strips;i++){
    const a=i*pi/3,x=(i/strips-.5)*w+depth*.37*Math.sin(a*.37),d=depth*(Math.sin(a)+.25*Math.sin(a*.24));
    const hem=y+depth*(.36*Math.sin(a*.73)+.23*Math.cos(.14*a));
    const drift=(y<1?1.44:.41)*depth*Math.cos(.19*a);
    const next=[[x+drift,hem,z+d*1.21],[x,y+h,z+d]];
    if(i){
      // Individual bunches pick up pools of light across the valance.
      const pool=.5+.5*Math.sin(x*3.32+.42*Math.cos(4*x));
      const bright=(.65+.35*r())*(green?.43+1.29*pool:.83+.47*pool);
      if(compact&&i<strips&&i%3===0)continue;
      cloth.quad(prev[0],next[0],next[1],prev[1],[0,0,1],uv,tints[i%6],undefined,
        green?[bright,bright,bright*.39,bright*.4]:[bright*.63,bright*.62,bright,bright]);
      // A few vertical slits in each gathered valance pick up the
      // warm house lights above the screen in Photo 4.
      if(y>4&&i%6===2&&Math.abs(Math.sin(1.53*x+.65*y))<.25){
        const p=(edge,t)=>edge[0].map((v,k)=>v+t*(edge[1][k]-v)+(k===2?.003:0));
        const lo=y>5.5?.16:.66,hi=lo+(y>5.5?.57:.072)*bright;
        cloth.quad(p(prev,lo),p(next,lo),p(next,hi),p(prev,hi),[0,0,1],uv,gleam,undefined,
          [.14,.08,1.02*bright,1.33*bright]);
      }
    }
    prev=next;
  }
}

const chairX=[1.643,2.205,2.767,3.329,3.891,4.453,5.015];
export const chairZ=[21.884,22.808,23.732,24.656,25.58,26.504];
// The reflected red lip sits above the screen. Ground reflections
// and contact shadows are painted into the actual playing surface.
export function audienceShadows(g){
  const wash=(x,z,w,d,c)=>{
    g.save();g.translate(x,z);g.scale(w,d);
    const l=g.createRadialGradient(0,0,0,0,0,1);
    l.addColorStop(0,c);l.addColorStop(1,'#0000');rect(g,l,-1,-1,2,2);
    g.restore();
  };
  for(const s of [-1,1])for(const x of chairX)for(const z of chairZ)wash(s*x,z,.586,.489,'#100f20e6');
  wash(0,17,12.3,5,'#451f4dfa');wash(0,17.55,6.1,5.76,'#d7d6f846');
}
function reflections({buf,lin},r){
  const lip=buf('glow');
  for(let i=0;i<84;i++){
    const x=-8.4+i*.2;
    lip.quad([x,6.589,15.56],[x+.2,6.589,15.56],[x+.2,6.589,15.88],[x,6.589,15.88],
      [0,-1,0],uv,lin(r()<.4?'#a4463a':'#c03331'),undefined,[.34,.38,.99,.72]);
  }
}

// Blue moulded shells in the 2020 assembly photograph. Round the top
// rail around the handhold. Leave both side aisles and the centre clear.
export function seats({box,buf,lin,compact},material='plain',offset=0){
  const blue='#2146a5',lip='#183783',rim='#4e78ce';
  const shell=buf(material),face=lin(blue),edge=lin(lip);
  // Align the leg with local Z to omit its buried ends. Preserve the
  // existing splay and contact points on both sides of the aisle.
  const legs=[];
  for(const d of [-1,1])for(const t of [-1,1]){
    const e=new Euler(-.093*t-pi/2,-.079*d,0,'XYZ').reorder('YXZ');
    legs.push([.183*d,.176*t,e.y,e.x,e.z]);
  }
  const rail=lin(rim),shade=face.map(c=>c*.83);
  // Each strip links the rounded shoulders to the edge of the handhold.
  const top=[[0,.853,.765],[.071,.849,.764],[.121,.838,.753],[.158,.818,.706],[.194,.778,.706],[.209,.725,.706]];
  // The compact shell keeps the handhold and rounded outline with
  // three shoulder segments. Retain all four legs for aisle views.
  if(compact){top.splice(4,1);top.splice(1,1)}
  const end=top.length-1;
  // Share each pair of vertices with the next shoulder segment.
  const strip=(count,lo,hi,normal,colour,lower=colour)=>{
    for(let i=0;i<=count;i++){
      const k=shell.v(...lo(i),...normal,0,0,...lower);
      shell.v(...hi(i),...normal,0,0,...colour);
      if(i)shell.tri(k-2,k,k+1,k-2,k+1,k-1);
    }
  };
  for(const row of chairZ)for(const s of [-1,1])for(const u of chairX){
    const x=s*u,z=row-offset;
    // The dark edge is the seat itself, flush with the two sides.
    box(material,x,.411,z,.465,.049,.442,blue,0,0,0,true);
    for(const d of [-1,1]){
      const a=x-.2325*d,b=x+.2325*d,v=z+.221*d;
      shell.quad([a,.411,v],[b,.411,v],[b,.46,v],[a,.46,v],[0,0,d],uv,d>0?edge:face);
    }
    box(material,x,.439,z+.195,.42,.269,.036,blue,0,.092);
    shell.quad([x-.1625,.71,z+.1915],[x+.1625,.71,z+.1915],[x+.1625,.71,z+.2265],
      [x-.1625,.71,z+.2265],[0,1,0],uv,rail);
    for(const [a,b,ry,rx,rz] of legs)
      box(material,x+a,.189,z+b,.045,.044,.416,'#1e429e',ry,rx,rz,true);
    for(const d of [-1,1]){
      const p=(i,k,t)=>[x+d*top[i][0],top[i][k],z+.207+.092*(top[i][k]-.7)+t*.018];
      for(const t of [-1,1])strip(end,i=>p(i,2,t),i=>p(i,1,t),[0,-.09*t,.996*t],face,shade);
      strip(end,i=>p(i,1,-1),i=>p(i,1,1),[0,1,0],face);
      strip(compact?2:3,i=>p(i,2,-1),i=>p(i,2,1),[0,-1,0],edge);
      shell.quad(p(end,1,-1),p(end,2,-1),p(end,2,1),p(end,1,1),[d,0,0],uv,edge);
    }
  }
}

// At the far baseline only the rear and upper surfaces face the lens.
// The collision mask always comes from the full model above.
export function farSeats({panel,plane}){
  for(const s of [-1,1])for(const u of chairX)for(const z of chairZ){
    const x=s*u;
    const face=(u,y,v,w,h,c)=>panel('far',x+u,y,z+v,w,h,0,c);
    for(const d of [-1,1])for(const t of [-1,1])
      face(d*.187,0,t*.186,.044,.434,'#152e73');
    plane('far',x,.457,z,.465,.442,'#264cb4');
    face(0,.416,.221,.442,.297,'#2146a5');
    face(0,.759,.236,.31,.089,'#2146a5');
    for(const d of [-1,1])face(d*.156,.711,.228,.105,.098,'#2146a5');
  }
}

function wings(W){
  const b=(...a)=>W.box('plain',...a);
  for(const d of [-1,1]){
    // Warm reveals visible in the gaps between the gathered wings.
    b(d*6.903,1.026,13.169,3.217,5.565,.219,'#ab9467');
    b(d*8.347,1.026,14.484,.174,5.56,2.98,'#dcc08c');
    b(d*6.116,1.036,13.354,1.997,5.414,.097,'#101d1b');
    for(let j=0;j<3;j++){
      const x=d*(5.745+j*.989);
      for(let i=-4;i<=4;i++){
        const top=x+i*.121,hem=x+i*.049+.117*d;
        W.beam('plain',W.V(top,5.898,14.013+.044*Math.cos(i*2)),W.V(hem,2.161,14.242+.042*Math.cos(i*2)),
          .148,.116,['#110e1b','#211826','#312434'][Math.abs(i)%3]);
        b(hem,1.092,14.24+.038*Math.cos(i*2),.082,1.076,.126,i%2?'#17111c':'#231b29');
      }
      b(x+.117*d,2.087,14.255,.574,.065,.139,'#7c5d3b');
    }
  }
}

function proscenium(W,r){
  const {box,panel,cyl,buf,lin}=W,b=(...a)=>box('plain',...a);
  wings(W);
  b(0,0,14.95,16.9,1.068,4.25,'#1f1322');
  b(0,1.065,14.95,16.94,.027,4.29,'#54354a');
  b(0,1.058,17.121,16.98,.033,.046,'#a87990');
  b(0,.95,12.98,10.39,4.22,.15,ink);
  const velvet=['#271220','#642039','#94364c','#631731','#300d20','#1a0918'];
  drape(W,r,17.11,.008,16.9,1.056,151,velvet,.024);
  b(0,4.98,15.147,16.88,.943,.071,'#0c0d15');
  drape(W,r,15.282,4.743,16.89,.898,158,['#142728','#234035','#425952','#273f37','#172f2c','#101b1f'],.054);
  drape(W,r,15.389,5.59,16.88,.29,124,['#160b15','#311727','#4b2933','#210f1c','#170c18','#1c0f16'],.044);
  for(let i=-6;i<=6;i++){
    const x=(i-.38)*1.06;
    cyl('metal',x,4.703,15.115,.054,.124,'#1a1926',6,.068,1);
    cyl('metal',x,4.699,15.115,.04,.008,'#56505c',6,.04,1);
  }
  b(0,5.81,15.39,17,.782,.34,ink);
  // Red reflection on the lip, then the panelled soffit with its black inset.
  reflections(W,r);
  b(0,6.621,16.879,17,1.014,3.024,'#a9a78e');
  for(let i=-6;i<=6;i++)b(i*1.308,6.615,16.879,.006,.006,3.02,'#736c61');
  b(.37,6.59,16.89,1.63,.03,2.02,'#07101f');
  b(.082,6.581,16.001,.169,.013,.064,'#263043');
  // Two wedge monitors bracket the front plants.
  for(const d of [-1,1]){
    const x=d*4.35;
    b(x,1.097,16.569,.84,.363,.39,'#252637');
    panel('grille',x,1.113,16.364,.809,.315,pi);
    const rim=buf('plain');
    for(const t of [-1,1]){
      const u=x+.42*t,base=rim.nv;
      for(const [y,z] of [[1.097,16.764],[1.46,16.764],[1.097,17.043]])
        rim.v(u,y,z,t,0,0,0,0,...lin('#1a1d28'));
      rim.tri(base,base+1,base+2);
    }
    rim.quad([x-.42,1.097,17.043],[x+.42,1.097,17.043],[x+.42,1.46,16.764],[x-.42,1.46,16.764],
      [0,.61,.79],uv,lin('#363848'));
  }
}

function dais(W,r){
  const {box,cyl,buf,lin,beam,V}=W,b=(...a)=>box('plain',...a);
  const z=15.341;
  const card=buf('placard'),paper=lin('#fff'),fold=lin('#d9a9b9');
  const plastic=buf('plain'),spark=lin('#edf7ff'),wine=lin('#ae3542');
  b(0,1.094,z,8.362,.598,.655,'#330e27');
  b(0,1.686,z,8.411,.033,.69,'#c89ab2');
  drape(W,r,z+.349,1.103,8.369,.584,93,['#301125','#421934','#6a2040','#49162c','#321225','#240c1a'],.014);
  for(let i=-5;i<=5;i++){
    const x=i*.756;
    b(x,1.091,z-.583,.376,.37,.39,'#261629');
    b(x,1.456,z-.578,.526,.087,.468,'#46273e');
    b(x,1.5,z-.807,.526,.332,.101,'#1e1c2a');
    b(x,1.517,z-.749,.47,.294,.038,'#503147');
    b(x-.035,1.72,z+.02,.298,.009,.218,'#d9c7cf',.069*Math.sin(i*3.3));
    // Folded tent cards. Both sides display a role, never a name.
    for(const d of [-1,1]){
      const p=(s,h)=>[x+.133*s*d,1.719+.103*h,z+.229+.043*d*(1-h)];
      card.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),[0,.385,.923*d],uv,d>0?paper:fold);
    }
    const u=x-.205,t=z+.154;
    // Exposed rings only, with a red cap and the white paper wrap.
    cyl('plain',u,1.719,t,.035,.137,'#bad1e9',9,.035,0);
    cyl('plain',u,1.788,t,.036,.047,'#fff2ec',9,.036,0);
    cyl('plain',u,1.795,t,.037,.009,'#d43d54',9,.037,0);
    cyl('plain',u,1.856,t,.035,.03,'#e3ecfe',9,.016,0);
    cyl('plain',u,1.886,t,.018,.019,'#dc2133',9,.018,2);
    const streak=(a,y,w,h,c)=>{
      const p=(d,b)=>[u+d,b,t+Math.sqrt(.036**2-d*d)];
      plastic.quad(p(a,y),p(a+w,y),p(a+w,y+h),p(a,y+h),[0,0,1],uv,c);
    };
    streak(-.017,1.733,.005,.047,spark);streak(-.017,1.84,.005,.015,spark);
    streak(-.01,1.813,.023,.008,wine);
    const v=x+.221;
    b(v,1.719,z+.09,.115,.026,.091,ink);
    const bend=V(v,1.956,z+.071),tip=V(v-.107,2.031,z-.051);
    beam('metal',V(v,1.728,z+.082),bend,.012,.012,ink,true);
    beam('metal',bend,tip,.012,.012,ink,true);
    beam('metal',tip,tip.clone().lerp(bend,.31),.031,.033,'#212031');
    beam('glow',tip.clone().lerp(bend,.31),tip.clone().lerp(bend,.351),.019,.019,red,true);
  }
}

function plants({cyl,buf,lin,mats,compact},r){
  const sides=compact?7:10;
  mats.foliage=mats.glow.clone();
  mats.foliage.side=DoubleSide;
  const leaves=buf('foliage');
  const green=['#509635','#79a52f','#286e33','#89ae31','#276127','#609637'].map(lin);
  const earth=buf('plain'),brown=lin('#261e20');
  for(let i=0;i<23;i++){
    const x=potX(i),z=16.708+.075*r(),y=1.092;
    cyl('plain',x,y,z,.069,.081,'#543637',sides,.094,0);
    cyl('plain',x,y+.077,z,.1,.019,'#966f5e',sides,.1,2);
    // Flat soil inside the pot rim. Both are above the solid platform.
    const k0=earth.nv;
    for(let j=0;j<sides;j++){
      const a=j*2*pi/sides;
      earth.v(x+.087*Math.cos(a),y+.098,z+.087*Math.sin(a),0,1,0,0,0,...brown);
      if(j>=2)earth.tri(k0,k0+j,k0+j-1);
    }
    // Both sides of a blade meet at one ridge. Taller blades stand up
    // at the centre of the fan, shorter ones curl over the rim.
    for(let k=0;k<19;k++){
      const a=2.39996*k+1.72*i,c=Math.cos(a),s=Math.sin(a);
      const h=.178+r()*.163+.177*k/19+.044*Math.cos(i*1.8),spread=.227-.118*k/19+.08*r();
      const col=green[Math.floor(r()*green.length)],curl=.06+r()*.078;
      if(compact&&k%4===2)continue;
      const base=leaves.nv;
      for(let j=0;j<4;j++){
        const t=j/3,rad=spread*(.079+t*(.56+.42*t));
        const height=h*t+curl*Math.sin(2.45*t)-.063*t**4;
        const side=j===0||j===3?0:1;
        for(let d=-side;d<=side;d++){
          const w=(j===1?.034:.03)*d,shade=(.044+.85*t)*(d<0?.14:d>0?.44:1.43);
          leaves.v(x+rad*c-w*s,y+.091+height-.017*Math.abs(d),z+rad*s+w*c,0,1,0,0,0,
            col[0]*shade,col[1]*shade,col[2]*shade);
        }
      }
      for(const j of [1,2]){
        const m=base+j;
        leaves.tri(base,m,m+1,m,m+1,m+3,m+1,m+3,m+4,m+3,m+4,base+7);
      }
    }
  }
}

// The pots crowd towards the lectern. The left end of the screen,
// including the lower spines of the books, stays in view.
export const potX=i=>(i-11)*(i<11?.292:.337)+.027*Math.sin(i*3.9);

export function makeAssembly(W,r){
  art(W,r);
  proscenium(W,r);
  dais(W,r);
  plants(W,r);
}
