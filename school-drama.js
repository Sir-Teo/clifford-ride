// A temporary classroom venue assembled from the International programme's
// Fringe Festival gallery. The screens, mats and props move between plays.
import {roomFittings} from './school-details.js';
import {roomShell,bookcase,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';
import {studySet,blueCurtain,readingBoard} from './school-secondary.js';

const navy='#264e74';

export const dramaViews=[
  [-2.36,1.48,5.81,31,-8,55],[1.87,1.32,4.06,-42,-19,52],
  [-1.42,1.32,4.22,-51,-19,51],[1.963,1.321,3.283,34,-16,48],
  [-1.165,1.584,5.517,178,-6,58],[-2.4,1.38,3.72,-116,-9,59]
];

function screen(W,shadow,x,z,n,w,rattan=false){
  const {box,panel,art}=W;
  const name=rattan?'rush':'cane';
  if(!W.mats[name])art(name,192,384,(g,a,b)=>{
    g.fillStyle=rattan?'#ba8750':'#dfb578';g.fillRect(0,0,a,b);
    // Broad alternating strips in Fringe 3. Compensate for the
    // tall panels so each crossing looks square on the screen.
    const w=rattan?14:3,h=rattan?9:3;
    for(let j=0;j<b;j+=h)for(let i=0;i<a;i+=w){
      const up=(i/w+j/h)%2===0;
      g.fillStyle=up?'#fff3bc4d':'#774b332b';g.fillRect(i,j,w-1,h-1);
      g.fillStyle=up?'#76542d59':'#f5dfab8f';g.fillRect(i,j,up?w:1,up?1:h);
      if(rattan){
        g.fillStyle='#69402277';g.fillRect(i+w-2,j,2,h);
        g.fillStyle='#ffefa937';g.fillRect(i+2,j+2,up?1:w-3,up?h-2:1);
      }
    }
  });
  const edge=rattan?'#8a6339':'#302626',tilt=.41,dx=w*Math.cos(tilt),dz=w*Math.sin(tilt);
  for(let i=0;i<n;i++){
    const u=x+i*dx,ang=i%2?tilt:-tilt;
    const X=u+dx/2,Z=z+dz/2;
    shadow(X,Z,w,.16,.33);
    for(const s of [-1,1]){
      const a=s<0?ang:ang+pi;
      panel(name,X+.011*Math.sin(a),.063,Z+.011*Math.cos(a),w,1.793,a);
      box('plain',X,.941+s*.898,Z,.029,.024,w,edge,ang+pi/2,0,0,true);
    }
    // Both leaves meet one upright at the fold.
    box('plain',u,0,z+(i%2)*dz,.034,1.866,.034,edge);
    if(i)for(const y of [.28,1.54])box('metal',u,y,z+(i%2)*dz,.041,.067,.031,'#bf9555');
  }
  box('plain',x+n*dx,0,z+(n%2)*dz,.034,1.866,.034,edge);
}

function mats(W){
  W.art('foam',560,280,(g,w,h)=>{
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const X=i*140,Y=j*140;
      g.fillStyle=i===1&&j===0?'#317ec3':['#343541','#272936'][(i+j)%2];
      g.fillRect(X,Y,140,140);
      for(let k=0;k<7;k++){
        if(j>0)g.fillRect(X+k*20,Y-5,10,6);
        if(i>0)g.fillRect(X-5,Y+k*20,8,10);
      }
    }
    g.fillStyle='#d4e5f31c';
    for(let y=2;y<h;y+=6)for(let x=2;x<w;x+=6)g.fillRect(x+y%4,y,2,2);
    for(let x=0;x<w;x+=18)for(const y of [0,276]){
      g.fillStyle='#ddaa32';g.fillRect(x,y,8,4);
    }
  });
  W.plane('foam',0,.015,2.27,3.96,1.98);
  for(const s of [-1,1]){
    for(let i=0;i<22;i++)W.plane('plain',-1.942+i*.18,.014,2.27+s,.084,.044,ink);
    for(let j=0;j<11;j++)W.plane('plain',2*s,.014,1.37+j*.18,.042,.086,ink);
  }
}

