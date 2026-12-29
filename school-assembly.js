// The founding assembly in the supplied low-angle photograph. This is an
// event set like the spring concert, with its own floor beyond the dark wall.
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
  // An original open-book badge with a sunrise over the turning pages.
  g.save();g.translate(960,190);g.scale(1.25,.93);g.textAlign='center';
  for(const [a,c] of [[161,blue],[150,'#cadcff'],[147,blue],[113,'#d0e1ff']]){
    g.fillStyle=c;g.beginPath();g.arc(0,0,a,0,pi*2);g.fill();
  }
  const name='CLIFFORD SCHOOL';
  g.fillStyle='#e3ecff';g.font='bold 22px Georgia,serif';
  for(let i=0;i<name.length;i++){
    g.save();g.rotate((i-7)*.225);g.fillText(name[i],0,-122);g.restore();
  }
  g.fillStyle='#fdac49';g.beginPath();g.arc(0,-35,28,0,pi*2);g.fill();
  for(const d of [-1,1]){
    g.save();g.scale(d,1);
    for(let i=0;i<4;i++){
      g.fillStyle=blue;g.beginPath();g.moveTo(0,32+i*9);
      g.quadraticCurveTo(39,-12+21*i,74+8*i,-34+i*25);
      g.lineTo(76+8*i,-19+i*24);g.quadraticCurveTo(34,2+19*i,0,41+i*9);g.fill();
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
    const fill=g.createLinearGradient(x-54,467,x+40,348);
    for(let j=0;j<=5;j++)fill.addColorStop(j/5,'hsl('+(i*36+14*j-42)+',88%,51%)');
    g.save();g.translate(x,469);g.scale(1.23,.91);g.rotate(.043*Math.sin(i*3.71));
    g.strokeText(title[i],0,0);g.fillStyle=fill;g.fillText(title[i],0,0);g.restore();
  }
  g.font='bold 39px Georgia,serif';
  const line=g.createLinearGradient(380,0,1540,0);
  for(const [k,c] of [[0,'#bb2357'],[.33,'#925936'],[.55,'#067377'],[1,blue]])line.addColorStop(k,c);
  g.fillStyle=line;g.fillText('The Founding Assembly of the Alumni Association',960,542,1200);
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
    g.font='bold 53px sans-serif';g.fillStyle=red;g.shadowColor='#ff1037';g.shadowBlur=6;
    g.fillText('祈福英语实验学校校友会成立大会   The Founding Assembly of Clifford School Alumni Association',15,63,2018);
    g.shadowBlur=0;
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

// The bottom of the frame on tall screens picks up some reflected colour.
// Share one small texture with the strip of red light on the soffit.
function reflections({art,plane,buf,lin,compact},r){
  art('spill',compact?384:512,compact?192:288,(g,w,h)=>{
    g.scale(w/512,h/288);
    const red=g.createLinearGradient(0,0,0,60);
    for(const [k,c] of [[0,'#522831'],[.48,'#943232'],[1,'#735044']])red.addColorStop(k,c);
    rect(g,red,0,0,512,60);
    for(let i=0;i<174;i++){
      const x=i*2.95;
      rect(g,'#fd472343',x,r()*24,1.7+r()*4,8+r()*27);
      if(i%2)rect(g,'#49091d25',x,11,4,32);
    }
    rect(g,'#0c0a17',0,60,512,228);
    g.save();g.translate(256,62);g.scale(1,.63);
    const light=g.createRadialGradient(0,0,2,0,0,235);
    for(const [k,c] of [[0,'#49203a'],[.22,'#271b33'],[.61,'#17192c'],[1,'#0c0a17']])light.addColorStop(k,c);
    rect(g,light,-256,0,512,363);g.restore();
    for(let i=0;i<440;i++)rect(g,'#97aacf0b',r()*512,64+r()*132,2+r()*24,.63);
    for(let i=0;i<16;i++)rect(g,'#09081252',0,66+i*14,512,.64);
    for(let j=0;j<17;j++)rect(g,'#09081252',j*30,61,.84,227);
    const shade=g.createLinearGradient(0,61,0,72);
    shade.addColorStop(0,'#060410');shade.addColorStop(1,'#07031000');
    rect(g,shade,0,60,512,14);
  },true);
  plane('spill',0,.002,22.11,16.84,10.04,'#fff',[[0,0],[1,0],[1,.785],[0,.785]]);
  buf('spill').quad([-8.4,6.589,15.56],[8.4,6.589,15.56],[8.4,6.589,15.88],[-8.4,6.589,15.88],
    [0,-1,0],[[0,.8],[1,.8],[1,1],[0,1]],lin('#fff'));
}

function proscenium(W,r){
  const {box,panel,cyl,buf,lin}=W,b=(...a)=>box('plain',...a);
  // Keep a walkable audience apron in the dark. No seating plan is known.
  b(0,-.065,19.96,17,.065,14.48,'#171321');
  b(0,0,27.15,17,7.73,.14,'#0c0a15');
  b(0,0,12.78,17,7.73,.15,'#0c111e');
  b(0,7.62,19.96,17,.19,14.48,'#15121a');
  for(const d of [-1,1]){
    b(d*8.47,0,19.96,.12,7.73,14.48,'#110f19');
    b(d*6.92,1.02,13.05,3.18,5.79,.11,'#121a1c');
    b(d*7.91,1.02,14.42,1.08,5.79,2.74,'#171c24');
  }
  b(0,0,14.95,16.9,1.068,4.25,'#1f1322');
  b(0,1.065,14.95,16.94,.027,4.29,'#54354a');
  b(0,1.058,17.121,16.98,.033,.046,'#a87990');
  b(0,.95,12.98,10.71,4.22,.15,ink);
  const velvet=['#2b0d1d','#601431','#892747','#4e132d','#290c1c','#1b0713'];
  drape(W,r,17.11,.008,16.9,1.056,151,velvet,.024);
  drape(W,r,15.282,4.82,15.1,.791,142,['#112225','#263d3a','#3b5449','#192d30','#122226','#0a111a'],.054);
  drape(W,r,15.389,5.59,15.2,.29,112,['#160b15','#311727','#4b2933','#210f1c','#170c18','#1c0f16'],.044);
  for(let i=0;i<24;i++){
    const x=(i-11.5)*.56;
    cyl('metal',x,4.761,15.115,.072,.192,ink,8);
    cyl('metal',x,4.75,15.115,.055,.012,'#b6a18a',8);
  }
  b(0,5.81,15.39,17,.782,.34,ink);
  // Red reflection on the lip, then the panelled soffit with its black inset.
  reflections(W,r);
  b(0,6.621,17.975,17,1.014,5.24,'#968e76');
  for(let i=-6;i<=6;i++)b(i*1.308,6.612,17.994,.012,.012,5.19,'#382f30');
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

function plants({cyl,buf,lin,mats},r){
  mats.foliage=mats.glow.clone();
  mats.foliage.side=DoubleSide;
  const leaves=buf('foliage');
  const green=['#498431','#6c9b43','#366b32','#99ad47','#305729','#879c41'].map(lin);
  for(let i=0;i<23;i++){
    const x=(i-11)*.337,z=16.661+.075*r(),y=1.092;
    cyl('plain',x,y,z,.069,.081,'#66413a',10,.094);
    cyl('plain',x,y+.077,z,.1,.019,'#a07a65',10);
    cyl('plain',x,y+.095,z,.087,.002,'#261e20',10);
    // Each arching blade has a raised central rib and shaded outer edges.
    for(let k=0;k<19;k++){
      const a=2.39996*k+1.72*i,c=Math.cos(a),s=Math.sin(a);
      const h=.18+r()*.139+.16*k/19,spread=.209-.127*k/19+.113*r();
      const col=green[Math.floor(r()*green.length)],curl=.08+r()*.072;
      for(const d of [-1,1]){
        const base=leaves.nv;
        for(let j=0;j<4;j++){
          const t=j/3,rad=spread*(.058+t*(.77+.21*t)),height=h*t+curl*Math.sin(2.38*t)-.078*t**4;
          for(let edge=0;edge<=(j===3?0:1);edge++){
            const w=(.01+.026*Math.sin(t*pi))*edge*d;
            const shade=(.052+.72*t)*(edge?.51:1)*(d>0?.78:1);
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
