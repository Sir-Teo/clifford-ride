// Chinese American High School Program. Secondary classroom study, 2018.
// The wall opposite the college cards is inferred from a separate lesson.
import {switches,sockets,detector} from './school-details.js';
import {roomShell,bookSpine,ink,pearl,steel,paint,pi} from './school-fittings.js';
import {studySet} from './school-secondary.js';

export const caViews=[
  [4.14,1.66,2.008,211,0,40,{turn:-14,widen:.085}],
  [4.31,1.47,1.553,235,-5,48],
  [1.83,1.26,8.511,145,15,43],
  [.474,1.168,3.087,22,-21,31],
  [-.912,1.043,4.583,0,-18,32],
  [1.404,1.438,4.827,226,-41,36],
  [.35,1.17,3.297,354,10,56]
];

const sides=[-1,1],depth=9.75;
const xs=[-2.76,-.92,.84,2.41],zs=[2.36,3.87,5.38,6.89];
const cream='#eee5d2',rail='#a09b87';

// Rotate the shared shell to put the windows on the right of a visitor
// looking toward the felt board. Keep the turquoise door by the front.
function room(W){
  const {box,panel,plane,art,compact}=W;
  const turn={
    compact,
    box:(m,x,y,z,...a)=>box(m,-x,y,depth-z,...a),
    panel:(m,x,y,z,w,h,a,...p)=>panel(m,-x,y,depth-z,w,h,a+pi,...p),
    plane:(m,x,y,z,w,d)=>plane(m,-x,y,depth-z,w,d,'#ffffff',[[1,1],[0,1],[0,0],[1,0]]),
    art:(m,w,h,draw,...p)=>{
      const scale=m==='floor'?(compact?.83:.69):1;
      art(m,Math.round(w*scale),Math.round(h*scale),(g,W,H)=>{
        g.scale(W/w,H/h);draw(g,w,h);
      },...p);
    }
  };
  const shell=roomShell(turn,9.6,depth,3.48,{doorway:{z:depth-1.44,width:1.13,height:2.36}});
  const shadow=(x,z,...args)=>shell.shadow(-x,depth-z,...args);
  const b=(...p)=>box('plain',...p);
  switches(W,4.8,2.28,-pi/2,3,{top:3.48});
  sockets(W,2.9,depth,pi,2);
  for(const z of [2.6,7.2])detector(W,1.36,3.48,z);
  // Cabinet wall and tall cooling unit in the corner at 00:23.
  b(-4.424,.04,4.236,.6,.787,7.426,rail);
  shadow(-4.45,4.236,.63,7.61);
  b(-4.436,.824,4.236,.635,.062,7.474,pearl);
  for(let i=0;i<15;i++){
    const z=.776+.494*i;
    panel('plain',-4.121,.092,z,.484,.706,pi/2,'#ebdfc5');
    box('metal',-4.11,.698,z+(i%2?-.15:.15),.031,.036,.118,rail);
  }
  // Blue rectangle by the cooler at 00:23.2. Keep the estimated
  // lidded box ahead of the curtain folds and inside the counter lip.
  b(-4.268,.886,7.636,.246,.181,.407,'#418ca6');
  b(-4.268,1.067,7.636,.268,.034,.429,'#84cfdf');
  const z=8.491;
  b(-4.388,0,z,.565,2.145,.747,cream);
  b(-4.091,1.612,z,.045,.449,.678,ink);
  for(let i=0;i<7;i++)b(-4.053,1.644+i*.061,z,.053,.018,.674,cream,0,0,.32);
  for(let i=0;i<6;i++)b(-4.097,.18+i*.057,z,.029,.023,.617,rail);
  b(-4.073,1.337,z-.205,.042,.185,.134,steel);
  box('glow',-4.043,1.391,z-.205,.019,.063,.088,'#a2dbe4');
  shadow(-4.393,z,.61,.814);
  return shadow;
}

const uv=[[0,0],[1,0],[1,1],[0,1]];
function crop(x,y,w,h,W,H){
  const u=(x+1)/W,U=(x+w-1)/W,v=1-(y+h-1)/H,V=1-(y+1)/H;
  return [[u,v],[U,v],[U,V],[u,V]];
}

