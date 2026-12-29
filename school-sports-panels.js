// Sports-day event boards. The straight shows the lettering, the opposite
// jump pit reveals the supporting frames and a run of portable barriers.
import {Vector3} from './lib/three.module.min.js';

const signs=[
  ['团结拼搏　共创辉煌','Stronger together','#38397f','#893d87','#fffbeb'],
  ['赛出友谊　团结协作','Friendship and teamwork','#762143','#6a3143','#fff1de'],
  ['运动健康　团结向上','Move together, grow together','#5aa861','#9fc554','#a32a1e'],
  ['团结协作　自信自强','Teamwork, confidence, strength','#81cfe9','#fffced','#b22329'],
  ['我运动　我快乐','Have sports, have fun!','#4fa7d7','#f9db75','#20395c'],
  ['运动健康　团结向上','Move together, grow together','#872249','#bf5340','#fff3ce']
];
const panels=[-529.55,-526.62,-523.69,-518.97,-516.04,-513.11].map((z,i)=>[268.33,z,i]);
panels.push([352.035,-529.43,0],[352.035,-526.5,3]);
const barriers=Array.from({length:9},(_,j)=>-522.62+2.28*j);

export function panelBlocks(block){
  for(const [x,z] of panels)block(x+.193,z,.461,2.864);
  for(const z of barriers)block(352.249,z,.422,2.198);
}

function artwork({mats,cv,tx}){
  if(!mats.white||mats.sportsBoards)return;
  const [c,g]=cv(520,125*signs.length);
  g.scale(.625,.625);
  for(const [i,[zh,en,a,b,ink]] of signs.entries()){
    g.save();g.translate(0,200*i);
    const sky=g.createLinearGradient(0,0,625,174);
    sky.addColorStop(0,a);sky.addColorStop(1,b);
    g.fillStyle=sky;g.fillRect(0,0,832,200);
    for(const [y,col] of [[177,'#fff6bf65'],[182,'#257443a8'],[193,'#26456c65']]){
      g.beginPath();g.moveTo(0,y-62);g.bezierCurveTo(170,y+26,522,y-36,832,y-6);
      g.lineTo(832,200);g.lineTo(0,200);g.fillStyle=col;g.fill();
    }
    // Two stylised runners, drawn in a few thick, separate brush strokes.
    for(const k of [0,1]){
      g.save();g.translate(60+76*k,88-26*k);
      g.strokeStyle=g.fillStyle=k?'#fdf6db':'#ff9850';
      g.beginPath();g.arc(19,-13,11,0,Math.PI*2);g.fill();
      g.lineWidth=10;g.lineCap=g.lineJoin='round';
      for(const points of [[[-32,17],[-6,1],[23,12],[36,-2]],[[8,4],[-10,38],[15,38],[22,77]],[[-8,31],[-34,57],[-55,39]]]){
        g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke();
      }
      g.restore();
    }
    g.fillStyle=ink;g.textAlign='center';g.font='bold 61px sans-serif';g.fillText(zh,503,101);
    g.font='bold 30px sans-serif';g.fillText(en,503,144);
    g.restore();
  }
  const m=mats.sportsBoards=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=4;
}

function bar({beam},a,b,w,col){
  beam('metal',new Vector3(...a),new Vector3(...b),w,w,col);
}

function sign(W,x,y,z,i){
  const rim='#b28e6f',brace='#594938',r=1.41;
  const p=(dz,h,dx=0)=>[x+dx+.235*h,y+h,z+dz];
  if(W.mats.sportsBoards){
    const t=1-i/signs.length,b=t-1/signs.length;
    const a=p(-r,.084),B=p(r,.084),c=p(r,.767),d=p(-r,.767);
    W.buf('sportsBoards',x,z).quad(a,B,c,d,[-.973,.229,0],
      [[0,b+.003],[1,b+.003],[1,t-.003],[0,t-.003]],[.922,.934,.905]);
    W.buf('white',x,z).quad(p(r,.084,.014),p(-r,.084,.014),p(-r,.767,.014),p(r,.767,.014),
      [.973,-.229,0],[[0,0],[1,0],[1,1],[0,1]],[.696,.685,.584]);
  }
  for(const h of [.081,.77])bar(W,p(-r,h),p(r,h),.034,rim);
  // Set the centre brace behind both faces. Only the two side trims wrap
  // around the printed front.
  bar(W,p(0,.071,.036),p(0,.77,.036),.039,rim);
  for(const k of [-1,1])bar(W,p(k*r,.071,.019),p(k*r,.77,.019),.043,rim);
  for(const s of [-1,1]){
    const u=s*1.25,tail=p(u,.067,.383);
    bar(W,p(u,.056,.038),tail,.041,brace);
    bar(W,p(u,.062,.034),p(u,.579,.033),.038,rim);
    bar(W,p(u,.53,.038),tail,.036,brace);
    // The sandpit surround rises a few centimetres above the lane.
    for(const t of [.035,.38])bar(W,p(u,.015,t),p(u,.085,t),.062,'#403932');
  }
}

function rail(W,y,z){
  const p=(u,h,d=0)=>[352.249+d,y+h,z+u],tube='#acaca0',dark='#564f48';
  const pipe=(a,b,width=.04,col=tube)=>bar(W,a,b,width,col);
  pipe(p(-.98,.93),p(.98,.93));
  pipe(p(-1.076,.24),p(1.076,.24));
  for(let j=-4;j<=4;j++)pipe(p(j*.212,.24),p(j*.212,.93),.019);
  for(const s of [-1,1]){
    const u=s*1.076;
    pipe(p(u,.041),p(u,.833));
    pipe(p(u,.833),p(s*1.047,.90));
    pipe(p(s*1.047,.90),p(s*.98,.93));
    pipe(p(u,.041,-.18),p(u,.041,.18),.052);
    for(const d of [-1,1])pipe(p(u,.035,d*.137),p(u,.035,d*.204),.068,dark);
  }
}

export function sportsPanels(W,y){
  artwork(W);
  for(const [x,z,i] of panels)sign(W,x,y,z,i);
  for(const z of barriers)rail(W,y,z);
}
