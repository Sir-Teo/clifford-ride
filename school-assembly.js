// The founding assembly in the supplied low-angle photograph. This is an
// event set like the spring concert, reached along a short side passage.
import {DoubleSide} from './lib/three.module.min.js';

const pi=Math.PI,uv=[[0,0],[1,0],[1,1],[0,1]];
const red='#ff292e',ink='#141424',blue='#103b9c';
const rect=(g,c,...p)=>{g.fillStyle=c;g.fillRect(...p)};

function assemblyScreen(g,w,h,r){
  g.scale(w/1920,h/800);
  const sky=g.createLinearGradient(0,0,0,800);
  sky.addColorStop(0,'#7b90f1');sky.addColorStop(.57,'#a9baff');sky.addColorStop(1,'#bac9f8');
  rect(g,sky,0,0,1920,800);
  // Watercolour canopy, swifts and a small stack of books.
  for(let i=0;i<1050;i++){
    const x=1290+660*r(),u=(x-1290)/660,y=(48+148*u*u*u)*r()-21;
    g.fillStyle=['#084955a9','#11977394','#25af7584','#18737296','#064650aa'][i%5];
    g.beginPath();g.ellipse(x,y,6+20*r(),5+10*r(),r()*pi,0,2*pi);g.fill();
  }
  for(let i=0;i<13;i++){
    const x=12+246*r(),y=432-91*x/258+58*r(),s=5+21*r();
    g.strokeStyle='#2f416e';g.lineWidth=s*.145;g.beginPath();
    g.moveTo(x-s,y-s*.3);g.quadraticCurveTo(x-s*.32,y-s*.38,x,y+s*.2);
    g.quadraticCurveTo(x+s*.46,y-s*.46,x+s,y-s*.26);g.stroke();
  }
  for(let i=0;i<5;i++){
    g.save();g.translate(220+70*r(),737-i*61);g.rotate(.05-.12*r());
    g.fillStyle=i%2?'#7f95d3':'#aebce9';
    g.beginPath();g.moveTo(-330,0);g.lineTo(0,0);g.lineTo(89,40);g.lineTo(-335,45);g.fill();
    rect(g,'#3c3d65',-330,0,330,60);rect(g,'#c6cdef',-330,5,327,49);
    g.transform(1,.39,0,1,0,0);
    rect(g,'#404975',0,0,100,60);rect(g,'#e0e6fb',4,4,96,51);
    for(let j=1;j<5;j++)rect(g,'#8998bd',6,j*11,95,2);
    g.restore();
  }
  // Photo 4. A scalloped border surrounds the CS monogram, open pages
  // and pale ribbon. Paint on the existing screen at either resolution.
  g.save();g.translate(960,191);g.scale(1.32,.954);g.textAlign='center';
  const seal='#0427ae',paper='#93c0fc';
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
  g.fillStyle=seal;g.font='900 167px Impact,sans-serif';
  g.fillText('C',-33,55,62);g.fillText('S',33,55,62);
  for(const d of [-1,1]){
    g.save();g.scale(d,1);
    for(let i=0;i<5;i++){
      g.fillStyle=paper;g.beginPath();g.moveTo(0,22+i*3);
      g.quadraticCurveTo(29,-20+12*i,55+10*i,-45+17*i);
      g.lineTo(57+10*i,-28+17*i);g.quadraticCurveTo(35,12+7*i,0,42+i*3);g.fill();
      g.fillStyle=seal;g.beginPath();g.moveTo(0,26+3*i);
      g.quadraticCurveTo(29,-13+12*i,53+9*i,-38+17*i);
      g.lineTo(53+9*i,-28+17*i);g.quadraticCurveTo(32,-5+12*i,0,34+i*3);g.fill();
    }
    g.restore();
  }
  g.strokeStyle=blue;g.lineWidth=5;g.fillStyle='#b7dcff';
  g.beginPath();g.moveTo(-181,118);g.quadraticCurveTo(0,63,181,118);
  g.lineTo(170,133);g.lineTo(181,157);g.quadraticCurveTo(0,105,-181,157);
  g.lineTo(-168,134);g.closePath();g.fill();g.stroke();
  g.fillStyle=blue;g.font='bold 27px serif';g.fillText('祈 福 学 校',0,123);g.restore();
  g.textAlign='center';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#222954';
  const title='校友会成立大会';
  g.font='bold 122px "STKaiti","KaiTi",serif';
  for(let i=0;i<7;i++){
    const x=960+(i-3)*171;
    const fill=g.createLinearGradient(0,2,0,-116);
    for(let j=0;j<=5;j++)fill.addColorStop(j/5,'hsl('+([357,5,14,72,127,171,216][i]+j*9)+',88%,51%)');
    g.save();g.translate(x,469);g.scale(1.23,.91);g.rotate(.043*Math.sin(i*3.71));
    g.strokeText(title[i],0,0);g.fillStyle=fill;g.fillText(title[i],0,0);g.restore();
  }
  g.font='bold 39px Georgia,serif';
  const line=g.createLinearGradient(380,0,1540,0);
  for(const [k,c] of [[0,'#bb2357'],[.33,'#925936'],[.55,'#067377'],[1,blue]])line.addColorStop(k,c);
  g.fillStyle=line;g.fillText('The Founding Assembly of Alumni Association',960,542,1200);
  g.fillStyle=blue;g.font='bold 38px serif';g.fillText('祈 福 英 语 实 验 学 校',960,594);
  for(let i=0;i<7;i++)rect(g,'#3645ab0b',240*i,0,2,800);
  for(let i=0;i<800;i+=3)rect(g,'#445bc50e',0,i,1920,1);
}