// The zither and the red table are packed next to the screen between acts.
function zither(W,shadow,x,z){
  const p=(...a)=>W.box('plain',...a),walnut='#583632';
  shadow(x,z,1.51,.35,.26);
  for(const s of [-1,1]){
    for(const a of [-1,1]){
      W.beam('plain',W.V(x+.56*s,.015,z+.272*a),W.V(x+.56*s,.632,z-.148*a),.041,.042,ink);
      shadow(x+.56*s,z+.272*a,.069,.078);
    }
    p(x+.56*s,.574,z,.053,.045,.372,walnut);
  }
  // Festival photo 5 resolves arched ends with gold trim, pale strings
  // descending to both rails and thin dark bridges. The crown, spacing
  // and colour sequence are estimates. Keep everything in the plain batch.
  const b=W.buf('plain'),gold=W.lin('#eac483'),rose=W.lin('#462727');
  const timber=W.lin(walnut),deck=W.lin('#995f45'),strings=['#619c7c','#f4e7cc'].map(W.lin);
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const face=(a,c,d,e,n,colour)=>b.quad(a,c,d,e,n,uv,colour);
  const crown=t=>.699+.033*(1-t*t);
  p(x,.619,z,1.58,.08,.341,walnut);
  for(let j=-4;j<4;j++){
    const a=j/4,h=(j+1)/4,normal=[0,1,.19*(a+h)];
    const point=(u,t,y=0)=>[x+u,crown(t)+y,z+.17*t];
    const strip=(u,v,y,c)=>face(point(u,a,y),point(v,a,y),point(v,h,y),point(u,h,y),normal,c);
    strip(-.65,.65,0,deck);
    for(const s of [-1,1]){
      const edge=.79*s;
      strip(.65*s,edge,0,rose);
      strip(.767*s,.774*s,.001,gold);
      face(point(edge,a),point(edge,h),[x+edge,.699,z+.17*h],[x+edge,.699,z+.17*a],[s,0,0],timber);
      // Dark raised rail with a light saddle spanning the curved deck.
      face(point(.65*s,a),point(.65*s,h),point(.65*s,h,.022),point(.65*s,a,.022),[-s,0,0],rose);
      strip(.65*s,.665*s,.022,gold);
      face(point(.665*s,a,.022),point(.665*s,h,.022),point(.665*s,h),point(.665*s,a),[s,0,0],rose);
    }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    W.panel('plain',x+.6575*s,.699,z+.17*t,.015,.022,t<0?pi:0,'#eac483');
  }
  for(let i=0;i<21;i++){
    const u=x-.285+i*.029+.022*Math.sin(i),v=z+(i-10)*.014;
    const y=crown((v-z)/.17),top=y+.053;
    for(const s of [-1,1]){
      const low=z=>[u+.024*s,y-.002,z],high=z=>[u+.006*s,top,z];
      const a=v-.005,h=v+.005;
      face(low(a),low(h),high(h),high(a),[s,.35,0],rose);
      const end=v+s*.005;
      face(low(end),high(end),[u-.006*s,top,end],[u-.024*s,y-.002,end],[0,0,s],timber);
      const tail=x+.658*s,colour=strings[i%5?1:0];
      face([tail,y+.023,v-.001],[tail,y+.023,v+.001],
        [u,top+.001,v+.001],[u,top+.001,v-.001],[0,1,0],colour);
    }
    W.plane('plain',u,top,v,.012,.01,trim);
  }
}

// The rose cloth in photo 5 hangs unevenly, gathering at the corners.
// Model both faces of each fold so the uncovered desk remains visible
// beneath the short front hem from the screen side.
function tablecloth(W,x,z){
  const cloth=W.buf('plain'),uv=[[0,0],[1,0],[1,1],[0,1]];
  const red=W.lin('#af163c'),lining=W.lin('#741f36');
  for(const s of [-1,1])for(const side of [false,true]){
    const w=side?.254:.368,d=side?.368:.254;
    const point=(u,top)=>{
      const t=u/w,fold=Math.sin(3*pi*t);
      const out=s*(d+(top?0:.022+.017*fold)),along=u+(top?0:.022*t);
      const y=top?.766:side?.14+.077*t*(1-t*t)+.009*fold:.52-.38*t**6+.018*fold;
      return side?[x+out,y,z+along]:[x+along,y,z+out];
    };
    let a=point(-w,true),b=point(-w,false);
    for(let j=1;j<=12;j++){
      const u=w*(j/6-1),c=point(u,false),e=point(u,true);
      const n=side?[s,0,0]:[0,0,s],dark=.72+.25*Math.sin(j*pi/2);
      cloth.quad(a,b,c,e,n,uv,red,undefined,[1,dark,dark,1]);
      cloth.quad(e,c,b,a,n.map(k=>-k),uv,lining);
      a=e;b=c;
    }
  }
}

