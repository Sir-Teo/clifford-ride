// Single-storey shop and arcade seen in the 2017 views of 福宁路.
// The raised entrance faces east. The covered public walk faces south.
import {west,east,north,south,frontLevel,funingRoof} from './funing-mart-plan.js';
import {funingCourt} from './funing-mart-court.js';
import {martFinish} from './qianse-shopfront.js';

const white='#f2f0e9',trim='#c9c8c1',iron='#302d2b',green='#1c4e43';
const cx=(west+east)/2,cz=(north+south)/2,W=east-west,D=south-north;
export function primeBoard(g,w,h,ribbon=false){
  g.save();g.scale(w/344,h/130);
  const wash=g.createLinearGradient(0,0,0,130);
  wash.addColorStop(0,'#1a304b');wash.addColorStop(1,'#0a548e');
  g.fillStyle=wash;g.fillRect(0,0,344,130);
  g.textAlign='center';g.textBaseline='middle';
  for(const [j,t] of [...'你我他'].entries()){
    g.save();g.translate(116+j*56,j===1?44:51);g.rotate(.166*(j-1));
    g.font='900 55px "PingFang SC", sans-serif';
    g.fillStyle='#172a32';g.fillText(t,1,3);
    g.fillStyle=['#5eaf4d','#df4c78','#f8ae1d'][j];g.fillText(t,0,0);g.restore();
  }
  if(ribbon){g.fillStyle='#efbb34';g.fillRect(0,84,344,46)}
  g.fillStyle=ribbon?'#372821':'#fcf6da';
  g.font='bold 21px Helvetica,Arial,sans-serif';g.fillText('Prime Mart',121,103);
  g.font='bold 20px "PingFang SC",sans-serif';g.fillText('便 利 店',234,103);
  g.restore();
}

function shell(e,y){
  const {box,solid}=e;
  const body=(x,h,z,w,H,d,c=white,m='plain')=>box(m,x,y+h,z,w,H,d,c);
  solid(cx,cz,W,D);
  body(cx,-1.17,cz,W,1.17,D,'#aba699');
  body(cx-1.831,0,cz-.728,W-3.662,3.55,D-1.456,'#45423b');
  body(west+.29,0,cz,.58,3.93,D);
  body(east-1.89,.013,cz,3.78,.026,D,trim);
  body(cx,3.37,cz,W,1.037,D);
  body(cx,4.407,cz,W+.254,.128,D+.233,trim);
  body(cx,4.535,cz,W-.486,.046,D-.46,'#766f61');
  // A raised cap over the southern entry, with an exposed light strip.
  body(east-3.983,4.57,south-2.037,7.966,.448,4.074);
  body(east-3.983,5.018,south-2.037,8.16,.127,4.23,trim);
  body(east-3.983,5.145,south-2.037,7.647,.033,3.78,'#867e6e');
  body(east+.353,4.472,south-2.037,.801,.077,4.087);
  // Raised white rooftop box, visible above the portico in both views.
  body(1145.03,4.544,56.3,2.74,1.536,4.82,'#dadcda');
  body(1145.03,6.08,56.3,2.875,.15,4.943,white);
  body(1146.41,4.657,56.3,.033,1.37,4.72,trim);
  for(const z of [46.37,52.5,56.19])for(const x of [1149.76,1150.72]){
    body(x,4.55,z,.642,.277,.873,'#b3b2a7','metal');
    body(x,4.827,z,.431,.04,.661,'#595e57','metal');
  }
  // White service wall with two dark hoods and a more weathered infill.
  body(cx,0,north+.352,W,3.513,.704);
  body(1143.71,.01,north-.054,2.84,4.284,.128,'#c5c1b4');
  for(const x of [1142.24,1143.71,1145.17])body(x,.012,north-.135,.067,3.678,.087,'#8d8574');
  for(const [a,b] of [[1138.72,1142.13],[1145.5,1154.29]]){
    body((a+b)*.5,3.082,north-.625,b-a,.147,1.285,green,'metal');
    body((a+b)*.5,3.05,north-1.237,b-a,.202,.08,'#204536','metal');
    for(const x of [a+.67,b-.67]){
      body(x,0,north-.03,.913,2.415,.085,iron);
      body(x,.103,north-.081,.815,2.233,.025,'#685b4b');
      body(x-.294,.835,north-.129,.049,.361,.068,trim,'metal');
    }
  }
  for(const x of [1146.51,1152.6])body(x,2.34,north-.067,1.479,.632,.093,'#695239');
  const h=e.ground(1154.58,43.02)+.117;
  box('plain',1154.58,h,43.07,.833,1.913,.68,'#d6d2b7');
  box('metal',1154.58,h+1.913,43.07,.946,.11,.819,'#718a87');
  box('plain',1154.58,h+.18,42.716,.686,1.196,.033,'#1473a5');
  solid(1154.58,43.07,.842,.71);
}

