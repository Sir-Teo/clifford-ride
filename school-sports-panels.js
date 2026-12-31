// Sports-day event boards. The straight shows the lettering, the opposite
// jump pit reveals the supporting frames and a run of portable barriers.
import {Vector3} from './lib/three.module.min.js';

// Grouped in the order of the second sprint, at 01:22–01:27.
// Only use the legible portions. The green strip gets pictograms instead.
const signs=[
  ['同 心 协 力','','#0b3e91','#501355','#fffbeb'],
  ['运动健康　团结向上','Move and be fit, Join in and make it!','#7e1949','#2c0c31','#fff5ee'],
  ['','','#61ab49','#27874c'],
  ['团结协作　自信自强','Teamwork, Confidence, Strength','#61b4df','#e6f7ed','#aa1022'],
  ['挑战运动极限','','#4694d5','#fff8d0','#0d3655'],
  ['我运动　　我快乐','I have sports, I have fun!','#185cc7','#f2c647','#112042']
];
const panels=[-529.55,-526.62,-523.69,-518.97,-516.04,-513.11].map((z,i)=>[268.33,z,i]);
panels.push([352.035,-529.43,0],[352.035,-526.5,3]);
const barriers=Array.from({length:9},(_,j)=>-522.62+2.28*j);

const pole=[252.31,-488.74],cart=[269.28,-450.23];
// South of the stepped stand, the low parapet carries on past a pair of bins.
const parapet=[253.61,-427,.26,12],bins=[254.06,-430.91,.59,1.22];
const cones=Array.from({length:9},(_,i)=>[268.89,-488.9+i*2.11]);
cones.push([269.12,-451.73],[269.64,-451.57],[269.24,-449.02]);

export function panelBlocks(block){
  block(...parapet);
  block(...bins);
  block(...pole,.52,.52);
  block(...cart,.73,1.59);
  for(const p of cones)block(...p,.31,.31);
  for(const [x,z] of panels)block(x+.193,z,.461,2.864);
  for(const z of barriers)block(352.249,z,.422,2.198);
}

export function standBins({box},y){
  const [x,z,w,d]=parapet,[X,Z,W,D]=bins,metal='#3c4143';
  box('plain',x,y-.05,z,w,1.21,d,'#edece3');
  box('white',x,y+1.16,z,w+.05,.07,d,'#fffdf0');
  for(let j=-6;j<=6;j+=2)box('metal',x,y+1.23,z+j,.041,.265,.041,'#c4c5c0');
  box('metal',x,y+1.49,z,.049,.052,d,'#e4e3de');
  box('metal',X,y-.04,Z,W,.1,D,metal);
  box('metal',X,y+.9,Z,W,.088,D,metal);
  for(const s of [-1,1]){
    const u=Z+s*.29;
    box('metal',X,y+.06,u,.51,.688,.54,s<0?'#903433':'#ae4242');
    box('metal',X,y+.748,u,.507,.152,.53,'#22292d');
    box('white',X+.258,y+.337,u,.013,.174,.167,'#eeeada');
  }
  box('metal',X,y+.06,Z,.536,.84,.048,metal);
}

// Reserve the last 120 px of the event sheet for the two classes.
// The fitted signs and the tents share one small, opaque print mesh.
const row=105,base=row*signs.length,height=base+120;
export const eventPrint=W=>W.buf('sportsBoards',panels[0][0],panels[0][1]);
export const classUV=(x,y)=>[x/520,(120-y)/height];

