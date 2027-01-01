// Bilingual secondary, 2024–25 independent reading. See docs/secondary-rooms.md.
import {roomFittings} from './school-details.js';
import {roomShell,bookcase,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';

export const secondaryViews=[
  [.18,1.55,.88,180,-8,66],[3.91,1.61,8.51,-28,-7,62],
  [.012,1.187,6.02,33,-26,39],[-3.85,1.73,2.66,133,-7,60],
  [2.75,1.56,7.27,194,1,57],[1.74,1.57,1.81,-133,22,57]
];

// Both the reading gallery and the festival show these independent T feet,
// dark end caps, pale wood edges, open shelf and matching steel chair.
export function studySet(W,shadow,x,z,{seat=.56,width=.695,desk=true,chair=true}={}){
  const p=(...args)=>W.box('plain',...args),frame='#bec0b8',edge='#ac8561';
  const leg=(z,w,d,h)=>{
    for(const s of [-1,1]){
      const X=x+s*w;
      shadow(X,z,.065,d,.56);
      p(X,.01,z,.045,.039,d,frame,0,0,0,true);
      for(const a of [-1,1])p(X,.002,z+a*d/2,.05,.052,.046,ink);
      p(X,(h-.002)/2,z,.036,.051,h-.049,frame,0,pi/2,0,true);
    }
  };
  if(desk){
    shadow(x,z,.57,.37,.15);
    leg(z,.252,.475,.64);
    p(x,.388,z-.033,.488,.023,.026,frame);
    p(x,.594,z,.616,.121,.403,'#c0c2bc');
    W.panel('plain',x,.603,z+.206,.554,.109,0,'#444641');
    p(x,.596,z+.191,.612,.014,.05,steel);
    p(x,.714,z,width-.006,.009,.455,'#8e9289');
    p(x,.723,z,width,.028,.46,'#edeeee');
  }
  if(!chair)return;
  z+=seat;
  leg(z,.151,.359,.413);
  p(x,.408,z,.401,.012,.36,edge);
  p(x,.42,z,.401,.011,.36,trim);
  for(const s of [-1,1]){
    p(x+s*.151,.377,z+.08,.023,.03,.22,frame);
    p(x+s*.151,.383,z+.201,.026,.406,.022,frame,0,.114);
  }
  p(x,.644,z+.202,.396,.176,.022,edge,0,.114);
  p(x,.644,z+.2,.398,.177,.019,trim,0,.114);
  p(x,.648,z+.213,.391,.168,.004,trim,0,.114);
  for(const s of [-1,1])W.panel('plain',x+.15*s,.755,z+.233,.012,.012,0,steel);
}

// A pleated curtain beside the windows, or behind the side cupboard.
export function blueCurtain(W,x,z,w,colour='#224381'){
  const n=Math.ceil(w/.085);
  W.box('metal',x,3.12,z,.045,.042,w+.16,steel);
  for(let i=0;i<n;i++){
    const v=z-w/2+w*(i+.5)/n;
    W.box('plain',x+.018*Math.sin(i*.82),.925+.022*Math.sin(i),v,.033,2.2,w/n*1.35,colour,i%2?.58:-.58);
    if(i%2===0)W.box('metal',x,3.105,v,.046,.05,.012,ink);
  }
}

// Grade 7–8 Open House. The paper colours and spacing are approximate.
// The headings are legible in the gallery. The worksheets use abstract lines.
function writingDisplay(g){
  const colours=['#883d52','#326c94','#cc7134','#469386'];
  g.fillStyle='#efbf43';g.fillRect(0,0,480,256);
  for(let i=0;i<60;i++){
    g.fillStyle=colours[i%4];
    for(const y of [0,248])g.fillRect(i*8,y,8,8);
    if(i<32)for(const x of [0,472])g.fillRect(x,i*8,8,8);
  }
  g.font='bold 33px sans-serif';g.textAlign='center';
  for(const [i,ch] of [...'HOW TO WRITE'].entries()){
    if(ch===' ')continue;
    const x=42+i*36;
    g.fillStyle=pearl;g.fillRect(x-16,14,33,42);
    g.fillStyle=colours[i%3];g.fillText(ch,x,47);
  }
  function card(x,y,w,angle=0){
    g.save();g.translate(x,y);g.rotate(angle);
    g.fillStyle=pearl;g.fillRect(-w/2,-16,w,32);
    g.fillStyle=ink;g.fillRect(-w*.41,-12,w*.7,5);
    g.fillStyle=steel;
    for(let i=0;i<3;i++)g.fillRect(-w*.41,-3+i*5,w*.82,2);
    g.restore();
  }
  for(let i=0;i<5;i++)card(60+i*90,81,84);
  for(const x of [60,420])for(const y of [137,207])card(x,y,78);
  for(let j=0;j<3;j++)for(let i=j-2;i<=2-j;i++)
    card(240+52*i,124+j*49+6*i*i,39,i*.22);
}

export function readingBoard(W,x,z,w,title,shade,seed,yaw=pi){
  const key='display'+seed;
  W.art(key,480,256,(g,a,b)=>{
    if(title==='HOW TO WRITE')return writingDisplay(g);
    g.fillStyle='#dcc792';g.fillRect(0,0,a,b);
    g.fillStyle=shade;g.fillRect(6,6,a-12,b-12);
    g.fillStyle=pearl;g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(title,240,40);
    for(let i=0;i<12;i++){
      const n=i+seed;
      g.save();g.translate(44+(i%6)*78,97+91*Math.floor(i/6));g.rotate(.06*Math.sin(n*7));
      g.fillStyle='#16171966';g.fillRect(-29,-37,64,82);
      g.fillStyle=[pearl,'#f5e3d0','#cbe2de'][n%3];g.fillRect(-32,-40,64,82);
      g.fillStyle=paint[(n+seed*2)%8];g.fillRect(-26,-33,52,5);
      if(n%4===0){
        for(let i=0;i<4;i++)g.fillRect(-22+12*i,3,(9-i),-(5+5*((i+n)%5)));
      }else if(n%4===1){
        g.fillRect(-22,-21,44,24);
        g.fillStyle='#dfe6be';g.beginPath();g.moveTo(-22,3);g.lineTo(-7,-10);g.lineTo(22,3);g.fill();
      }else{
        g.beginPath();g.arc(0,-10,8+n%6,0,pi*2);g.fill();
        g.fillStyle='#fff8dd';g.fillRect(-7,-14,14,8);
      }
      g.fillStyle=ink;
      for(let j=0;j<5;j++)g.fillRect(-25,11+j*5,32+(n*27+j*7)%19,1.6);
      g.restore();
    }
  });
  W.panel(key,x,1.02,z,w,1.33,yaw);
}

// Grade 8 open day, April 2021. Keep the earlier classroom fittings here
// so the shared drama and robotics desks stay unchanged.
function openDay(W,p,shadow){
  // Interlocking green bins with an overhanging lip and blue finger pull.
  const x=4.404,z=1.876;
  shadow(x,z,.48,1.741);
  p(x,.014,z,.392,.864,1.674,'#b6b6ae');
  p(x,.878,z,.43,.048,1.711,pearl);
  for(let j=-2;j<=2;j++){
    const v=z+j*.331;
    p(x-.194,.068,v,.032,.8,.326,'#e3e0d8');
    p(x-.218,.764,v,.019,.035,.087,steel);
    for(let k=0;k<[4,5,6,5,6][j+2];k++){
      const y=.927+k*.106,u=v+.007*Math.sin(j*3+k);
      p(x,y,u,.353,.099,.303,k%2?'#33b641':'#39b23a');
      p(x,y+.084,u,.379,.022,.321,'#5ccb45');
      W.panel('plain',x-.178,y+.039,u,.137,.048,-pi/2,'#197c60');
      W.panel('plain',x-.18,y+.046,u,.096,.032,-pi/2,'#4193c5');
    }
  }
  // Grade 8 parent day. The window stool has a tall opening and
  // a small dark badge. The rear row has a second crossbar.
  function stool(x,z,i,windowSide=false){
    const blue=i%2?'#214fa1':'#255cc2';
    shadow(x,z,.351,.338,.32);
    p(x,.415,z,.32,.038,.318,blue);
    W.plane('plain',x,.455,z,.031,.02,'#194070');
    if(windowSide){
      W.panel('plain',x,.384,z-.154,.074,.034,pi,ink);
      W.panel('plain',x,.397,z-.156,.053,.009,pi,'#d7c187');
    }
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        W.beam('plain',W.V(x+s*.153,.008,z+t*.152),W.V(x+s*.124,.429,z+t*.124),.064,.061,blue,true);
        p(x+s*.153,0,z+t*.152,.067,.019,.063,'#173b81');
      }
      for(const h of windowSide?[.054,.371]:[.054,.226,.371]){
        // Both ends of each rail sit inside the splayed legs.
        const a=.156-h*.073;
        p(x+s*a,h,z,.048,.053,2*a,blue,0,0,0,true);
        p(x,h,z+s*a,.047,.053,2*a,blue,pi/2,0,0,true);
      }
    }
  }
  for(const [i,u] of [-2.956,-2.43,-1.904,-1.378,.42,.96,1.5,2.04].entries())stool(u,9.276,i);
  for(let i=0;i<2;i++)stool(4.386,3.124+.473*i,i,true);
  // A potted plant stands behind the seats in the parent row.
  shadow(-3.562,9.298,.435,.411,.5);
  W.cyl('plain',-3.562,.005,9.298,.112,.279,'#955434',12,.166);
  W.cyl('plain',-3.562,.284,9.298,.17,.042,'#bb7745',12);
  W.cyl('plain',-3.562,.327,9.298,.147,.006,'#635046',12);
  W.cyl('plain',-3.562,.321,9.298,.019,1.037,'#5e6632',7,.005);
  for(let j=0;j<26;j++){
    const a=j*2.4,h=.681+j*.027,r=.068+.042*Math.cos(j);
    const x=-3.562+r*Math.cos(a),z=9.298-r*Math.sin(a);
    W.beam('plain',W.V(-3.562,h-.117,9.298),W.V(x,h,z),.007,.007,'#556937',true);
    const c=['#396447','#37613f','#52794b'][j%3];
    p(x+.049*Math.cos(a),h+.017,z-.049*Math.sin(a),.128,.008,.061,c,a,0,.29);
    p(x+.146*Math.cos(a),h+.005,z-.146*Math.sin(a),.103,.008,.048,c,a,0,-.64);
  }

  // Clock and wall strip above the report boards. Bag panels occupy
  // the remaining strip in the same atlas. No names or school seals.
  W.art('visitorDay',768,384,g=>{
    g.fillStyle='#236277';g.fillRect(0,0,768,112);
    g.fillStyle=pearl;g.font='bold 31px sans-serif';g.textAlign='center';
    g.fillText('我们的价值观',126,68);
    g.font='22px sans-serif';
    g.fillText('富强   民主   文明   和谐    自由   平等   公正   法治',500,48);
    g.fillText('爱国   敬业   诚信   友善',496,83);
    for(const [r,c] of [[114,'#774530'],[106,'#bd9875'],[101,'#fffcf2']]){
      g.fillStyle=c;g.beginPath();g.arc(129,250,r,0,2*pi);g.fill();
    }
    g.save();g.translate(129,250);
    for(let i=0;i<60;i++){
      g.fillStyle=ink;g.fillRect(-1,-99,2,i%5?5:11);
      g.rotate(pi/30);
    }
    g.fillRect(-69,-3,74,6);g.rotate(.81);g.fillRect(-2,-86,4,89);g.restore();
    g.fillStyle=ink;g.font='bold 36px sans-serif';
    g.fillText('团  结  一  心',385,169);g.fillText('乘  风  破  浪',648,169);
    for(const [i,base,accent] of [[0,'#142139','#e0ac39'],[1,'#517275','#9bb5a8']]){
      g.save();g.translate(276+i*222,197);
      g.fillStyle=base;g.fillRect(0,0,205,186);
      g.fillStyle=accent;g.beginPath();g.moveTo(0,120);g.quadraticCurveTo(32,-12,205,27);
      g.lineTo(205,45);g.quadraticCurveTo(74,23,0,165);g.fill();
      g.fillStyle='#bdc5bc';g.lineWidth=4;g.strokeStyle='#bdc5bc';g.beginPath();
      g.arc(111,101,21,0,pi*2);g.stroke();g.fillRect(101,96,20,9);
      g.restore();
    }
  });
  W.mats.visitorDay.alphaTest=.42;
  const cut=(u,v,w,h)=>[[u,v+h],[u+w,v+h],[u+w,v],[u,v]].map(([a,b])=>[a/768,1-b/384]);
  W.panel('visitorDay',.11,2.921,9.572,3.118,.343,pi,'#ffffff',cut(1,1,766,110));
  W.panel('visitorDay',.11,2.417,9.553,.49,.49,pi,'#ffffff',cut(10,131,238,238));
  for(const s of [-1,1])
    W.panel('visitorDay',.11+s*.988,2.529,9.555,1.364,.314,pi,'#ffffff',cut(s>0?274:534,119,221,66));
  // Metallic cups on top of the class bookshelf.
  for(const [i,u] of [3.757,4.064].entries()){
    const color=i?'#c98b43':'#b9c4cc';
    p(u,2.28,9.33,.154,.058,.135,ink);
    W.cyl('metal',u,2.338,9.33,.044,.109,color,10,.019);
    W.cyl('metal',u,2.447,9.33,.024,.151,color,12,.082);
    W.cyl('plain',u,2.599,9.33,.069,.002,'#866944',12);
    for(const d of [-1,1])W.beam('metal',W.V(u+d*.053,2.508,9.33),W.V(u+d*.108,2.595,9.33),.011,.011,color);
  }
  return (x,z,s,variant)=>{
    const dark=variant?'#415f62':'#162338',edge=variant?'#94b6b0':'#d9a838';
    const X=x+s*.389;
    shadow(X,z,.193,.283,.37);
    // A folded webbing handle loops over the hook beneath the desktop.
    p(x+s*.336,.651,z,.089,.013,.032,steel);
    for(const d of [-1,1]){
      W.beam('plain',W.V(x+s*.365,.67,z),W.V(X,.537,z+.069*d),.016,.019,ink);
      p(X-s*.054,.165,z+.078*d,.024,.351,.031,ink);
      p(X-s*.051,.053,z+.085*d,.019,.132,.017,ink,0,-.19*d);
    }
    p(X,.18,z,.137,.305,.286,dark);
    for(let j=0;j<5;j++){
      p(X,.484+.019*j,z,.139-.002*j*j,.021,.288-.009*j*j,dark);
      p(X,.181-.01*j,z,.139-.002*j*j,.011,.288-.006*j*j,dark);
    }
    p(X+s*.07,.177,z,.064,.301,.259,dark);
    p(X+s*.074,.474,z,.054,.018,.226,edge);
    W.panel('visitorDay',X+s*.103,.197,z,.256,.281,s*pi/2,'#ffffff',cut(277+222*variant,198,203,184));
    for(const d of [-1,1]){
      p(X,.25,z+.144*d,.102,.126,.016,dark);
      p(X,.371,z+.144*d,.103,.013,.016,edge);
      p(X,.496,z+.143*d,.122,.029,.005,edge);
      p(X+s*.051,.417,z+.152*d,.014,.052,.009,steel);
    }
  };
}