function art({art,panel,compact},r){
  art('alumni',compact?1248:1920,compact?520:800,(g,w,h)=>assemblyScreen(g,w,h,r),true);
  panel('alumni',0,.991,13.08,10.58,4.09);
  art('marquee',compact?2048:3072,compact?88:132,(g,w,h)=>{
    g.scale(w/2048,h/88);
    rect(g,'#16121f',0,0,2048,88);
    g.font='bold 53px Arial,sans-serif';g.fillStyle=red;g.shadowColor='#ff1037';g.shadowBlur=3;
    g.save();g.scale(1.075,1);
    g.fillText('祈福英语实验学校校友会成立大会   The Founding Assembly of Clifford School Alumni Association',-46,63,2286);
    g.restore();g.shadowBlur=0;
    for(let j=0;j<88;j+=3)rect(g,'#09010e3a',0,j,2048,.64);
    for(let i=0;i<2048;i+=3)rect(g,'#09010e3a',i,0,.62,88);
  },true);
  panel('marquee',0,5.85,15.573,17,.708);
  art('placard',192,80,g=>{
    rect(g,'#efbdd1',0,0,192,80);rect(g,'#ffe0e4',4,4,184,72);
    g.textAlign='center';g.fillStyle='#622039';g.font='bold 30px sans-serif';g.fillText('校友代表',96,38);
    g.font='bold 20px Georgia,serif';g.fillText('Alumni',96,65);
  },true);
}

// Folded velvet seen from below. The pleats vary along the bottom
// edge and their ridges catch the cool spill from the screen.
function drape({buf,lin},r,z,y,w,h,n,palette,depth){
  const cloth=buf('glow'),tints=palette.map(lin);
  const strips=n*6;
  let prev;
  for(let i=0;i<=strips;i++){
    const a=i*pi/3,x=(i/strips-.5)*w,d=depth*(Math.sin(a)+.25*Math.sin(a*.24));
    const hem=y+depth*.36*Math.sin(a*.73),drift=.24*depth*Math.cos(.19*a);
    const next=[[x+drift,hem,z+d*1.21],[x,y+h,z+d]];
    if(i){
      const bright=.77+.23*r();
      cloth.quad(prev[0],next[0],next[1],prev[1],[0,0,1],uv,tints[i%6],undefined,
        [bright*.58,bright*.57,bright,bright]);
    }
    prev=next;
  }
}