function drop(W,shadow){
  const {box,beam,V,art}=W;
  const x=-1,z=8.57;
  for(const s of [-1,1]){
    const X=x+1.68*s;
    box('metal',X,.136,z,.027,2.648,.027,ink);
    for(let i=0;i<3;i++){
      const a=2*pi*i/3;
      beam('metal',V(X,.5,z),V(X+.361*Math.sin(a),.01,z+.361*Math.cos(a)),.025,.024,ink);
    }
    shadow(X,z,.357,.33,.26);
  }
  box('metal',x,2.687,z,3.486,.033,.023,ink);
  art('sheet',384,288,(g,w,h)=>{
    g.fillStyle='#e6ded0';g.fillRect(0,0,w,h);
    for(const edge of [0,w])for(let i=0;i<8;i++){
      const dx=(edge===0?1:-1)*w*(.127+i*.131);
      g.lineWidth=3+i%3;g.strokeStyle=i%2?'#65504412':'#fff5e351';
      g.beginPath();g.moveTo(edge,0);
      g.quadraticCurveTo(edge+dx*.53,48+i*19,edge+dx,h);g.stroke();
    }
  });
  for(let i=0;i<22;i++){
    const a=(i/22),b=(i+1)/22;
    const p=(t,y)=>[x+3.21*(.5-t),y?2.69:.016,z+.041*Math.sin(t*63)-(y?0:.14*Math.cos(t*17)**2)];
    const front=W.buf('sheet');
    front.quad(p(a,0),p(b,0),p(b,1),p(a,1),[0,0,-1],[[a,0],[b,0],[b,1],[a,1]],W.lin(pearl));
    front.quad(p(b,0),p(a,0),p(a,1),p(b,1),[0,0,1],[[b,0],[a,0],[a,1],[b,1]],W.lin(trim));
  }
  for(let j=0;j<3;j++){
    const X=x+(j-1)*.718;
    studySet(W,shadow,X,7.49,{chair:false});
    box('plain',X,.752,7.49,.272,.008,.207,j===1?'#de859b':pearl,.19*j);
  }

}