// The university choices visible in the film, with newly drawn lettering
// and unsigned study goals on the less legible scraps.
function cards({art,box,panel,buf,lin,compact}){
  const notes=[
    ['18','新的起点'],['我的计划','研读 • 实践'],['考上理想','的大学'],['香港中文大学','U. Washington'],
    ['IELTS','7'],['加油！','✧  ✧  ✧'],['跨越山海','看更大的世界'],['相信自己','继续努力'],
    ['University','of Washington'],['UAL','Art & Design'],['U.C.','Berkeley'],['好好学习','天天向上']
  ];
  art('goals',compact?768:1024,compact?528:704,(g,w,h)=>{
    g.scale(w/1024,h/704);
    for(const [i,[a,b]] of notes.entries()){
      g.save();g.translate(i%4*256,Math.floor(i/4)*176);
      g.fillStyle=i===5?'#fff3cd':['#fffdf9','#f5f3f0','#f4eee9'][i%3];g.fillRect(0,0,256,176);
      g.fillStyle='#657e9c25';
      if(i%3!==1)for(let x=13;x<256;x+=11)g.fillRect(x,0,1,176);
      g.fillStyle=['#9d3339','#243454','#41403e','#162856'][i%4];
      g.textAlign='center';
      g.translate(128,90);g.rotate((i%4-1.5)*.041);
      g.font=i===9?'bold 89px sans-serif':'italic 43px serif';
      g.fillText(a,0,i===9?16:-6,220);
      g.font='italic 46px serif';if(i===9)g.font='italic 24px serif';
      g.fillStyle=i%2?'#375884':'#26335b';g.fillText(b,0,51,218);
      if(i===4||i===10){
        g.strokeStyle=g.fillStyle;g.lineWidth=2;
        g.beginPath();g.moveTo(-102,61);g.quadraticCurveTo(-7,64,106,56);g.stroke();
      }
      if(i===11){
        g.strokeStyle='#795991';g.lineWidth=3;
        g.beginPath();g.ellipse(0,5,109,69,-.04,0,pi*2);g.stroke();
      }
      g.restore();
    }
    for(const [j,c] of ['#b11826','#956137'].entries()){
      g.fillStyle=c;g.fillRect(512*j,528,512,176);
      for(let i=0;i<5200;i++){
        g.fillStyle=i%3?'#30061529':'#ffffff36';
        g.fillRect(512*j+(i*113+i*i*37)%511,528+(i*37+i*i*19)%176,1.72,.93);
      }
    }
  });
  for(const [i,x] of [2.859,.382].entries()){
    box('plain',x,1.038,9.694,2.384,1.377,.099,steel);
    panel('goals',x,1.061,9.638,2.341,1.331,pi,pearl,crop(i*512,528,512,176,1024,704));
    for(const s of sides)box('plain',x+s*.584,1.06,9.632,.006,1.331,.007,i?'#805631':'#991822');
  }
  // Local u increases to the viewer's right. Model a lifted bottom corner,
  // a dark backing just behind each page and two coloured pushpins.
  const sheets=[[-.033,2.099,.368,.218,-.03],[.544,1.943,.305,.185,-.07],
    [-.844,1.751,.356,.237,-.035],[-.234,1.743,.346,.219,-.036],[.213,1.746,.348,.221,.006],
    [.606,1.689,.287,.173,.051],[.921,1.725,.262,.201,.44],
    [-.846,1.407,.347,.241,.02],[-.425,1.394,.363,.249,-.036],[-.009,1.402,.345,.248,.026],
    [.36,1.417,.243,.184,.024],[.712,1.408,.335,.226,.043]];
  const b=buf('goals');
  for(const [i,[u,y,w,h,r]] of sheets.entries()){
    const a=Math.cos(r),s=Math.sin(r);
    const p=(l,v,k=0)=>[2.859-u-a*w*l+s*h*v,y+a*v*h+s*l*w,9.617+k-.029*(.5-v)**3*(.78+.43*l)];
    const coords=crop(i%4*256,Math.floor(i/4)*176,256,176,1024,704);
    for(const [top,low] of [[.5,-.12],[-.12,-.5]]){
      const map=coords.map(([U],j)=>[U,coords[0][1]+(coords[2][1]-coords[0][1])*(.5+(j>1?top:low))]);
      b.quad(p(-.5,low),p(.5,low),p(.5,top),p(-.5,top),[0,low<-.2?.195:.025,-.981],map,[1,1,1]);
    }
    const shade=buf('plain');
    shade.quad(p(-.52,-.53,.018),p(.52,-.53,.018),p(.52,.47,.018),p(-.52,.47,.018),
      [0,0,-1],uv,lin('#6d1722'));
    for(const k of sides){
      const [X,Y,Z]=p(k*.423,.401);
      box('metal',X,Y-.009,Z-.016,.019,.018,.032,paint[(i+3+k)%8]);
    }
  }
  // Folded gold stars, each with a raised centre and five ridges.
  for(const [u,y] of [[-.389,2.261],[-.281,2.121],[-.342,1.973],[-.479,1.852],[-.765,2.047]]){
    const gold=buf('plain'),x=2.859-u;
    for(let k=0;k<10;k++){
      const a=k*pi/5,A=(k+1)*pi/5,t=k%2?.026:.063,T=k%2?.063:.026;
      const c=lin(k%2?'#ffdd66':'#eba23a'),v=gold.nv;
      gold.v(x,y,9.582,0,0,-1,0,0,...c);
      gold.v(x+t*Math.sin(a),y+t*Math.cos(a),9.623,0,0,-1,0,0,...c);
      gold.v(x+T*Math.sin(A),y+T*Math.cos(A),9.623,0,0,-1,0,0,...c);
      gold.tri(v,v+1,v+2);
    }
  }
}