const chairX=[1.643,2.205,2.767,3.329,3.891,4.453,5.015];
const chairZ=[21.884,22.808,23.732,24.656,25.58,26.504];
// Light and contact shadows drawn into the court varnish. The floor
// continues below view 7 on a phone and out to the side aisle in view 8.
function reflections({art,plane,buf,lin,compact},r){
  art('spill',compact?512:640,compact?320:384,(g,w,h)=>{
    g.scale(w/640,h/384);
    const red=g.createLinearGradient(0,0,0,35);
    for(const [k,c] of [[0,'#522831'],[.48,'#943232'],[1,'#735044']])red.addColorStop(k,c);
    rect(g,red,0,0,640,35);
    for(let i=0;i<212;i++){
      const x=i*3;
      rect(g,'#fd472343',x,r()*13,1.7+r()*4,6+r()*15);
      if(i%2)rect(g,'#49091d25',x,6,4,23);
    }
    g.translate(320,36);g.scale(640/23,348/14.4);g.translate(0,-17);
    rect(g,'#886545',-11.5,17,23,14.4);
    for(let j=0;j<96;j++){
      const z=17+.15*j;
      for(let x=-14;x<11.5;){
        const len=1.2+r()*2;
        rect(g,r()>.55?'#ffdfb124':'#3b171225',x,z,len,.148);
        rect(g,'#4b2c2673',x,z,len,.013);rect(g,'#44211c85',x,z,.01,.15);
        rect(g,'#daae7e3f',x+.04,z+.11*r(),len*.75,.012);
        x+=len;
      }
    }
    const wash=(x,z,w,d,c)=>{
      g.save();g.translate(x,z);g.scale(w,d);
      const l=g.createRadialGradient(0,0,0,0,0,1);
      l.addColorStop(0,c);l.addColorStop(1,'#0000');rect(g,l,-1,-1,2,2);
      g.restore();
    };
    for(const s of [-1,1]){
      rect(g,'#742d2d',s*5.922,18.414,.087,13);
      rect(g,'#d8ccad',s*5.768,18.717,.051,13);
      rect(g,'#263d5f',s*8.09,17,.054,14.4);
      for(const x of chairX)for(const z of chairZ)wash(s*x,z,.586,.489,'#100f20e6');
      for(const z of [19.2,22.6,26.1,29.5])wash(s*10.92,z,4.1,2.81,s<0?'#dae8ff97':'#ffe8b440');
    }
    rect(g,'#742d2d',-5.922,18.414,11.87,.087);
    rect(g,'#d8ccad',-5.768,18.717,11.55,.05);
    for(const z of [20.48,28.46])rect(g,'#c7b99c',-9.47,z,18.91,.059);
    wash(0,17,12.3,5,'#451f4dfa');wash(0,17.55,6.1,5.76,'#d7d6f846');
    for(let i=0;i<78;i++)rect(g,'#ffe4ff21',r()*10-5,17+r()*3,r()*.94,.045);
    for(const s of [-1,1])wash(s*11.45,24,1.95,15,'#211520bd');
    wash(0,31.36,18,3.59,'#211520bd');wash(0,17.03,22,.64,'#180b21c8');
  },true);
  plane('spill',0,.002,24.2,23,14.4,'#fff',[[0,0],[1,0],[1,.902],[0,.902]]);
  buf('spill').quad([-8.4,6.589,15.56],[8.4,6.589,15.56],[8.4,6.589,15.88],[-8.4,6.589,15.88],
    [0,-1,0],[[0,.916],[1,.916],[1,1],[0,1]],lin('#fff'));
}

// Blue moulded shells in the 2020 assembly photograph. Round the top
// rail around the handhold. Leave both side aisles and the centre clear.
function seats({box,buf,lin,compact}){
  const blue='#2146a5',lip='#183783',rim='#4e78ce';
  const shell=buf('plain'),face=lin(blue),edge=lin(lip);
  // Each strip links the rounded shoulders to the edge of the handhold.
  const top=[[0,.853,.765],[.071,.849,.764],[.121,.838,.753],[.158,.818,.706],[.194,.778,.706],[.209,.725,.706]];
  // The compact shell keeps the handhold and rounded outline with
  // three shoulder segments. Retain all four legs for aisle views.
  if(compact){top.splice(4,1);top.splice(1,1)}
  const end=top.length-1;
  for(const s of [-1,1])for(const u of chairX)for(const z of chairZ){
    const x=s*u;
    box('plain',x,.411,z,.465,.049,.442,blue);
    box('plain',x,.412,z+.22,.441,.041,.024,lip);
    box('plain',x,.439,z+.195,.42,.269,.036,blue,0,.092);
    box('plain',x,.698,z+.209,.325,.012,.035,rim);
    for(const d of [-1,1]){
      for(const t of [-1,1])
        box('plain',x+.183*d,.003,z+.176*t,.045,.416,.044,blue,0,-.093*t,.079*d);
      const p=(i,k,t)=>[x+d*top[i][0],top[i][k],z+.207+.092*(top[i][k]-.7)+t*.018];
      for(let i=0;i<top.length-1;i++){
        for(const t of [-1,1])shell.quad(p(i,2,t),p(i+1,2,t),p(i+1,1,t),p(i,1,t),
          [0,-.09*t,.996*t],uv,face,undefined,[.83,.83,1,1]);
        shell.quad(p(i,1,-1),p(i+1,1,-1),p(i+1,1,1),p(i,1,1),[0,1,0],uv,face);
        if(i<(compact?2:3))shell.quad(p(i,2,-1),p(i+1,2,-1),p(i+1,2,1),p(i,2,1),[0,-1,0],uv,edge);
      }
      shell.quad(p(end,1,-1),p(end,2,-1),p(end,2,1),p(end,1,1),[d,0,0],uv,edge);
    }
  }
}