export function makeSecondary(W){
  const {box,art,panel,plane}=W;
  const {block:p,shadow}=roomShell(W,9.6,9.6,3.72,{doorway:{z:1.51,width:1.66,height:2.46}});
  roomFittings(W,9.6,9.6,3.72,{z:1.51,width:1.66},{side:1});
  const backpack=openDay(W,p,shadow);
  const navy='#244381';
  blueCurtain(W,4.443,.73,.65);
  blueCurtain(W,4.443,8.78,.74);
  blueCurtain(W,-4.625,5.67,4.9,'#1c335e');
  // Above the pale side cabinets, colourful work hangs from a cord.
  p(-4.526,.02,5.67,.476,.83,4.86,'#cdb892');
  p(-4.519,.842,5.67,.535,.044,4.96,'#e9d5af');
  for(let i=0;i<10;i++){
    const z=3.49+i*.484;
    p(-4.276,.097,z,.04,.732,.478,'#e1c9a6');
    p(-4.244,.69,z,.034,.031,.128,steel);
    p(-4.437,.889,z,.261,.079,.413,i%4?'#a84838':navy);
    p(-4.488,2.21-.115*Math.sin(i*.35),z,.008,.36,.316,paint[i%8],0,.035*Math.sin(2*i));
    p(-4.47,2.55-.115*Math.sin(i*.35),z,.02,.061,.018,trim);
  }
  for(let i=0;i<9;i++)W.beam('plain',W.V(-4.49,2.58-.115*Math.sin(i*.35),3.49+i*.484),
    W.V(-4.49,2.58-.115*Math.sin((i+1)*.35),3.974+i*.484),.008,.008,trim);
  p(-4.642,.03,8.76,.26,2.32,1.08,steel);
  p(-4.492,.043,8.76,.05,2.21,1,'#257d73');
  p(-4.456,1.33,8.83,.03,.683,.28,'#9eb9bf');
  p(-4.417,.951,8.44,.091,.026,.157,ink);
  for(const s of [-1,1])p(1.22*s,3.275,4.8,.355,.445,9.59,pearl);
  for(const [i,title,c] of [[0,'READING LOG','#304046'],[1,'HOW TO WRITE','#dd9e3d'],[2,'BOOK CLUB','#324643']])
    readingBoard(W,2.54-i*2.43,9.571,2.24,title,c,i);
  for(let i=0;i<2;i++){
    const x=3.75+i*.36;
    p(x,.05,9.36,.354,2.23,.364,'#bbbdb4');
    for(let j=0;j<6;j++){
      const y=.099+j*.36;
      for(let k=0;k<5;k++){
        const X=x+(k-2)*.06;
        p(X,y,9.214,.053,.312,.261,j<4?'#ae354a':paint[(j+k)%8]);
        panel('plain',X,y+.085,9.082,.036,.149,pi,pearl);
      }
      p(x,y-.024,9.21,.35,.024,.29,trim);
    }
  }

  // Screen, exposed projector cage and suspended A/C above the book reports.
  // Desk with dark cable ports and a small pile of marking sheets.
  const front=.809;
  shadow(-1.9,front,1.67,.69);
  p(-1.9,.031,front,1.62,.817,.643,'#d6c4ab');
  p(-1.9,.848,front,1.711,.041,.725,'#e8dcc7');
  p(-1.9,.07,front-.329,1.561,.651,.029,'#797169');
  for(const x of [-2.47,-1.34]){
    W.cyl('metal',x,.889,front+.165,.036,.004,ink,10,.036,2);
    p(x,.89,front-.069,.222,.02,.272,navy);
    for(let i=0;i<4;i++)p(x,.911+i*.004,front-.055,.217,.004,.266,pearl,.024*(i-2));
  }
  p(-1.802,.89,front+.09,.1,.032,.11,'#a54138');
  p(-1.92,.891,front-.075,.22,.009,.011,navy,.13);
  p(0,.906,.035,5.08,1.44,.067,'#316058');
  // Two sliding leaves and their brass rails flank the teaching screen.
  // The right eraser is blue, the one on the left is red (CA 01:02).
  const brass='#b39a6a';
  for(const s of [-1,1]){
    box('metal',0,s===1?2.34:.876,.069,5.132,.05,.083,brass);
    p(0,s===1?2.33:.922,.112,5.132,.009,.017,ink);
    p(s*2.53,.889,.074,.029,1.475,.042,brass);
    p(s*1.914,.927,.103,.82,1.398,.047,'#325f55');
    for(const x of [1.497,2.326])box('metal',s*x,.923,.135,.027,1.406,.028,brass);
    p(s*1.497,1.514,.157,.016,.103,.02,ink);
    p(s*1.497,1.534,.171,.009,.065,.012,steel);
    p(s*2.418,2.104,.096,.086,.171,.057,ink);
    p(s*2.418,2.111,.128,.081,.155,.026,s>0?'#4890ca':'#c35156');
    p(s*2.422,2.424,.124,.287,.354,.2,'#1e2228');
    for(let j=0;j<8;j++)panel('plain',s*2.422,2.479+j*.032,.226,.236,.009,0,'#31363c');
    p(s*2.422,2.78,.028,.014,.741,.015,steel);
  }
  // A shallow tan supply basket and a small green bottle on the desk
  // in the Grade 8 open class. Keep the aisle clear in front of it.
  p(-1.884,.891,.696,.405,.015,.211,trim);
  for(const s of [-1,1]){
    p(-1.884+s*.196,.903,.696,.012,.084,.211,'#ccb689');
    for(let j=0;j<5;j++)p(-1.884,.905+j*.018,.696+s*.099,.39,.011,.011,'#ceba95');
    for(let j=-4;j<=4;j++)p(-1.884+j*.043,.905,.696+s*.099,.007,.082,.011,'#ceba95');
  }
  W.cyl('plain',-1.57,.89,.691,.032,.151,'#99c857',10,.029,0);
  W.cyl('plain',-1.57,1.041,.691,.03,.03,trim,10,.02,2);
  p(0,2.398,.164,3.06,.116,.141,steel);
  p(0,.925,.151,2.94,1.484,.028,ink);
  art('lesson',640,320,(g,w,h)=>{
    g.fillStyle='#edf2e5';g.fillRect(0,0,w,h);
    g.fillStyle='#285161';g.font='bold 43px sans-serif';g.fillText('Independent reading',32,61);
    g.font='25px sans-serif';
    ['Where does your story take place?','How does your character change?','Find three words to look up.'].forEach((t,j)=>{
      g.fillStyle=paint[j];g.fillRect(36,107+j*67,12,12);
      g.fillStyle=ink;g.fillText(t,68,123+j*67);
    });
  },true);
  panel('lesson',0,.966,.172,2.873,1.386);
  bookcase(W,3.64,.286,1.64,1.93,5,2);
  for(const x of [-.144,.144])box('metal',x,2.938,3.34,.024,.78,.024,steel);
  p(0,2.88,3.34,.483,.167,.363,'#545960');
  p(-.131,2.93,3.143,.102,.088,.075,'#101a2a');
  p(-.131,2.946,3.101,.061,.059,.018,'#637990');
  for(let i=0;i<11;i++)panel('plain',-.17+i*.034,2.923,3.531,.018,.074,0,ink);
  p(0,3.296,6.4,1.21,.424,.97,trim);
  for(let j=0;j<12;j++)p(0,3.27,6.039+j*.066,1.04,.035,.042,steel);
  // A second, higher rail across the window carries the display cards.
  for(let j=0;j<6;j++){
    const z=2.18+.969*j;
    p(4.553,2.542,z,.034,.463,.32,pearl);
    panel('plain',4.534,2.886,z,.238,.066,-pi/2,paint[j]);
    for(let i=0;i<4;i++)panel('plain',4.534,2.61+.063*i,z,.167+.024*((j+i)%3),.03,-pi/2,paint[(j+3)%8]);
  }
  p(-3.635,.025,.278,.608,2.077,.496,'#e4e2d7');
  p(-3.635,1.745,.536,.509,.282,.022,ink);
  for(let i=0;i<6;i++)p(-3.635,1.77+i*.044,.562,.491,.022,.036,steel,0,-.4);
  // Reading folder, handout, pencil case, pen and a few open readers.
  art('pages',384,256,(g,w,h)=>{
    g.fillStyle='#fffbed';g.fillRect(0,0,w,h);
    g.fillStyle='#babab0';g.fillRect(189,0,6,h);
    for(const i of [0,192]){
      g.fillStyle=navy;g.font='bold 14px serif';g.fillText(i?'On the lake':'The river',i+18,25);
      g.fillStyle=ink;
      for(let j=0;j<24;j++)g.fillRect(i+18,42+8*j,j%6===5?90:145+(j%3)*5,1.85);
    }
  });
  for(let row=0;row<5;row++)for(let i=0;i<6;i++){
    const n=i+6*row,x=(i-2.5)*1.25,z=2.41+1.301*row;
    studySet(W,shadow,x,z,{seat:.497+.065*Math.cos(n*5),width:.66});
    // Slim exercise books visible inside the formerly dark cubbies.
    if(n%4!==1)for(let k=0;k<2+n%3;k++){
      const X=x+.072*Math.cos(n*3+k*.28),Z=z+.18+.008*Math.sin(k+n);
      p(X,.611+.021*k,Z,.301,.016,.09,pearl);
      const c=paint[(n+k)%8];
      plane('plain',X,.628+.021*k,Z,.304,.094,c);
      panel('plain',X,.625+.021*k,Z+.046,.304,.005,0,c);
    }
    if((i===0&&row!==0)||(i===5&&row!==2))backpack(x,z,i===5?1:-1,n===11||n===18?1:0);
    if([1,6,9,15,17,20,24,27].includes(n)){
      const X=x+.281,Z=z-.117;
      W.cyl('plain',X,.752,Z,.039,.181,n%2?'#c4d7b0':'#d4d8da',12,.039,0);
      W.cyl('plain',X,.933,Z,.036,.021,steel,12,.026,0);
      W.cyl('plain',X,.954,Z,.031,.029,[navy,'#80b743','#a64042'][n%3],12,.031,2);
      panel('plain',X,.813,Z-.041,.034,.051,pi,paint[n%8]);
    }
    if(n===2||n===4)continue;
    p(x+.069,.752,z,.278,.031,.33,'#586abc',.065*Math.sin(n));
    plane('plain',x+.171,.784,z+.129,.048,.032,pearl);
    p(x-.197,.754,z-.126,.222,.05,.077,paint[(n*5)%8],.2*Math.cos(n));
    p(x-.195,.804,z-.126,.182,.005,.007,ink,.2*Math.cos(n));
    if(n%3!==2){
      p(x+.051,.785,z+.029,.348,.026,.226,'#dcc9aa');
      p(x+.051,.784,z+.029,.355,.004,.23,paint[n%8]);
      plane('pages',x+.051,.812,z+.029,.343,.221);
    }else p(x-.124,.755,z,.011,.012,.15,ink,.23);
  }
}

export function secondaryExit(x,z){
  // Clear the stools in the parent row before turning into a desk aisle.
  if(x< -4.18&&z>9.12)return [-4.08,z];
  if(z>8.765)return [x,8.69];
  if(z>1.85){
    const aisle=x< -3?-3.933:x>3?3.906:1.25*Math.round(x/1.25)+.01;
    return Math.abs(x-aisle)>.054?[aisle,z]:[x,1.61];
  }
  // Keep the return line between the teaching desk and the first row.
  if(x< -4.35&&z<.98)return [-4.19,z];
  if(z<1.48)return x>3.91?[3.55,z]:[x,1.68];
}