function curtains({buf,box,lin}){
  const b=buf('plain'),cloth=lin('#b4b6bc');
  for(const [z,w] of [[1.339,1.79],[3.04,1.102],[5.036,1.72],[7.199,.879]]){
    box('metal',-4.478,3.17,z,.043,.041,w+.132,rail);
    const n=Math.ceil(w/.041);
    const p=(i,h)=>{
      const a=i*1.042+.22*h,t=i/n-.5;
      return [-4.476+.056*Math.sin(a),.939+2.23*h+.011*Math.cos(a),z+t*(w-.07*h)];
    };
    for(let j=0;j<n;j++){
      const v=Math.cos((j+.5)*1.042),h=.64+.29*v;
      b.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),[.8,0,-.6*v],uv,cloth,undefined,[h,.84*h,h+.175,h+.095]);
      if(j%6===0)box('metal',-4.466,3.111,z+(j/n-.5)*w,.037,.081,.013,steel);
    }
  }
}

function stack({box},x,y,z,i,n=3){
  for(let j=0;j<n;j++){
    const a=.089*Math.sin(i*4+j*2.1);
    box('plain',x,y+.033*j,z,.184,.029,.251,'#ebe6d8',a);
    box('plain',x,y+.033*j+.029,z,.189,.004,.255,paint[(i+j)%8],a);
  }
}

function corner(W,shadow){
  const {box,cyl,beam,V}=W;
  const x=-1.483,z=9.321;
  shadow(x,z,1.694,.532);
  box('plain',x,.018,z+.196,1.55,2.057,.038,'#827d78');
  for(const k of [-1,0,1])box('plain',x+k*.76,.012,z,.029,2.096,.477,'#b0b2b2');
  for(let i=0;i<5;i++){
    const y=.069+.504*i;
    box('plain',x,y,z,1.547,.03,.471,'#b9bdc0');
    if(i===4)break;
    for(const s of sides){
      if((s>0&&i===3)||s<0&&i===2){
        for(let k=0;k<11;k++)bookSpine(W,x+s*.415+(k-5)*.051,y+.03,z-.16,.046,.32+.06*Math.sin(k*8),.248,7*k+i,pi);
      }else if(i>0){
        stack(W,x+s*.395,y+.03,z,i*5+(s+1),4+i);
        stack(W,x+s*.395+.197,y+.03,z-.018,i+1,3);
      }
    }
  }
  const px=x+.448;
  cyl('plain',px,2.116,z,.103,.181,'#926044',12,.138);
  for(let i=0;i<22;i++){
    const a=i*2.402,h=.139+.213*Math.sin(i*9),c=Math.cos(a),s=Math.sin(a);
    const leaf=V(px+.162*c,2.462+h*.48,z+.162*s);
    beam('plain',V(px,2.281,z),leaf,.011,.009,'#344929');
    const q=(u,v,w)=>[px+u*c-v*s,w,z+u*s+v*c];
    const leaves=W.buf('plain'),tone=W.lin(i%3?'#3a693b':'#75954c');
    const b=q(.122,0,leaf.y-.016),t=q(.359,0,2.273+h*.64);
    for(const d of sides){
      const a=q(.215,d*.073,leaf.y-.005),p=q(.286,d*.053,leaf.y-.037);
      leaves.quad(b,a,p,t,[c*.71,.704,s*.71],uv,tone,undefined,[.5,1,.96,.71]);
      leaves.quad(b,a,p,t,[-c*.71,-.704,-s*.71],uv,tone,undefined,[.4,.72,.66,.55]);
    }
  }
  // Piles of study materials on top of a shallow drawer unit.
  const u=-3.023;
  box('plain',u,0,9.182,1.347,.816,.544,cream);
  box('plain',u,.812,9.182,1.411,.044,.617,pearl);
  for(let i=0;i<4;i++){
    box('plain',u,.026+.193*i,8.897,1.295,.181,.044,pearl);
    box('metal',u,.136+.193*i,8.866,.192,.039,.035,rail);
    stack(W,u-.472+.315*i,.857,9.131,7+i,2+(i*3)%5);
  }
}