// The two events are separated in time. This inferred wing links them
// without placing a doorway or a second stage in either photograph.
function passage({box,art,panel}){
  const b=(...p)=>box('plain',...p);
  const wall='#bbaa93',jamb='#523b39',trim='#cd9a61';
  // The right-hand door next to the assembly stage is open.
  b(-1.193,0,12.78,20.614,9.43,.15,'#0c111e');
  b(11.067,0,12.78,.866,9.43,.15,'#0c111e');
  b(9.874,2.52,12.78,1.52,6.91,.15,'#0c111e');
  b(8.76,0,14.965,.708,8.412,4.18,'#d5bc91');
  b(11.032,0,14.965,.796,8.412,4.18,'#d5bc91');
  b(9.874,2.52,14.965,1.52,5.892,4.18,'#d5bc91');
  for(const x of [9.114,10.634])b(x,0,17.075,.094,2.545,.12,jamb);
  b(9.874,2.474,17.075,1.6,.101,.12,jamb);
  b(9.58,-.093,9.12,2.16,.092,7.36,'#896554');
  b(9.874,0,14.948,1.52,.003,4.387,'#896554');
  b(9.58,2.52,9.12,2.16,.127,7.36,'#d9cbb0');
  b(9.571,0,5.46,2.043,2.52,.11,wall);
  b(8.84,0,10.11,.548,2.52,5.3,wall);
  b(10.684,0,9.088,.1,2.56,7.356,wall);
  for(const z of [5.46,7.46])b(8.512,0,z,.149,2.564,.145,jamb);
  b(8.491,2.465,6.46,.128,.071,2,jamb);
  for(const x of [9.114,10.634]){
    b(x,.048,12.28,.041,.106,9.61,jamb);
    b(x,1.017,12.28,.048,.039,9.61,trim);
  }
  for(let i=0;i<6;i++){
    const z=6.333+1.918*i;
    b(9.874,2.448,z,1.039,.079,.235,jamb);
    box('glow',9.874,2.429,z,.963,.029,.154,'#fff7da');
    for(const k of [-1,0,1])b(9.874,.004,z+.602*k,1.512,.002,.012,'#563832');
  }
  for(const [x,z,w,h,art] of [[10.61,8.435,.91,.758,'drop'],[9.15,10.875,1.87,.779,'alumni'],
    [10.61,12.924,.91,.758,'drop'],[9.15,15.12,1.87,.779,'alumni']]){
    const s=x<9.5?1:-1,y=1.59-h/2;
    b(x,y-.043,z,.065,h+.086,w+.086,jamb);
    panel(art,x+s*.041,y,z,w,h,s*pi/2);
  }
  art('events',320,160,g=>{
    g.scale(.625,.625);
    g.fillStyle='#293038';g.fillRect(0,0,512,256);
    for(const [i,[zh,en]] of [['校友会','Alumni Assembly'],['音乐会','Spring Concert']].entries()){
      g.strokeStyle='#c89b69';g.lineWidth=4;g.strokeRect(6,6+i*128,500,116);
      g.fillStyle='#ffdf9d';g.font='bold 53px Arial,sans-serif';g.textAlign='center';
      g.fillText(zh,256,63+i*128);
      g.fillStyle='#ffffea';g.font='30px sans-serif';g.fillText(en,256,103+i*128);
    }
  },true);
  const top=[[0,.5],[1,.5],[1,1],[0,1]],bottom=[[0,0],[1,0],[1,.5],[0,.5]];
  panel('events',8.48,2.612,6.46,1.61,.401,-pi/2,'#ffffff',top);
  panel('events',9.874,2.651,17.149,1.4,.35,0,'#ffffff',bottom);
  panel('events',9.874,1.413,5.521,1.24,.31,0,'#ffffff',bottom);
}

