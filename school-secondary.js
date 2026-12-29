// Bilingual secondary, 2024–25 independent reading. See docs/secondary-rooms.md.
import {roomShell,bookcase,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';

export const secondaryViews=[
  [.18,1.55,.88,180,-8,66],[3.91,1.61,8.51,-28,-7,62],
  [.012,1.187,6.02,33,-26,39],[-3.85,1.73,2.66,133,-7,60],
  [2.75,1.56,7.27,194,1,57],[1.74,1.57,1.81,-133,22,57]
];

// Both the reading gallery and the festival show these independent T feet,
// dark end caps, pale wood edges, open shelf and matching steel chair.
export function studySet(W,shadow,x,z,{seat=.56,desk=true,chair=true}={}){
  const p=(...args)=>W.box('plain',...args),frame='#bec0b8',edge='#ac8561';
  const leg=(z,w,d,h)=>{
    for(const s of [-1,1]){
      const X=x+s*w;
      shadow(X,z,.065,d,.56);
      p(X,.01,z,.045,.039,d,frame);
      for(const a of [-1,1])p(X,.002,z+a*d/2,.05,.052,.046,ink);
      p(X,.049,z,.036,h-.049,.051,frame);
    }
  };
  if(desk){
    shadow(x,z,.57,.37,.15);
    leg(z,.252,.475,.64);
    p(x,.388,z-.033,.488,.023,.026,frame);
    p(x,.594,z,.616,.121,.403,'#c0c2bc');
    p(x,.603,z+.201,.554,.109,.01,'#444641');
    p(x,.596,z+.191,.612,.014,.05,steel);
    p(x,.714,z,.689,.009,.455,'#8e9289');
    p(x,.723,z,.695,.028,.46,'#edeeee');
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
  for(const s of [-1,1])p(x+.15*s,.755,z+.233,.012,.012,.006,steel);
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

export function readingBoard(W,x,z,w,title,shade,seed,yaw=pi){
  const key='display'+seed;
  W.art(key,480,256,(g,a,b)=>{
    g.fillStyle='#dcc792';g.fillRect(0,0,a,b);
    g.fillStyle=shade;g.fillRect(6,6,a-12,b-12);
    g.fillStyle=pearl;g.font='bold 28px sans-serif';g.textAlign='center';g.fillText(title,240,40);
    for(let i=0;i<18;i++){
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

export function makeSecondary(W){
  const {box,art,panel,plane}=W;
  const {block:p,shadow}=roomShell(W,9.6,9.6,3.72);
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
        p(X,y+.085,9.08,.036,.149,.01,pearl);
      }
      p(x,y-.024,9.21,.35,.024,.29,trim);
    }
  }

  // Screen, exposed projector cage and suspended A/C above the book reports.
  // Desk with dark cable ports and a small pile of marking sheets.
  shadow(-1.9,1.05,1.67,.69);
  p(-1.9,.031,1.05,1.62,.817,.643,'#d6c4ab');
  p(-1.9,.848,1.05,1.711,.041,.725,'#e8dcc7');
  p(-1.9,.07,.721,1.561,.651,.029,'#797169');
  for(const x of [-2.47,-1.34]){
    W.cyl('metal',x,.889,1.215,.036,.004,ink);
    p(x,.89,.981,.222,.02,.272,navy);
    for(let i=0;i<4;i++)p(x,.911+i*.004,.995,.217,.004,.266,pearl,.024*(i-2));
  }
  p(-1.802,.89,1.14,.1,.032,.11,'#a54138');
  p(-1.92,.891,.975,.22,.009,.011,navy,.13);
  p(0,.906,.035,5.08,1.44,.067,'#316058');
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
  for(let i=0;i<11;i++)p(-.17+i*.034,2.923,3.531,.018,.074,.026,ink);
  p(0,3.296,6.4,1.21,.424,.97,trim);
  for(let j=0;j<12;j++)p(0,3.27,6.039+j*.066,1.04,.035,.042,steel);
  // A second, higher rail across the window carries the display cards.
  for(let j=0;j<6;j++){
    const z=2.18+.969*j;
    p(4.553,2.542,z,.034,.463,.32,pearl);
    p(4.532,2.886,z,.012,.066,.238,paint[j]);
    for(let i=0;i<4;i++)p(4.532,2.61+.063*i,z,.01,.03,.167+.024*((j+i)%3),paint[(j+3)%8]);
  }
  p(-3.777,.025,.278,.608,2.077,.496,'#e4e2d7');
  p(-3.777,1.745,.536,.509,.282,.022,ink);
  for(let i=0;i<6;i++)p(-3.777,1.77+i*.044,.562,.491,.022,.036,steel,0,-.4);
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
    const n=i+6*row,x=(i-2.5)*1.192,z=2.41+1.301*row;
    studySet(W,shadow,x,z,{seat:.497+.065*Math.cos(n*5)});
    if(n===2||n===4)continue;
    p(x+.069,.752,z,.278,.031,.33,'#586abc',.065*Math.sin(n));
    p(x+.171,.783,z+.129,.048,.002,.032,pearl);
    p(x-.197,.754,z-.126,.222,.05,.077,paint[(n*5)%8],.2*Math.cos(n));
    p(x-.195,.804,z-.126,.182,.005,.007,ink,.2*Math.cos(n));
    if(n%3!==2){
      p(x+.051,.785,z+.029,.348,.026,.226,'#dcc9aa');
      p(x+.051,.784,z+.029,.355,.004,.23,paint[n%8]);
      plane('pages',x+.051,.812,z+.029,.343,.221);
    }else p(x-.124,.755,z,.011,.012,.15,ink,.23);
  }
}