// One drawing surface for the laptop, maths exercises, loose sheets,
// projector and two sliding boards. All text and diagrams are original.
function lesson({art,compact}){
  art('study',compact?768:1152,compact?576:864,(g,w,h)=>{
    g.scale(w/1152,h/864);g.fillStyle=pearl;g.fillRect(0,0,1152,864);
    const line=(x,y,X,Y,c,k=2)=>{
      g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=k;g.stroke();
    };
    function curve(x,y,w,h){
      for(let j=-4;j<=4;j++){
        line(x+j*w/10,y-h*.5,x+j*w/10,y+h*.5,'#d6d7db',1);
        line(x-w*.5,y+j*h/10,x+w*.5,y+j*h/10,'#d6d7db',1);
      }
      line(x-w*.5,y,x+w*.5,y,'#7c858c');line(x,y-h*.5,x,y+h*.5,'#7c858c');
      g.beginPath();
      for(let j=-50;j<=50;j++){
        const t=j/50;g.lineTo(x+t*w*.43,y-t*t*t*h*.47);
      }
      g.lineWidth=3;g.strokeStyle='#9a4752';g.stroke();
    }
    g.fillStyle='#a3a6af';g.fillRect(0,0,512,280);
    g.fillStyle='#e6e8ea';g.fillRect(0,1,512,43);
    for(let i=0;i<35;i++){
      g.fillStyle=i%3?'#6c7c8e':'#e8b35d';g.fillRect(10+14*i,25,8,8);
    }
    g.fillStyle=ink;g.font='bold 12px sans-serif';g.fillText('Composition   /   First draft',11,16);
    g.fillStyle='#ffffff';g.fillRect(107,49,298,231);
    g.fillStyle=ink;g.font='bold 15px serif';g.fillText('A view from the classroom',130,79);
    g.font='12px serif';
    for(const [i,t] of [
      'Beyond the glass a new leaf catches the light.',
      'The wind lifts one corner of a silver curtain.',
      'From my desk I can see a row of palms,',
      'and through them, the tiled roofs of the gate.',
      'The last bell rings. We leave the windows open.'
    ].entries())g.fillText(t,129,107+i*18);
    g.fillStyle='#333e50';g.fillRect(0,255,512,26);
    for(let i=0;i<19;i++){
      g.fillStyle=paint[i%8];g.fillRect(13+19*i,261,14,13);
    }
    g.fillStyle=ink;g.fillRect(0,280,512,164);
    for(let j=0;j<6;j++)for(let i=0;i<14;i++){
      g.fillStyle='#2d3035';g.fillRect(4+i*36,283+j*26,33,23);
      g.fillStyle='#928e85';g.fillRect(4+i*36,305+j*26,33,2);
      g.fillStyle=pearl;g.font='11px sans-serif';
      g.fillText(('1234567890-=+?QWERTYUIOP[]{}ASDFGHJKL:;*<>ZXCVBNM.,/()+-')[(j*14+i)%56],12+i*36,299+j*26);
    }
    g.fillStyle='#292c2e';g.fillRect(143,414,220,23);
    for(let j=0;j<3;j++){
      const x=512+j*212;
      g.fillStyle=j===2?'#f9f9fb':'#fcf6e2';g.fillRect(x,0,212,324);
      g.fillStyle='#283637';g.font='bold 16px serif';
      g.fillText(['Rates of change','Stationary points','Review exercises'][j],x+15,32,183);
      line(x+14,43,x+194,43,'#8a5532');
      for(let i=0;i<18;i++){
        if(!j&&i>=7&&i<15)continue;
        const t=55+i*14;
        g.fillStyle='#666e71';g.font='11px serif';
        if(!(i%3))g.fillText((1+i/3)+'.   '+['y = x³','dy / dx = 3x²','x = 0'][j],x+15,t+2);
        else for(let n=0;n<6;n++)g.fillRect(x+21+n*28,t,15+((n*43+i*7)%11),2.1);
      }
      if(!j)curve(x+105,202,161,101);
    }
    g.fillStyle='#aa4244';g.fillRect(512,324,640,120);
    const palette=['#d44057','#f8772a','#7b4d96','#ecb743','#4f99a1','#cf5258','#e98eb1','#f3e1bf'];
    for(let i=0;i<45;i++){
      g.fillStyle=palette[(i+8)%8];g.beginPath();g.moveTo(513+i*15,324);g.lineTo(528+i*15,324);
      g.lineTo(566+i*15,445);g.lineTo(551+i*15,445);g.fill();
    }
    g.fillStyle='#f7faff';g.fillRect(0,444,560,420);
    g.fillStyle='#4a7186';g.fillRect(0,444,560,33);
    g.fillStyle=pearl;g.font='18px sans-serif';g.fillText('Calculus    /    Functions',16,468);
    curve(289,671,454,327);

    g.fillStyle='#30665b';g.fillRect(560,444,592,420);
    for(let i=0;i<1300;i++){
      g.fillStyle=i%3?'#43524012':'#c8e8d510';
      g.fillRect(560+(i*23%590),444+i*51%419,9+(i%8)*4,5);
    }
    g.fillStyle='#edeada';g.font='italic 32px serif';
    for(const [j,t] of ['f(x) = x³','f′(x) = 3x²','3x² = 0','x = 0'].entries())g.fillText(t,896+j*13,564+j*54);
  });
}