function gym(W){
  const {box,cyl,panel}=W,b=(...a)=>box('plain',...a);
  const plaster='#bab6a8',sand='#ac916b',concrete='#575354',iron='#33313a';
  b(0,-.065,22.06,23,.065,18.68,'#171321');
  b(0,0,31.39,23,9.43,.14,'#948f84');
  b(0,0,31.297,23,2.18,.06,sand);
  passage(W);
  b(0,9.36,22.06,23,.12,18.68,'#433f41');
  // Shallow concrete bays with suspended saucer lights.
  for(let i=-3;i<=3;i++)b(i*3.77,8.79,24.2,.26,.58,14.4,concrete);
  for(let j=0;j<=4;j++){
    const z=17.13+j*3.51;
    b(0,8.745,z,23,.62,.28,concrete);
    if(j===4)break;
    for(let i=-2;i<=2;i++){
      const x=i*3.77;
      b(x,8.022,z+1.724,.029,.811,.029,iron);
      cyl('metal',x,7.945,z+1.724,.129,.125,'#85807b',8,.044);
      cyl('glow',x,7.922,z+1.724,.115,.027,'#fff3cd',8);
    }
  }
  b(0,6.594,15.791,23,1.772,.48,'#c6af8c');
  b(0,8.356,15.791,23,.96,2.8,concrete);
  for(const d of [-1,1]){
    b(11.48*d,0,22.06,.15,9.43,18.68,plaster);
    b(11.394*d,0,24.2,.08,2.19,14.34,sand);
    b(11.321*d,0,24.2,.08,.111,14.34,'#706357');
    for(const z of [17.63,24.44,31.09]){
      b(11.24*d,0,z,.36,8.86,.56,plaster);
      b(11.19*d,0,z,.38,2.18,.58,sand);
    }
    for(const z of [21.07,27.73]){
      b(11.118*d,3.24,z,.434,.567,.388,iron,0,.156*d);
      if(d<0){
        b(-11.293,4.12,z,.226,3.03,4.927,'#7c8285');
        box('glow',-11.151,4.18,z,.079,2.909,4.86,'#a0acaf');
        for(let k=-3;k<=3;k++)b(-11.104,4.18,z+.696*k,.056,2.91,.046,'#536165');
        for(let k=0;k<4;k++)b(-11.091,4.17+.966*k,z,.053,.057,4.86,'#536165');
      }
    }
    b(d*9.874,4.009,17.071,1.08,2.367,.079,'#2e2930');
    for(let j=0;j<14;j++)b(d*9.874,4.067+j*.16,17.12,.881,.026,.047,'#54474a');
    if(d<0){
      b(-9.968,0,14.965,3.124,8.412,4.18,'#d5bc91');
      b(-9.874,0,17.085,1.207,2.56,.083,'#654e43');
      b(-9.874,.071,17.143,1.092,2.424,.043,'#a49079');
      b(-9.476,1.038,17.183,.184,.052,.094,'#4a4141');
      panel('exitPlate',-9.874,2.692,17.124,.491,.182);
    }
    // Warm reveals visible in the gaps between the gathered wings.
    b(d*6.903,1.026,13.169,3.217,5.565,.219,'#ab9467');
    b(d*8.347,1.026,14.484,.174,5.56,2.98,'#dcc08c');
    b(d*6.116,1.036,13.354,1.653,5.414,.097,'#121a1c');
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
  seats(W);
}

function proscenium(W,r){
  const {box,panel,cyl,buf,lin}=W,b=(...a)=>box('plain',...a);
  gym(W);
  b(0,0,14.95,16.9,1.068,4.25,'#1f1322');
  b(0,1.065,14.95,16.94,.027,4.29,'#54354a');
  b(0,1.058,17.121,16.98,.033,.046,'#a87990');
  b(0,.95,12.98,10.71,4.22,.15,ink);
  const velvet=['#220f1a','#4a182c','#72233d','#4a1227','#260b18','#160816'];
  drape(W,r,17.11,.008,16.9,1.056,151,velvet,.024);
  b(0,4.98,15.147,16.88,.943,.071,'#0c0d15');
  drape(W,r,15.282,4.82,16.89,.821,151,['#112225','#263d3a','#3b5449','#192d30','#122226','#0a111a'],.054);
  drape(W,r,15.389,5.59,16.88,.29,124,['#160b15','#311727','#4b2933','#210f1c','#170c18','#1c0f16'],.044);
  for(let i=0;i<24;i++){
    const x=(i-11.5)*.56;
    cyl('metal',x,4.761,15.115,.072,.192,ink,8);
    cyl('metal',x,4.75,15.115,.055,.012,'#b6a18a',8);
  }
  b(0,5.81,15.39,17,.782,.34,ink);
  // Red reflection on the lip, then the panelled soffit with its black inset.
  reflections(W,r);
  b(0,6.621,16.879,17,1.014,3.024,'#968e76');
  for(let i=-6;i<=6;i++)b(i*1.308,6.612,16.879,.012,.012,3.02,'#382f30');
  b(.287,6.59,16.89,1.53,.03,2.02,'#0a111c');
  for(let i=0;i<16;i++)b(.287,6.583,16.018+i*.102,1.48,.008,.012,'#191823');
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
  const {box,cyl,panel,beam,V}=W,b=(...a)=>box('plain',...a);
  const z=15.341;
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
    // Keep the cards generic. The event photograph shows personal names.
    b(x,1.719,z+.229,.266,.103,.08,'#aa5374');
    panel('placard',x,1.723,z+.272,.259,.098);
    const u=x-.205,t=z+.154;
    cyl('plain',u,1.719,t,.035,.137,'#b6cadc',9);
    cyl('plain',u,1.788,t,.036,.047,'#eae8eb',9);
    cyl('plain',u,1.795,t,.037,.013,'#c33648',9);
    cyl('plain',u,1.852,t,.034,.034,'#d9dee7',9,.016);
    cyl('plain',u,1.886,t,.018,.019,'#db2131',9);
    const v=x+.221;
    b(v,1.719,z+.09,.115,.026,.091,ink);
    const bend=V(v,1.956,z+.071),tip=V(v-.107,2.031,z-.051);
    beam('metal',V(v,1.728,z+.082),bend,.012,.012,ink);
    beam('metal',bend,tip,.012,.012,ink);
    beam('metal',tip,tip.clone().lerp(bend,.31),.031,.033,'#212031');
    beam('glow',tip.clone().lerp(bend,.31),tip.clone().lerp(bend,.351),.019,.019,red);
  }
}