export function makeDrama(W){
  const {box,cyl,art,panel}=W;
  const {block:p,shadow}=roomShell(W,9.6,9.6,3.72,{doorway:{z:2.36,width:1.54,height:2.36}});
  roomFittings(W,9.6,9.6,3.72,{z:2.36,width:1.54},{side:1});
  blueCurtain(W,4.37,2.42,3.9);blueCurtain(W,4.37,7.85,2.38);
  // The Canada display continues above the folding stage flats.
  p(0,.704,.046,6.03,2.174,.086,'#be905c');
  art('canada',768,256,(g,w,h)=>{
    g.fillStyle='#b88e5c';g.fillRect(0,0,w,h);
    g.save();g.scale(1,212/256);
    g.textAlign='center';
    // Photo 7 shows individual letter sheets and hand-drawn heads.
    // The characters here are fictional cut-outs.
    [...'CANADIAN'].forEach((c,i)=>{
      const x=69+90*i;
      g.fillStyle='#fffdf1';g.fillRect(x-24,19,48,47);
      g.fillStyle=ink;g.font='bold 38px serif';g.fillText(c,x,55);
      g.fillStyle='#caab76';g.fillRect(x-6,15,12,7);
      const face=x+44;
      g.fillStyle=pearl;g.fillRect(face-15,37,30,27);
      g.fillStyle=paint[i];g.beginPath();g.arc(face,31,16,0,2*pi);g.fill();
      g.fillStyle='#ffebd2';g.beginPath();g.arc(face,36,12,0,2*pi);g.fill();
      g.fillStyle=ink;
      for(const s of [-1,1])g.fillRect(face+s*5,33,2,3);
      g.fillRect(face-3,41,7,1);
    });
    for(let j=0;j<13;j++){
      const x=7+j*58;
      g.fillStyle=pearl;g.fillRect(x,72,54,71);
      g.fillStyle=paint[(j+4)%8];g.fillRect(x+4,78,45,9);
      g.fillStyle=ink;
      for(let i=0;i<5;i++)g.fillRect(x+6,93+i*7,33+(j+i)%8,2);
    }
    g.restore();
    // Reserve a narrow strip for the counter basket's square vents.
    g.fillStyle='#269957';g.fillRect(0,214,172,42);
    g.fillStyle='#135c39';
    for(let j=0;j<5;j++)for(let i=0;i<22;i++)
      g.fillRect(6+i*7+(i<11?0:10),218+j*7,4,5);
  });
  panel('canada',0,.77,.096,5.97,2.068,0,pearl,[[0,.172],[1,.172],[1,1],[0,1]]);
  bookcase(W,3.817,.308,1.122,2.08,5,2);
  screen(W,shadow,-2.13,.756,8,.575,true);
  screen(W,shadow,-3.43,1.109,3,.486);
  mats(W);studySet(W,shadow,0,2.122,{seat:.716});
  // Broom, pointed hat and a covered prop table.
  cyl('plain',-3.552,.02,1.087,.124,.196,'#926738',14,.048);
  cyl('plain',-3.552,.214,1.087,.038,.06,'#923443',8);
  cyl('plain',-3.552,.268,1.087,.017,1.246,'#9b6a3d',8);
  studySet(W,shadow,2.807,1.78,{chair:false});
  p(2.807,.752,1.78,.736,.014,.508,'#9f233e');
  tablecloth(W,2.807,1.78);
  cyl('plain',2.809,.771,1.793,.215,.015,ink,24);
  cyl('plain',2.809,.786,1.793,.14,.318,'#29293a',24,.003);
  cyl('plain',2.809,.802,1.793,.145,.047,'#704690',24,.122);
  zither(W,shadow,-2.73,3.2);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)studySet(W,shadow,-1.55+1.044*i,4.62+j*.777,{desk:false,seat:0});
  // Side cupboards, sink and nested trays visible beyond the screens.
  p(-4.479,.047,5.88,.542,.796,4.786,trim);
  p(-4.477,.842,5.88,.62,.048,4.806,pearl);
  for(let i=0;i<9;i++){
    const z=3.772+.527*i;
    p(-4.203,.107,z,.051,.719,.52,pearl);
    // The recessed pulls read as a dark slot above a pale lip.
    panel('plain',-4.175,.711,z,.192,.066,pi/2,'#565251');
    panel('plain',-4.173,.71,z,.177,.044,pi/2,trim);
  }
  p(-4.426,.892,6.84,.426,.015,.605,steel);
  p(-4.426,.908,6.84,.363,.005,.535,'#63727a');
  box('metal',-4.652,.897,6.84,.032,.293,.032,steel);
  box('metal',-4.568,1.165,6.84,.204,.025,.028,steel);
  box('metal',-4.482,1.093,6.84,.026,.088,.026,steel);
  // Fringe photo 1 shows a red rim nested inside the green basket.
  // The side vents also show on a similar basket in Showcase 00:30.
  p(-4.473,.89,5.48,.322,.112,.439,'#269957');
  p(-4.473,1.002,5.48,.339,.015,.452,'#369a68');
  p(-4.473,1.017,5.48,.319,.012,.438,'#af393d');
  W.plane('plain',-4.473,1.03,5.48,.294,.409,'#632c29');
  const vents=[[.003,.005],[.222,.005],[.222,.16],[.003,.16]];
  panel('canada',-4.309,.893,5.48,.432,.108,pi/2,pearl,vents);
  for(const s of [-1,1])panel('canada',-4.473,.893,5.48+s*.222,.317,.108,s<0?pi:0,pearl,vents);
  for(let i=0;i<4;i++)p(-4.54+i*.049,.981,5.476,.023,.14-.009*i,.326,paint[i],0,0,.12);
  p(-4.479,.892,4.727,.24,.296,.343,'#f4c130');
  for(const s of [-1,1]){
    p(-4.351,.909,4.727+s*.088,.016,.398,.026,ink);
    p(-4.479,1.161,4.727+s*.131,.246,.027,.049,ink);
  }
  p(-4.351,1.29,4.727,.019,.024,.186,ink);
  p(-4.347,.967,4.727,.012,.063,.31,ink);
  for(const [z,h,c] of [[6,.17,pearl],[6.173,.222,'#b2cfdb'],[6.377,.143,'#e3ccce']]){
    cyl('plain',-4.556,.892,z,.061,h,c,10,.051,2);
    cyl('plain',-4.556,.892+h,z,.024,.056,steel,8,.024,0);
    p(-4.556,.943+h,z+.017,.046,.027,.091,z===6?'#3c558d':'#bc5352');
    panel('plain',-4.497,.941,z,.069,.064,pi/2,'#89c6cc');
  }
  readingBoard(W,-4.774,5.44,2.56,'History',navy,4,pi/2);
  readingBoard(W,-4.774,7.695,1.84,'Law','#ba8e41',5,pi/2);
  // Loose costume pieces are staged next to the spare screen.
  p(-3.289,.005,9.29,.841,1.926,.518,'#c5c5be');
  for(const s of [-1,1]){
    p(-3.289+s*.207,.083,9.014,.403,1.817,.048,trim);
    p(-3.289+s*.053,1.092,8.983,.016,.097,.024,steel);
  }
  p(-3.154,1.933,9.209,.813,.042,.443,navy,.054);
  p(-3.169,1.977,9.214,.769,.028,.406,pearl,-.043);
  p(2.711,.769,1.588,.228,.012,.112,pearl);
  p(2.53,.769,1.781,.078,.019,.148,'#e1a949',.18);
  p(2.55,.786,1.801,.075,.013,.124,'#c85959',-.14);
  drop(W,shadow);
  screen(W,shadow,1.424,8,4,.6);
  for(let i=0;i<4;i++){
    const x=3.765,z=2.4+i*.945;
    studySet(W,shadow,x,z,{seat:.412});
    p(x,.755,z,.377,.027,.291,paint[i+1]);
  }
}