function shopWindows(e,y){
  const {box,sign}=e,show=martFinish(e,east,y,0);
  const body=(x,h,z,w,H,d,c=white,m='plain')=>box(m,east+x,y+h,z,w,H,d,c);
  // Front plane sits forward of the shelves. The transoms above the
  // doors reveal the rows of warm fluorescent fixtures inside.
  const lamps=e.mats.martPearl?'martPearl':'plain';
  function bay(a,b,j,door=false){
    const d=b-a,z=(a+b)/2;
    if(door){
      for(const a of [-1,1]){
        const v=z+a*(d/2-.198);
        body(-1.911,.04,v,3.47,2.067,.378,'#423b32');
        for(let k=0;k<2;k++){
          const t=a<0?-3.542+k*1.52:-.619-k*1.52;
          show(v-.21*a,.133,-t,0,1.51*a,1.816,[3+338*k,24,330,476],'#f9edde',true);
        }
      }
      for(const k of [-1,1])show(z+(k+1)*d/4,.113,3.598,-d/2,0,2.111,
        [3+338*(k+1),24,330,476],'#ecddaa',true);
      body(-1.77,3.036,z,3.35,.067,.143,'#ffe491',lamps);
    }else body(-.98,0,z,.5,3.46,d,'#373329');
    for(let k=0;k<3;k++){
      const v=b-k*d/3;
      if(!door)show(v,.285,.527,-d/3,0,2.52,
        [3+338*((j+k)%3),43,330,466],'#e9eadf',true);
      body(-.403,3.036,v-d/6,.78,.049,.114,'#f9e7aa',lamps);
    }
    // Both views show low white sills under the side panes flanking
    // a clear centre. Keep the blue bands on those fixed panes.
    for(let k=0;k<=(door?4:3);k++){
      if(door&&k===2)continue;
      const v=a+k*d/(door?4:3);
      body(-.141,door?0:.3,v,.13,door?3.421:3.122,.054,'#444038','metal');
    }
    for(const h of [door?.016:.265,2.319,3.173])body(-.143,h,z,.146,.059,d,'#494539','metal');
    if(!door)body(-.395,0,z,.749,.317,d,trim);
    if(door)for(const side of [-1,1]){
      const v=z+side*3*d/8;
      body(-.142,0,v,.274,.317,d/4,white);
      body(-.137,1.209,v,.032,.081,d/4,'#177a9c');
    }
  }
  const piers=[43.62,46.98,50.46,53.94,57.42,59.95,63.68];
  for(const [i,z] of piers.entries()){
    body(-.538,0,z,1.103,i>4?4.521:3.656,.365);
    const height=i>4?3.846:3.015;
    body(.081,height-.063,z,.184,.373,.147,iron,'metal');
    body(.142,height,z,.109,.214,.108,'#f5e3ba',lamps);
    body(.142,height+.214,z,.173,.071,.174,iron,'metal');
  }
  for(let j=1;j<=3;j++)bay(piers[j]+.169,piers[j+1]-.169,j,j===1);
  bay(60.107,63.57,0,true);
  // Render the face markings on the existing plain batch.
  function stripe(x,h,z,d,H,c){
    const p=(a,b)=>[east+x,y+h+b,z+a];
    e.buf('plain',east,z).quad(p(0,0),p(0,H),p(d,H),p(d,0),[1,0,0],
      [[0,0],[0,1],[1,1],[1,0]],e.lin(c));
  }
  for(const [a,b] of [[43.78,46.86],[57.56,59.84]]){
    body(-.65,0,(a+b)/2,1.294,3.477,b-a);
    for(let j=1;j<6;j++)stripe(.006,j*.551,a,b-a,.018,trim);
  }
  for(const [j,z] of [58.19,59.19].entries()){
    body(.03,1.109,z,.076,1.316,.917,'#d9d3c3');
    body(.083,1.18,z,.038,1.17,.802,j?'#739454':'#497980');
    for(let k=0;k<3;k++)stripe(.109,1.337+.168*k,z-.24+.03*k,.48-.06*k,.049,'#f6deb2');
  }
  body(.123,3.146,61.824,.283,1.281,3.44,'#124a70');
  sign('',east+.279,y+3.785,61.824,Math.PI/2,3.43,1.281,
    {draw:primeBoard,bg:'#184b7a',pixelsPerMetre:e.compact?89:144,glow:.288,day:.044});
  body(.56,.006,61.824,1.084,.031,1.774,'#af2c35');
  // Thin green awning above the larger windows, hung on dark arms.
  body(1.062,3.838,54.744,2.275,.095,10.311,green,'metal');
  body(2.183,3.743,54.744,.083,.175,10.335,'#244239','metal');
  for(const z of [49.686,52.986,56.484,59.719]){
    body(1.064,3.733,z,2.171,.099,.073,'#333b35','metal');
    body(.612,3.313,z,1.434,.086,.072,'#42433a','metal');
    box('metal',east+.92,y+3.514,z,1.831,.066,.071,'#243c3d',0,0,.246);
  }
  // South return. Five piers frame four separate windows.
  const s=[1138.65,1142.46,1146.34,1150.24,1155.1];
  for(let j=1;j<s.length;j++){
    const a=s[j-1],b=s[j],x=(a+b)/2,d=b-a;
    for(let k=0;k<4;k++){
      show(south,.303,east-a-d*k/4,0,-d/4,2.816,
        [2+338*((j+k)%3),41,331,464],'#d7d8c8',true);
      box('metal',a+d*k/4,y+.28,south+.028,.053,3.05,.072,iron);
    }
    box('plain',x,y,south-.364,d,.34,.73,trim);
    box('metal',x,y+2.534,south+.04,d,.053,.079,iron);
    box('metal',x,y+3.24,south+.431,d,.155,.92,green);
  }
  for(const x of s)box('plain',x,y,south-.543,.353,3.485,1.154,white);
}

function arcade({box,solid,ground},y){
  const x=1144.98,z=68.246,h=y+2.81;
  box('plain',x,h,z,13.962,.281,4.342,white);
  box('plain',x,h+.281,z,14.094,.11,4.436,trim);
  box('plain',x,h+.391,z,13.512,.048,3.863,'#8f938c');
  for(const side of [-1,1]){
    box('plain',x,h-.198,z+side*2.022,13.952,.216,.279,white);
    box('plain',x+side*6.824,h-.198,z,.303,.219,4.01,white);
  }
  for(let i=0;i<5;i++)for(const side of [-1,1]){
    const a=x+(i-2)*3.322,b=z+1.77*side,v=ground(a,b)+.11;
    box('plain',a,v,b,.425,h-v,.424,white);
    box('plain',a,v,b,.534,.621,.53,trim);
    box('plain',a,v+.6,b,.551,.065,.549,white);
    solid(a,b,.546,.552);
  }
}

export function funingMart(e){
  if(!e.D.funingMart)return [];
  const y=frontLevel(e.ground);
  e.tops.push(funingRoof(e.ground));
  shell(e,y);
  shopWindows(e,y);
  arcade(e,y);
  return funingCourt(e,y);
}