function classPrint(g){
  const cream='#fff6dc',ink='#382933',red='#cd594d';
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  // Ink and ivory halves of the round B 贰 placard.
  circle(210,60,60,cream);
  g.fillStyle=ink;g.beginPath();g.arc(210,60,58,Math.PI/2,1.5*Math.PI);g.fill();
  for(const s of [-1,1]){
    circle(210,60+29*s,29,s<0?ink:cream);
    circle(210,60+29*s,15,red);
  }
  g.textAlign='center';g.lineWidth=4;g.strokeStyle=ink;
  g.font='italic bold 64px serif';g.fillStyle='#ffdf95';
  g.fillText('B',186,68);
  g.font='bold 52px serif';g.strokeText('贰',230,96);g.fillText('贰',230,96);
  for(const [x,y,s,c] of [[271,0,1,'#f8f6ee'],[271,60,2,'#f8f6ee'],[395,0,2,'#eea765']]){
    g.fillStyle=c;g.fillRect(x,y,124,60);
    g.fillStyle=ink;g.font='bold 39px sans-serif';g.fillText('11B'+s,x+62,y+45);
  }
  g.fillStyle='#f5ce68';g.fillRect(395,60,125,60);
  g.fillStyle=cream;g.fillRect(403,69,103,40);
  circle(452,88,17,'#ffb924');
  for(let i=0;i<3;i++){
    g.fillStyle=i===1?'#4397aa':'#bedcd8';
    g.fillRect(416-5*i,91+5*i,67+9*i,3);
  }
  // Interpret the wave-like lines, coral shapes and gold brush marks.
  g.beginPath();g.rect(0,0,148,120);g.clip();
  g.fillStyle='#94d6eb';g.fillRect(0,0,148,120);
  for(const [x,y] of [[-10,70],[126,-9],[81,138]]){
    for(let r=6;r<68;r+=5){
      g.beginPath();g.arc(x,y,r,0,7);
      g.lineWidth=3;g.strokeStyle='#edfafa';g.stroke();
      g.lineWidth=1;g.strokeStyle='#406892';g.stroke();
    }
  }
  g.fillStyle='#ef545a';g.beginPath();g.moveTo(-17,-6);
  g.bezierCurveTo(125,53,-27,81,172,132);
  g.bezierCurveTo(37,50,160,61,7,-10);g.fill();
  g.strokeStyle='#ffe079';g.lineWidth=6;g.beginPath();
  for(const p of [[66,62],[87,54],[84,62],[126,53],[81,73],[124,71]])g.lineTo(...p);
  g.stroke();
}

function artwork({mats,cv,tx}){
  if(!mats.white||mats.sportsBoards)return;
  const [c,g]=cv(520,height);
  g.save();g.scale(.625,row/200);
  for(const [i,[zh,en,a,b,ink]] of signs.entries()){
    g.save();g.translate(0,200*i);
    g.beginPath();g.rect(0,0,832,200);g.clip();
    const sky=g.createLinearGradient(0,0,i===0?832:0,190);
    sky.addColorStop(0,a);sky.addColorStop(1,b);
    if(i===5)sky.addColorStop(.55,'#49a778');
    g.fillStyle=sky;g.fillRect(0,0,832,200);
    const wave=(col,y,l,r,end)=>{
      g.fillStyle=col;g.beginPath();g.moveTo(0,y);
      g.bezierCurveTo(268,l,612,r,832,end);
      g.lineTo(832,200);g.lineTo(0,200);g.fill();
    };
    if(i===0){
      g.fillStyle='#dfc987';g.fillRect(184,145,464,3);
    }else if(i===1){
      wave('#fff3ef',138,132,234,124);
      wave('#852151',146,140,245,131);
    }else if(i===2){
      for(const x of [-44,872]){
        g.beginPath();g.arc(x,88,87,0,7);
        g.lineWidth=17;g.strokeStyle='#31769b';g.stroke();
      }
    }else if(i===3||i===4){
      wave('#85ae4f',i===3?188:136,188,191,116);
      wave(i===3?'#cfda69':'#edb13e',206,205,190,122);
    }
    // The pale board has a red and navy mascot on the right.
    for(const cx of i===3?[740]:i===2?[145,326,507,688]:[]){
      g.save();g.translate(cx,78);g.scale(1.3,1.3);
      g.strokeStyle=g.fillStyle=i===3?'#bd2859':'#c54a1f';
      g.beginPath();g.arc(19,-13,13,0,Math.PI*2);g.fill();
      g.lineWidth=11;g.lineCap=g.lineJoin='round';
      for(const points of [[[-32,17],[-6,1],[23,12],[36,-2]],[[8,4],[-10,38],[15,38],[22,77]],[[-8,31],[-34,57],[-55,39]]]){
        g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke();
        if(i===3)g.strokeStyle='#313975';
      }
      g.restore();
    }
    if(zh){
      const center=i===3?345:416,w=i===3?580:747;
      g.fillStyle=ink;g.textAlign='center';
      g.font='bold 68px '+(i===1||i===5?'serif':'sans-serif');
      g.fillText(zh,center,en?90:119,w);
      g.font=i===1?'41px serif':'bold 42px serif';
      if(en)g.fillText(en,center,i===1?141:154,w);
    }
    g.restore();
  }
  g.restore();
  g.translate(0,base);classPrint(g);
  const m=mats.sportsBoards=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=4;
}