function teachingWall({box,panel,beam,V,buf,lin}){
  const m=(...p)=>box('metal',...p);
  m(0,.923,.093,5.693,1.779,.182,rail);
  panel('study',0,1.068,.221,2.008,1.413,0,'#ffffff',crop(0,444,560,420,1152,864));
  for(const s of sides){
    m(1.87*s,.962,.199,1.698,1.702,.091,'#30403a');
    panel('study',1.878*s,1.022,.249,1.599,1.587,0,pearl,crop(s===1?856:560,445,294,418,1152,864));
    for(const x of [1.037,2.721])m(x*s,.971,.259,.071,1.676,.054,rail);
    m(2.558*s,2.353,.292,.087,.194,.056,s===1?'#4385a0':'#a6382e');
    m(2.53*s,2.878,.183,.34,.391,.331,ink);
    m(2.53*s,2.901,.354,.303,.344,.027,'#202225');
  }
  for(const y of [.914,2.643])m(0,y,.222,5.712,.075,.186,rail);
  m(0,.879,.275,5.7,.04,.247,steel);
  // Low tiled lip with sockets at the base of the teaching wall.
  box('plain',0,0,.396,6.672,.179,.776,'#dacbb8');
  for(let i=-5;i<=5;i++)box('plain',i*.606,.179,.396,.601,.01,.759,'#e2d7c7');
  // The chipped lip and two short leads at the left of the laptop, 00:29.
  for(const x of [.25,.362,.474,.586]){
    box('plain',x,.031,.79,.107,.106,.02,'#ddd1ac');
    if(x>.4){
      for(const s of sides)panel('plain',x+s*.018,.078,.802,.008,.021,0,ink);
      continue;
    }
    const red=x>.3,tint=red?'#ba3723':'#47453d',z=red?.894:.856;
    box('plain',x,.055,.819,.037,.034,.038,red?tint:rail);
    const lead=[V(x,.071,.837),V(x,.045,z-.008),V(x-.026,.008,z),V(x-.267,.006,z+.018),V(-.49,.006,.781)];
    for(let i=1;i<lead.length;i++)beam('plain',lead[i-1],lead[i],.009,.009,tint);
  }
  const chip=lin('#92857a'),lip=buf('plain');
  lip.quad([.251,.179,.786],[.439,.179,.786],[.347,.143,.786],[.273,.157,.786],[0,0,1],uv,chip);
  lip.quad([.305,.171,.787],[.372,.164,.787],[.349,.127,.787],[.335,.142,.787],[0,0,1],uv,chip);
  lip.quad([.251,.19,.776],[.438,.19,.776],[.302,.19,.743],[.287,.19,.754],[0,1,0],uv,chip);
  box('plain',-.547,.189,.366,1.046,.629,.581,cream);
  box('plain',-.547,.813,.366,1.11,.057,.613,'#a1846a');
}

const page=(i=2)=>crop(512+i*212,0,212,324,1152,864);
function laptop({box,buf,lin,plane},x,z,open=true){
  const x0=x-.165,x1=x+.165;
  box('metal',x,.752,z,.347,.014,.238,'#aeb1b0');
  if(!open){
    box('metal',x,.766,z,.347,.009,.238,'#9ca6ad');
    return;
  }
  plane('study',x,.767,z-.034,.32,.141,pearl,crop(0,280,512,164,1152,864));
  box('metal',x,.767,z+.079,.123,.002,.067,'#919b9e');
  const p=(u,v,k)=>[u,.766+v,z-.104-.207*v+k];
  const quad=(m,l,r,h,H,k,c,map=uv)=>buf(m).quad(p(l,h,k),p(r,h,k),p(r,H,k),p(l,H,k),
    [0,.203,.979],map,lin(c));
  box('metal',x,.765,z-.13,.349,.222,.012,'#d4d6d2',0,-.204);
  quad('plain',x0,x1,.018,.209,.003,'#282d32');
  quad('study',x0+.005,x1-.005,.023,.204,.005,'#fafafe',crop(0,0,512,280,1152,864));
  box('plain',x,.977,z-.143,.007,.006,.007,ink);
}