export function dramaExit(x,z){
  if(x< -4.26&&Math.abs(z-2.36)>.38)return [-4.11,z];
  // Walk around the two folding screens and the three desks at the rear.
  if(z>8.14){
    if(x< -2.89){
      if(z>8.707&&x< -3.28)return [x,8.5];
      return x< -3.79||x> -3.43?[-3.64,z]:[x,7.58];
    }
    if(x<=.66&&z>8.56)return z<9.2?[x,9.28]:[1.62,z];
    if(x>1.14||x>.66&&z>8.54){
      if(z<8.53&&x<3.41)return [x,8.74];
      return x<3.91||x>4.06?[3.98,z]:[x,7.55];
    }
    return [x,8.02];
  }
  if(z>7.69&&x>1.22&&x<3.79)return [x,z>8?8.6:7.35];
  if(z>6.87){
    if(z>7.98&&x> -2.44&&x<.38)return [-2.82,z];
    if(z>7.83&&x< -2&&x> -2.31)return [-2.7,z];
    if(z>7.83&&x>.14&&x<.45)return [.68,z];
    if(x< -2.19||x>.2)return [x,6.74];
    return [-2.65,z];
  }
  if(z>=6.653&&Math.abs(x)<2.12)return [x<0?-2.47:2.52,z];
  if(z>4.15){
    if(x>3.73&&z<6.11)return [x,6.3];
    if(x>2.9||x>1.69&&x<2.16)return [2.57,z];
    if(x< -1.67&&x> -2.16)return [-2.68,z];
    if(Math.abs(x)<1.4&&Math.abs(x-Math.round(x)*1.056)>.076)return [Math.round(x)*1.056,z];
    return [x,3.88];
  }
  // Pass across the front of the audience, then along the mat edge.
  if(z>3.74)return x>-.84||x< -1.45?[-1.13,z]:[x,2.36];
  if(x>2.18&&z<2&&z>.495&&(x>2.34||z<1.31)){
    if(z>1.25&&x<2.56)return [x,1.15];
    if(x>3.29&&z>1.14)return [x,1.02];
    if(x<2.53||x>2.91)return [2.73,z];
    return [x,.392];
  }
  if(x>-.32&&z>=1.65){
    if(x>2.99)return [2.59,z];
    return x<.76&&z<3.36?[1.21,z]:[x,3.89];
  }
  if(z<1.22&&x< -2.3||x< -3.79&&z<1.66){
    if(z>.69&&x> -3.6)return [x,.54];
    return x> -4.02?[-4.16,z]:[x,2.36];
  }
  if(z<.74)return z>.495?[x,.392]:[-4.1,z];
  if(z<1.31&&x< -1.69)return x< -2.075?[-2.68,z]:[-1.51,z];
  if(z<1.65&&x> -1.16)return z<1.31?[x,1.45]:[-1.36,z];
  if(x< -3.61&&z>2.73)return x> -3.77?[-3.85,z]:[x,2.36];
  if(x>-.78)return [-1.09,z];
  if(z>2.51&&x> -1.53)return x>-.86?[-1.11,z]:[x,2.36];
  if(z>2.69&&x< -1.53)return [x,z>3.2?3.94:2.36];
  if(z<2.14||z>2.51)return [x,2.36];
}