function bar({beam},a,b,w,col){
  beam('metal',new Vector3(...a),new Vector3(...b),w,w,col);
}

function sign(W,x,y,z,i){
  const rim='#96867c',brace='#504c47',r=1.41;
  const p=(dz,h,dx=0)=>[x+dx+.235*h,y+h,z+dz];
  if(W.mats.sportsBoards){
    const t=1-i*row/height,b=t-row/height;
    const a=p(-r,.084),B=p(r,.084),c=p(r,.767),d=p(-r,.767);
    eventPrint(W).quad(a,B,c,d,[-.973,.229,0],
      [[0,b+.003],[1,b+.003],[1,t-.003],[0,t-.003]],[.78,.795,.79]);
    W.buf('white',x,z).quad(p(r,.084,.014),p(-r,.084,.014),p(-r,.767,.014),p(r,.767,.014),
      [.973,-.229,0],[[0,0],[1,0],[1,1],[0,1]],[.696,.685,.584]);
  }
  for(const h of [.081,.77])bar(W,p(-r,h),p(r,h),.034,rim);
  // 05:39, looking across the pit. Three quarter-spaced rear ribs
  // sit behind the backing. Each end folds out into a rectangular foot.
  for(const u of [-r/2,0,r/2])bar(W,p(u,.081,.031),p(u,.77,.031),.033,rim);
  for(const s of [-1,1]){
    const u=s*r,base=[x+.395,y+.04,z+u],top=[x+.395,y+.38,z+u];
    bar(W,p(u,.04,.004),p(u,.77,.004),.043,rim);
    bar(W,p(u,.04,.012),base,.04,brace);
    bar(W,base,top,.041,brace);
    bar(W,top,p(u,.38,.019),.035,rim);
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

// At 03:38 a taller flag lines up with the inside of the south booth.
// Keep the cloth flat at the hoist, then let the free end fold and drop.
function flag({box,cyl,buf,lin},y){
  const [x,z]=pole,silver='#d8d7ca';
  box('plain',x,y-.04,z,.52,.23,.52,'#c3b7a7');
  cyl('metal',x,y+.19,z,.195,.074,silver,10);
  cyl('metal',x,y+.264,z,.108,13.24,silver,10,.052);
  // Cleat and halyard sit on the track-facing side of the pole.
  box('metal',x+.122,y+1.24,z,.06,.229,.056,'#837c6c');
  box('metal',x+.134,y+1.35,z,.016,12.1,.016,'#e7e2d7');
  box('metal',x+.082,y+13.442,z,.127,.046,.049,silver);
  for(const a of [-1,1])for(const b of [-1,1])
    cyl('metal',x+.115*a,y+.257,z+.115*b,.017,.042,silver,6);
  for(const h of [.28,1.12,11.61,13.32])cyl('metal',x,y+h,z,h<2?.123:.074,.065,silver,10);
  cyl('metal',x,y+13.504,z,.102,.129,'#d6b66f',10,.058);
  const cloth=buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const p=(u,v,t=0)=>{
    const f=Math.max(0,u-13)/17;
    return [x+t+.21*f*Math.sin(8*f-v*.082),y+13.37-.086*v-.61*f*f,z+.063+.086*u-.21*f*f];
  };
  const draw=(a,b,c,d,n,col)=>cloth.quad(a,b,c,d,n,uv,lin(col));
  const normal=[1,0,0];
  draw(p(0,0),p(13,0),p(13,20),p(0,20),normal,'#dc2027');
  for(let j=0;j<4;j++)for(let i=13;i<30;i+=2){
    const u=Math.min(i+2,30),v=j*5,a=p(i,v),b=p(u,v),c=p(u,v+5);
    const n=new Vector3(...b).sub(new Vector3(...a)).cross(new Vector3(...c).sub(new Vector3(...b))).normalize();
    draw(a,b,c,p(i,v+5),n.toArray(),'#dc2027');
  }
  // Five points on each face, with the smaller stars aimed at the large one.
  for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
    const turn=r===3?0:Math.atan2(5-u,v-5);
    for(const t of [-.009,.009]){
      const point=(i,d=r)=>{
        const a=turn+i*Math.PI/5;
        return p(u+d*Math.sin(a),v-d*Math.cos(a),t);
      };
      for(let i=0;i<10;i+=2)draw(p(u,v,t),point(i-1,.382*r),point(i),point(i+1,.382*r),normal,'#ffdf3f');
    }
  }
}

// Soft contact shadows in the existing pitch texture.
export function shadeWestField(g){
  g.save();
  g.translate(-259,578);
  g.fillStyle='rgba(13,18,28,.18)';
  for(const [x,z] of panels)if(x<300)g.fillRect(x-.05,z-1.43,.46,2.86);
  for(const [x,z] of cones)g.fillRect(x-.188,z-.188,.376,.376);
  for(const r of [0,.143])g.fillRect(cart[0]-.35-r,cart[1]-.7-r,.7+2*r,1.4+2*r);
  g.restore();
}

// Two flat forks hold each wheel clear of the underside. Start half
// a facet around so the lowest tread sits flat on the turf.
function caster({buf,lin},x,y,z){
  const b=buf('metal',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const r=.098,h=r*Math.cos(Math.PI/8),tyre=lin('#242632');
  const rim=(j,s)=>[x+s*.042,y+h+r*Math.cos((j+.5)*Math.PI/4),z+r*Math.sin((j+.5)*Math.PI/4)];
  for(let j=0;j<8;j++){
    const a=(j+1)*Math.PI/4;
    b.quad(rim(j,-1),rim(j+1,-1),rim(j+1,1),rim(j,1),[0,Math.cos(a),Math.sin(a)],uv,tyre);
  }
  for(const s of [-1,1]){
    const n=[s,0,0];
    for(let j=1;j<7;j+=2)b.quad(rim(0,s),rim(s*j,s),rim(s*(j+1),s),rim(s*(j+2),s),n,uv,tyre);
    const p=(u,v,d=.045)=>[x+s*d,y+v,z+s*u];
    b.quad(p(.029,h-.023),p(-.029,h-.023),p(-.051,.21),p(.051,.21),n,uv,lin('#a7aba8'));
    b.quad(p(.016,h-.016,.048),p(-.016,h-.016,.048),p(-.016,h+.016,.048),p(.016,h+.016,.048),n,uv,lin('#494e56'));
  }
}

// The west touchline pan at 02:59 reveals cones and a low blue trolley.
export function westField(W,y){
  flag(W,y);
  const {box,cyl}=W,steel='#a7aba8',rubber='#242632';
  for(const [i,[x,z]] of cones.entries()){
    const pale=i%3===2,c=pale?'#f9ecd1':'#f47416';
    box('plain',x,y+.004,z,.31,.03,.31,c);
    cyl('plain',x,y+.034,z,.119,.418,c,8,.024);
    if(!pale)cyl('plain',x,y+.241,z,.073,.065,'#fff6d9',8,.058);
    cyl('plain',x,y+.452,z,.016,.002,'#795038',6);
  }
  const [x,z]=cart;
  box('metal',x,y+.203,z,.724,.116,1.48,'#255886');
  box('plain',x,y+.319,z,.69,.023,1.386,'#3e7da7');
  for(const s of [-1,1]){
    const X=x+s*.262;
    for(const t of [-1,1])caster(W,X,y,z+.533*t);
    bar(W,[X,y+.238,z-.678],[X,y+1.061,z-.763],.04,steel);
  }
  box('metal',x,y+1.042,z-.763,.569,.044,.044,rubber);
}