function workbook({box,buf,lin,beam,V},x,z){
  // The page on the right lifts at the binding and curves to the desk.
  const path=[[-.218,.782],[-.13,.785],[-.047,.786],[0,.779],[.009,.808],[.025,.826],[.055,.831],[.113,.82],[.221,.759]];
  box('plain',x,.751,z,.446,.006,.295,'#595145');
  box('plain',x-.11,.757,z,.215,.024,.285,'#eadfca');
  for(let j=0;j<path.length-1;j++){
    const [a,h]=path[j],[b,H]=path[j+1],q=Math.hypot(H-h,b-a);
    const p=(d,y,s)=>[x+d,y,z+s*.142];
    const map=page(j<3?0:1).map(([u,v],k)=>{
      const t=k===1||k===2?b:a;
      return [(513+(j<3?0:212)+210*(t/.22+(j<3?1:0)))/1152,v];
    });
    buf('study').quad(p(a,h,1),p(b,H,1),p(b,H,-1),p(a,h,-1),[(h-H)/q,(b-a)/q,0],map,[1,1,1]);
  }
  beam('plain',V(x-.192,.792,z+.092),V(x-.034,.794,z+.133),.007,.007,'#173926');
  beam('plain',V(x-.034,.794,z+.133),V(x-.021,.794,z+.136),.005,.005,'#ce9359');
}

function pencilCase({buf,lin,box},x,z){
  const point=(u,a)=>[x+u,.757+.056*Math.sin(a),z+.061*Math.cos(a)];
  for(let k=0;k<10;k++){
    const a=k*pi/10,b=(k+1)*pi/10,t=(a+b)/2;
    buf('study').quad(point(-.099,a),point(.099,a),point(.099,b),point(-.099,b),
      [0,Math.sin(t),Math.cos(t)],crop(512,324+12*k,640,12,1152,864),lin(pearl));
    for(const s of sides){
      const edge=buf('plain'),c=lin('#9c2c3e'),v=edge.nv;
      for(const p of [point(s*.099,a),point(s*.099,b),[x+s*.099,.757,z]])edge.v(...p,s,0,0,0,0,...c);
      edge.tri(v,v+1,v+2);
    }
  }
  box('metal',x,.813,z,.197,.004,.005,'#67414d');
  box('metal',x-.07,.818,z,.032,.003,.012,steel);
}

function stationery(W){
  const {box,plane,cyl}=W;
  for(const [x,z] of [[2.48,5.371],[2.531,2.32],[-.969,6.874]]){
    box('plain',x,.752,z,.183,.006,.26,pearl);
    plane('study',x,.759,z,.181,.259,pearl,page());
  }
  // A loose sheet trapped under the computer rolls over the desk edge.
  const fold=[[.444,.687,0],[.446,.725,.14],[.453,.741,.21],[.465,.75,.26],[.489,.754,.34],[.674,.754,1]];
  for(let i=1;i<fold.length;i++){
    const [x,y,u]=fold[i-1],[X,Y,U]=fold[i],d=Math.hypot(X-x,Y-y);
    const map=page().map(([,v],j)=>[(937+210*(j===1||j===2?U:u))/1152,v]);
    const q=(u,h,s)=>[u,h,2.277+.26*(u-.49)+s*.127];
    for(const s of sides)W.buf('study').quad(q(x,y,1),q(X,Y,1),q(X,Y,-1),q(x,y,-1),
      [s*(y-Y)/d,s*(X-x)/d,0],map,[1,1,1]);
  }
  laptop(W,.83,2.344);
  laptop(W,-2.825,3.866);
  laptop(W,2.387,6.915);
  laptop(W,.915,6.94,false);
  workbook(W,-.923,3.803);
  workbook(W,2.377,3.891);
  pencilCase(W,.844,5.238);
  box('plain',.604,.751,5.232,.17,.088,.135,'#c29857');
  box('plain',.604,.788,5.232,.172,.011,.137,'#7a5631');
  plane('plain',.604,.84,5.232,.151,.112,'#ead9ad');
  for(let i=0;i<3;i++)box('plain',.606,.841,5.21+i*.013,.082-i*.013,.002,.006,'#5d4836');
  stack(W,.713,.752,5.473,6,2);
  for(const [x,z,y] of [[.713,5.473,.818],[1.023,5.467,.752]]){
    box('plain',x,y,z,.201,.012,.263,pearl);
    plane('study',x,y+.014,z,.198,.261,pearl,page());
  }
  for(const [x,z,c,n] of [[1.111,5.223,'#565a54',16],[2.133,5.43,'#ac2545',10],[-.661,5.438,'#bc5d19',10],[-2.57,6.91,'#299b9b',10]]){
    cyl('metal',x,.753,z,.039,.168,c,n);
    cyl('metal',x,.921,z,.04,.038,cream,n,.035);
    cyl('metal',x,.959,z,.031,.006,cream,n);
    box('metal',x,.912,z-.036,.015,.032,.013,rail);
  }
  // The next desk beyond the workbook, 00:30–32.
  cyl('metal',-1.195,.752,2.492,.034,.165,'#e55d11',10);
  cyl('plain',-1.195,.917,2.492,.029,.026,'#952710',10);
  box('plain',-.981,.752,2.287,.318,.017,.214,'#393738');
  box('plain',-.993,.752,2.504,.181,.024,.089,ink);
  plane('study',-.974,.777,2.504,.126,.085,pearl,crop(0,280,214,164,1152,864));
  plane('plain',-1.059,.777,2.504,.035,.063,'#899184');
  box('plain',-.695,.752,2.381,.227,.057,.298,'#4d584b');
  box('plain',-.691,.758,2.388,.224,.045,.292,pearl);
  box('plain',-.638,.763,2.546,.081,.004,.048,'#c5e030',-.33);
}