function plants({cyl,buf,lin,mats,compact},r){
  const sides=compact?7:10;
  mats.foliage=mats.glow.clone();
  mats.foliage.side=DoubleSide;
  const leaves=buf('foliage');
  const green=['#498431','#6c9b43','#366b32','#99ad47','#305729','#879c41'].map(lin);
  for(let i=0;i<23;i++){
    const x=(i-11)*.341+.027*Math.sin(i*3.9),z=16.708+.075*r(),y=1.092;
    cyl('plain',x,y,z,.069,.081,'#472f2e',sides,.094);
    cyl('plain',x,y+.077,z,.1,.019,'#74524d',sides);
    cyl('plain',x,y+.095,z,.087,.002,'#261e20',sides);
    // Each arching blade has a raised central rib and shaded outer edges.
    for(let k=0;k<19;k++){
      const a=2.39996*k+1.72*i,c=Math.cos(a),s=Math.sin(a);
      const h=.192+r()*.144+.176*k/19+.036*Math.cos(i*1.8),spread=.249-.156*k/19+.118*r();
      const col=green[Math.floor(r()*green.length)],curl=.08+r()*.072;
      for(const d of [-1,1]){
        const base=leaves.nv;
        for(let j=0;j<4;j++){
          const t=j/3,rad=spread*(.058+t*(.77+.21*t)),height=h*t+curl*Math.sin(2.38*t)-.078*t**4;
          for(let edge=0;edge<=(j===3?0:1);edge++){
            const w=(.012+.031*Math.sin(t*pi))*edge*d;
            const shade=(.037+.68*t)*(edge?.51:1)*(d>0?.78:1);
            leaves.v(x+rad*c-w*s,y+.081+height-.016*edge,z+rad*s+w*c,0,1,0,0,0,
              col[0]*shade,col[1]*shade,col[2]*shade);
          }
        }
        for(let j=0;j<5;j++){
          const m=base+j;
          leaves.tri(m,m+1,m+2);
        }
      }
    }
  }
}

export function makeAssembly(W,r){
  art(W,r);
  proscenium(W,r);
  dais(W,r);
  plants(W,r);
}