function stool({box,beam,V},shadow,x,z,books){
  const blue='#203a91';
  box('plain',x,.411,z,.335,.054,.335,blue);
  for(const s of sides){
    for(const t of sides)beam('plain',V(x+s*.173,.004,z+t*.173),V(x+s*.131,.421,z+t*.131),.049,.052,blue);
    box('plain',x,.137,z+s*.158,.322,.038,.033,blue);
    box('plain',x+s*.158,.137,z,.033,.038,.322,blue);
  }
  if(books)box('plain',x,.465,z,.212,.033,.292,pearl,-.21);
  shadow(x,z,.333,.339,.37);
}

// Soft schoolbags hanging from the end of a desk. A single tapered
// surface forms the bag, with a loop, two straps and a zipped pocket.
function bag({box,beam,V,buf,lin},shadow,x,z,n){
  const X=x+.421,b=buf('plain'),fabric=n%2?'#202737':'#302d30';
  const shape=[[.118,.68],[.146,.942],[.279,1],[.533,.967],[.582,.72],[.602,.15]];
  const p=(r,t)=>[X+.101*shape[r][1]*Math.sin(t),shape[r][0],z+.143*shape[r][1]*Math.cos(t)];
  for(let i=0;i<12;i++){
    const a=i*pi/6,c=(i+1)*pi/6;
    for(let j=0;j<5;j++){
      const t=a+pi/12,h=j===4?.832:j===3?.38:0;
      b.quad(p(j,a),p(j,c),p(j+1,c),p(j+1,a),[Math.sin(t),h,Math.cos(t)],uv,lin(fabric));
    }
  }
  box('plain',X,.598,z,.032,.01,.042,ink);
  box('plain',X+.098,.178,z,.059,.231,.213,fabric);
  box('metal',X+.127,.366,z,.011,.011,.217,'#5c6268');
  box('plain',X+.134,.284,z,.009,.042,.073,n===1?'#925c44':'#617480');
  for(const s of sides){
    beam('plain',V(X,.58,z+s*.063),V(x+.339,.689,z+s*.041),.022,.022,fabric);
    beam('plain',V(X-.042,.558,z+s*.102),V(X-.132,.323,z+s*.094),.043,.033,fabric);
    beam('plain',V(X-.132,.323,z+s*.094),V(X-.042,.148,z+s*.084),.037,.03,fabric);
  }
  box('plain',x+.337,.687,z,.025,.012,.137,fabric);
  shadow(X,z,.224,.294,.22);
}

function files({box},shadow,x,z){
  box('plain',x,.005,z,.292,.023,.265,'#28386d');
  for(const s of sides)box('plain',x,.027,z+s*.13,.285,.229,.015,'#222e66');
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.092;
    box('plain',u,.019,z,.014,.311,.225,'#2f4691');
    box('plain',u+.037,.028,z,.046,.287-i*.017,.18,paint[i]);
    box('plain',u,.029,z+.147,.086,.275,.021,'#263979');
    box('plain',u,.077,z+.16,.055,.114,.003,pearl);
  }
  shadow(x,z,.35,.292);
}

function desks(W,shadow){
  const {box,plane,art}=W;
  const surfaces=[];
  for(const [i,x] of xs.entries())for(const [j,z] of zs.entries()){
    const k=4*i+j;
    studySet(W,shadow,x,z,{chair:k!==11&&k!==3});
    const profile=[];
    surfaces.push(profile);
    if([0,3,6,9,11,14].includes(k))bag(W,shadow,x,z,k);
    if([0,3,7].includes(k)){
      stack(W,x-.092,.752,z,k,2+k%4);
      profile.push([-.092,0,.224,.295]);
    }
    if(k===4)profile.push([-.061,-.073,.33,.218],[.225,.021,.23,.314],[-.075,.144,.181,.089],[-.275,.132,.074,.074]);
    if([1,8,11,15].includes(k))profile.push([0,0,.37,.245]);
    if(k===5||k===13)profile.push([0,0,.45,.288]);
    if(k===10)profile.push([.01,-.139,.23,.136],[.274,-.157,.102,.108]);
    if([2,6,7,12].includes(k)){
      plane('study',x+.116,.759,z-.05,.188,.268,pearl,page());
      box('plain',x+.116,.752,z-.05,.192,.006,.271,pearl);
      profile.push([.116,-.05,.198,.275]);
    }
    if(k%3===0||k===8){
      box('plain',x,.614,z+.211,.389,.049,.078,pearl);
      box('plain',x,.664,z+.215,.407,.023,.077,k===8?'#203d87':paint[k%8]);
    }
  }
  art('ash',640,432,(g,w,h)=>{
    g.fillStyle='#d8d8d1';g.fillRect(0,0,w,h);
    for(const [i,profiles] of surfaces.entries()){
      g.save();g.translate(80+Math.floor(i/4)*160,54+(i%4)*108);
      g.beginPath();g.rect(-80,-54,160,108);g.clip();
      const a=g.createLinearGradient(-80,0,80,0);
      a.addColorStop(0,'#fffff94d');a.addColorStop(1,'#6c788312');
      g.fillStyle=a;g.fillRect(-80,-54,160,108);
      g.shadowBlur=7;g.shadowColor='#362d24';g.fillStyle='#433b3661';
      for(const [x,z,w,d] of profiles)g.fillRect((x-w/2)*230,(z-d/2)*234,w*230,d*234);
      g.restore();
    }
  });
  for(const [i,x] of xs.entries())for(const [j,z] of zs.entries()){
    const u=i/4,v=1-j/4;
    plane('ash',x,.7518,z,.695,.46,'#ffffff',[[u,v-.25],[u+.25,v-.25],[u+.25,v],[u,v]]);
  }
  for(const [x,z] of [[3.15,3.044],[.84,7.48],[-2.76,7.48],[3.443,7.814],[4.46,6.953]])stool(W,shadow,x,z,x>0);
  files(W,shadow,1.922,2.711);files(W,shadow,.241,5.36);files(W,shadow,2.989,6.346);
  studySet(W,shadow,.655,9.25,{chair:false});
  box('plain',.655,.751,9.25,.682,.013,.453,'#74695f');
}

function closeUps({box,cyl,plane,beam,V,mats}){
  // Calculator, folded loose leaf and a small candy with a paper stick.
  box('plain',.907,.754,5.384,.084,.021,.127,ink,-.14);
  box('plain',.912,.776,5.421,.066,.004,.036,'#879a83',-.14);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)
    box('plain',.906+(i-1.5)*.017,.775,5.335+j*.016,.011,.006,.009,i===3?'#8394a6':'#646b71');
  cyl('plain',1.031,.755,5.328,.025,.027,'#c74c36',12,.022);
  beam('plain',V(1.035,.763,5.331),V(1.128,.761,5.365),.005,.005,pearl);
  // Mesh zip pouch over a couple of pens at the foot of the workbook.
  const mesh=mats.pouch=mats.metal.clone();
  mesh.transparent=true;mesh.opacity=.62;
  for(const s of sides){
    const x=-.92+s*.205;
    box('plain',x,.752,4.036,.205,.022,.127,pearl);
    plane('study',x,.775,4.036,.205,.123,pearl,page());
  }
  for(let i=0;i<3;i++)box('plain',-1.107,.78,4.004+i*.032,.159,.009,.009,paint[i]);
  box('pouch',-1.107,.776,4.04,.217,.041,.105,'#393d40');
  for(const s of sides){
    box('plain',-1.107,.807,4.04+s*.052,.224,.014,.013,ink);
    box('plain',-1.107+s*.108,.777,4.04,.014,.042,.109,ink);
  }
  box('metal',-1.031,.817,3.988,.026,.009,.009,steel);
}

export function makeCA(W){
  const shadow=room(W);
  lesson(W);teachingWall(W);stationery(W);
  cards(W);curtains(W);corner(W,shadow);
  desks(W,shadow);closeUps(W);
}
