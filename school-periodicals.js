// Secondary reading room. The glass partition with red paper-cuts, trapezoid
// tables, newspaper rack, numbered stacks and low reader shelves follow
// the middle school library photographs. The floor and the plan are inferred.
// See docs/school-inside-rooms.md.
import {DoubleSide,MeshPhongMaterial} from './lib/three.module.min.js';
import {clock,switches,sockets,exitSign} from './school-details.js';
import {lessonDoor} from './school-lessons.js';
import {addPaintings,hang} from './school-paintings.js';
import {roomShell,bookSpine,paint,pearl,steel,trim,ink,pi} from './school-fittings.js';
import {width,depth,doorZ} from './international-plan.js';

const grey='#8f989a',dark='#25282b',leather='#1d1e21',glassZ=5.05;
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/512,1-v/512]);

// A fish, a vase of blossom and a lantern, cut as single figures.
function figure(g,k){
  const red='#c8242c',gap='#f6efe2';
  const oval=(c,x,y,a,b,t=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,2*pi);g.fill()};
  const shape=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};
  g.fillStyle=gap;g.fillRect(-42,-55,84,110);
  if(k===0){
    oval(red,-4,0,29,17,-.3);shape(red,18,-8,38,-30,34,-4,40,14,20,2);oval(gap,-20,2,3,3);shape(red,-8,-14,8,-32,12,-12);
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){g.strokeStyle=gap;g.lineWidth=1.6;g.beginPath();g.arc(-10+i*8,-9+j*7-i*2,4,-1.2,1.2);g.stroke()}
    for(let i=0;i<4;i++)oval(red,-27+i*17,34+3*(i%2),8,4);
  }else if(k===1){
    shape(red,-12,2,12,2,8,10,20,24,13,44,-13,44,-20,24,-8,10);shape(gap,-9,26,0,16,9,26,0,37);
    for(let i=0;i<5;i++){const a=-2.6+i*.52,x=28*Math.cos(a),y=-10+32*Math.sin(a);g.strokeStyle=red;g.lineWidth=2;g.beginPath();g.moveTo(0,4);g.lineTo(x,y);g.stroke();for(let j=0;j<5;j++)oval(red,x+5*Math.cos(j*1.26),y+5*Math.sin(j*1.26),4,4);oval(gap,x,y,2,2)}
  }else{
    oval(red,0,-6,27,23);for(const x of [-15,-5,5,15])oval(gap,x,-6,1.6,17-Math.abs(x)*.4);
    shape(red,-12,-34,12,-34,12,-28,-12,-28);shape(red,-12,16,12,16,12,22,-12,22);
    for(let i=-2;i<3;i++){g.fillStyle=red;g.fillRect(i*5-1,22,2,24-Math.abs(i)*3)}g.fillRect(-1,-48,2,14);
  }
}
function prints(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(s,x,y,n,c,w,f='sans-serif')=>{g.fillStyle=c;g.font='bold '+n+'px '+f;g.textAlign='center';g.fillText(s,x,y,w)};
  // Six folded paper-cuts. Each repeats one clipped wedge around its centre.
  for(let i=0;i<6;i++){
    const x=i*85,n=[6,8,5,8,6,10][i];
    rect(x,0,84,110,'#f6efe2');g.save();g.translate(x+42,55);
    g.fillStyle='#c8242c';g.beginPath();g.arc(0,0,38,0,2*pi);g.fill();
    g.fillStyle='#f6efe2';
    for(let k=0;k<n;k++){
      g.save();g.rotate(k*2*pi/n);
      g.beginPath();g.ellipse(0,-27,3+i%3,7,0,0,2*pi);g.fill();
      g.beginPath();g.moveTo(-4,-15);g.quadraticCurveTo(0,-22-i%2*3,4,-15);g.quadraticCurveTo(0,-12,-4,-15);g.fill();
      g.rotate(pi/n);g.beginPath();g.arc(0,-38,i%2?5:3.6,0,2*pi);g.fill();
      g.beginPath();g.moveTo(-2.4,-28);g.lineTo(2.4,-28);g.lineTo(0,-10);g.fill();g.restore();
    }
    g.beginPath();g.arc(0,0,4,0,2*pi);g.fill();
    if(i%2)figure(g,i>>1);
    g.restore();
  }
  // Newspaper pages with columns, a green rules sheet and two scrolls.
  for(let i=0;i<4;i++){
    const x=i*64;rect(x,112,63,98,'#e9e5d8');text(['校园新闻','READING','每日科学','WORLD'][i],x+31,126,12,i%2?ink:'#a92d2d',56,'serif');
    rect(x+4,130,55,1,'#333');rect(x+4+i%2*28,134,27,22,['#6e7c82','#8a7d6a','#5d7a6b','#7a6f83'][i]);
    for(let c=0;c<4;c++)for(let k=0;k<22;k++){const y=134+k*3.3;if(y<158&&(c>>1)===i%2)continue;rect(x+4+c*14,y,9+(k*7+c*5)%4,1.2,'#77756d')}
  }
  rect(260,112,120,160,'#2f8a5b');text('阅览室守则',320,136,20,pearl,110);text('LIBRARY RULES',320,152,11,'#d9f0dd');
  ['轻声 Speak softly','爱书 Care for books','归还 Return on time','整洁 Keep it tidy'].forEach((s,i)=>{rect(270,164+i*25,100,20,i%2?'#3f9c6b':'#277850');text(s,320,178+i*25,10,pearl,94)});
  for(let i=0;i<2;i++){const x=390+i*58;rect(x,112,52,190,'#b8a98a');rect(x+5,122,42,168,'#f6f1e2');[...(i?'学而不厌':'开卷有益')].forEach((s,k)=>text(s,x+26,156+k*36,32,'#1d1b19',40,'KaiTi,STKaiti,serif'))}
  // End labels for the stacks, and the spine labels of thin readers.
  ['15   14','13   12','11   10'].forEach((s,i)=>{rect(i*84,216,82,40,['#e07a2c','#2f6fb3','#76509a'][i]);text(s,i*84+41,244,21,pearl,76)});
  for(let i=0;i<64;i++){rect(i*8,310,7.2,60,paint[(i*5+(i>>3))%8]);rect(i*8+1,350,5,11,'#f6f4ea');rect(i*8+2.6,317+i%4*3,1.8,20,'#ffffffb0')}
  rect(0,374,512,40,'#f4f3ec');text('中学图书馆  SECONDARY LIBRARY',256,400,24,'#2f6b57',500);
  rect(0,420,108,72,'#d3202a');
  const star=(x,y,n,t)=>{g.fillStyle='#ffd84a';g.beginPath();for(let i=0;i<10;i++){const a=t+i*pi/5,q=i%2?n*.4:n;g.lineTo(x+q*Math.sin(a),y-q*Math.cos(a))}g.fill()};
  star(18,438,11,0);for(const [x,y,t] of [[36,427,.4],[43,434,.8],[43,444,0],[36,451,.4]])star(x,y,4,t);
}
// Trapezoid top with softly rounded ends, as one closed slab.
function table(W,x,z,yaw){
  const b=W.buf('plain'),col=W.lin('#e3ddcd'),edge=W.lin('#b7a888'),c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v],pts=[];
  for(const [u,v,a] of [[.66,.28,0],[.34,-.28,pi/2],[-.34,-.28,pi],[-.66,.28,1.5*pi]])for(let i=0;i<4;i++){const t=a+(i/3)*pi/2;pts.push([u+.09*Math.cos(t),v-.09*Math.sin(t)])}
  // Counter-clockwise seen from above.
  pts.sort((p,q)=>Math.atan2(q[1],q[0])-Math.atan2(p[1],p[0]));
  for(const [y,ny,flip] of [[.74,1,false],[.708,-1,true]]){
    const [a,e]=at(0,0),k=b.v(a,y,e,0,ny,0,0,0,...col);
    for(const [u,v] of pts){const [p,q]=at(u,v);b.v(p,y,q,0,ny,0,0,0,...col)}
    for(let i=0;i<16;i++){const m=k+1+i,n=k+1+(i+1)%16;flip?b.tri(k,n,m):b.tri(k,m,n)}
  }
  for(let i=0;i<16;i++){
    const [u,v]=pts[i],[m,n]=pts[(i+1)%16],[a,d]=at(u,v),[p,q]=at(m,n),l=Math.hypot(p-a,q-d)||1;
    b.quad([a,.708,d],[p,.708,q],[p,.74,q],[a,.74,d],[-(q-d)/l,0,(p-a)/l],undefined,edge);
  }
  for(const [u,v] of [[.55,.22],[-.55,.22],[.3,-.22],[-.3,-.22]]){const [p,q]=at(u,v);W.cyl('metal',p,.0,q,.021,.708,'#c9cdcc',9)}
}
function stool(W,x,z,yaw,col){
  const c=Math.cos(yaw),s=Math.sin(yaw),p=(u,d)=>[x+c*u+s*d,z-s*u+c*d];
  W.box('plain',x,.42,z,.38,.03,.37,col,yaw);
  const [u,v]=p(0,-.185);W.box('plain',u,.58,v,.37,.24,.022,col,yaw,-.13);
  for(const a of [-.16,.16])for(const d of [-.16,.16]){const [e,f]=p(a,d);W.box('metal',e,0,f,.022,d<0?.64:.42,.022,'#b9bfbf',yaw)}
}
function stack(W,b,x,z,len,i){
  // Double-sided grey steel bay, with its coloured guide on the aisle end.
  b(x,0,z,.56,.07,len,'#6d7678');
  for(const k of [-1,1])b(x,.07,z+k*len/2,.56,1.96,.028,grey);
  b(x,.07,z,.018,1.94,len-.03,'#a9b1b2');b(x,2.02,z,.58,.03,len+.03,grey);
  for(let j=0;j<6;j++){
    const y=.1+j*.32;
    b(x,y,z,.54,.018,len-.03,'#a4acad');for(const s of [-1,1])b(x+s*.272,y-.012,z,.006,.036,len-.03,'#c0c7c7');
    for(const s of [-1,1]){
      let u=-len/2+.05,k=i*31+j*17+(s>0?7:0);
      while(u<len/2-.07){
        k++;const t=(W.compact?.05:.036)+.032*((k*13)%7)/7;
        if(k%17===0){u+=.16;continue}
        const h=.19+.085*((k*11)%9)/9,lean=k%17===16?.16:0;
        W.box('plain',x+s*.165,y+.018,z+u+t/2,.17,h,t-.003,['#7b3030','#31506b','#c8b98f','#3f6651','#8a6a3f','#d9d5c8','#4c4562','#a8552f'][(k*7+j)%8],0,lean);u+=t+(lean?.045:0);
      }
    }
  }
  b(x,1.55,z-len/2-.02,.42,.24,.012,pearl);W.panel('periodicals',x,1.565,z-len/2-.0275,.4,.2,pi,pearl,uv(i*84,216,82,40));
}
function lowShelf(W,b,x,z,len,yaw,rim){
  const c=Math.cos(yaw),s=Math.sin(yaw),p=(u,y,d,w,h,t,col)=>b(x+c*u+s*d,y,z-s*u+c*d,w,h,t,col,yaw);
  for(const k of [-1,1])p(k*(len/2-.012),0,0,.024,1.08,.3,rim);
  p(0,1.08,0,len,.026,.32,rim);p(0,0,-.14,len-.04,1.08,.012,'#dfe2df');
  for(let j=0;j<3;j++){
    const y=.06+j*.34;p(0,y,0,len-.05,.018,.28,'#eceeea');
    const n=Math.floor((len-.1)/.5);
    for(let i=0;i<n;i++){
      const u=-len/2+.3+i*.5,k=(i*11+j*19)%32,w=.43-.05*((i+j)%3);
      p(u,y+.018,-.02,w,.235,.2,'#ece8dc');
      W.panel('periodicals',x+c*u+s*.0815,y+.019,z-s*u+c*.0815,w-.004,.232,yaw,pearl,uv(k*8,310,232,60));
    }
  }
}
function sofa(W,b,x,z,yaw,n){
  const c=Math.cos(yaw),s=Math.sin(yaw),w=n*.62+.28,p=(u,y,d,a,h,t,col=leather,rx=0)=>b(x+c*u+s*d,y,z-s*u+c*d,a,h,t,col,yaw,rx);
  p(0,.09,0,w,.2,.72);p(0,.29,-.29,w-.04,.47,.16,leather,-.1);
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*.62;p(u,.29,.06,.6,.13,.56,'#2a2b2f');p(u,.42,-.2,.58,.32,.1,'#2a2b2f',-.14)}
  for(const k of [-1,1]){p(k*(w/2-.07),.09,.01,.14,.47,.74);for(const d of [-.3,.3])W.cyl('metal',x+c*k*(w/2-.1)+s*d,0,z-s*k*(w/2-.1)+c*d,.022,.09,steel,8)}
}
function newspapers(W,b,x,z){
  // Papers hang over rods on a dark sloping frame by the entrance.
  for(const k of [-1,1]){W.beam('plain',W.V(x+k*.45,0,z+.26),W.V(x+k*.45,1.24,z-.06),.035,.04,dark);W.beam('plain',W.V(x+k*.45,0,z-.26),W.V(x+k*.45,1.24,z-.03),.035,.04,dark);b(x+k*.45,.2,z,.03,.035,.42,dark)}
  b(x,1.22,z-.045,.96,.04,.06,dark);
  for(let j=0;j<4;j++){
    const y=.42+j*.235,d=.26-.32*y/1.24;
    W.box('metal',x,y+.2,z-d-.015,.92,.02,.02,'#a88a55');
    for(let i=0;i<2;i++){const k=(i+j*2)%4,u=x-.22+i*.44+.02*Math.sin(j*3+i);b(u,y-.1,z-d-.028,.36,.31,.01,'#d9d5c7',0,.24);W.panel('periodicals',u,y-.095,z-d-.062,.35,.305,pi,pearl,uv(k*64,112,63,98))}
  }
}

export function makePeriodicals(W){
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4},ceiling:'none',blinds:.22});
  lessonDoor(W,depth);addPaintings(W);
  W.art('periodicals',W.compact?256:512,W.compact?256:512,(g,w)=>{g.scale(w/512,w/512);prints(g)});
  // White beams with twin linear lights hung between them and a cassette.
  for(const z of [2.45,4.95,7.4])b(0,2.97,z,width,.32,.24,'#eeefeb');
  for(const z of [1.25,3.7,6.2,8.6])for(const x of [-2.5,2.1]){
    b(x,2.79,z,1.62,.055,.2,trim);for(const k of [-.055,.055])W.box('glow',x,2.772,z+k,1.56,.02,.035,'#fffdf2');
    for(const k of [-.6,.6])W.box('metal',x+k,2.845,z,.008,.445,.008,steel);
  }
  b(-.2,3.2,3.7,.84,.07,.84,'#eceeec');b(-.2,3.193,3.7,.46,.01,.46,'#9fa6a6');for(const s of [-1,1]){b(-.2+s*.33,3.19,3.7,.08,.012,.6,dark);b(-.2,3.19,3.7+s*.33,.6,.012,.08,dark)}
  // Two white columns carry the glass line.
  for(const x of [-3.44,3.44])b(x,0,glassZ+.02,.34,2.97,.34,'#f1f0ea');
  // Frameless panes with steel shoes and patch fittings. The central aisle
  // passes between them.
  W.mats.pane=new MeshPhongMaterial({vertexColors:true,side:DoubleSide,forceSinglePass:true,
    transparent:true,depthWrite:false,opacity:.13,specular:0x8a9a9a,shininess:70});
  for(let i=0;i<4;i++){
    const w=1.266,x=(i<2?-1:1)*(i%3?1.353:2.631);
    W.panel('pane',x,.05,glassZ,w,2.65,0,'#cfe9e2');
    for(const k of [-1,1])b(x+k*(w/2-.004),.05,glassZ,.007,2.65,.012,'#8fc4b2');
    W.box('metal',x,0,glassZ,w,.05,.05,'#c6cbcb');W.box('metal',x,2.7,glassZ,w,.05,.045,'#c6cbcb');
    for(const k of [-1,1])for(const y of [.07,2.58])W.box('metal',x+k*(w/2-.1),y,glassZ,.17,.1,.03,'#b4baba');
    for(let j=0;j<4;j++)for(const s of [-1,1])W.panel('periodicals',x-.46+j*.307,1.42+.012*((i+j)%3),glassZ+s*.0085,.225,.295,s>0?0:pi,pearl,uv(((i*4+j)%6)*85,0,84,110));
  }
  lowShelf(W,b,4.16,glassZ,1.04,pi,'#e6e9e6');
  // Reading side, with two joined tables and seats around them.
  for(const [x,z] of [[-2.05,2.98],[2.05,2.98]]){
    shadow(x,z,1.5,1.15,.17);table(W,x,z-.335,pi);table(W,x,z+.335,0);
    for(const [u,v,a] of [[-.34,-.88,0],[.34,-.88,0],[-.34,.88,pi],[.34,.88,pi],[-.98,0,pi/2],[.98,0,-pi/2]])stool(W,x+u,z+v,a,['#d8d4c8','#9fb8a6','#d8d4c8'][Math.round(x+u*3+v)&1]);
    b(x-.2,.742,z+.1,.21,.022,.28,paint[2],.3);b(x+.3,.742,z-.2,.2,.016,.27,paint[6],-.5);b(x+.31,.758,z-.19,.19,.014,.26,pearl,-.38);
  }
  shadow(-4.16,4.72,.9,.5,.3);newspapers(W,b,-4.16,4.78);
  lowShelf(W,b,-.3,.17,3.4,0,'#e6e9e6');lowShelf(W,b,3.05,.17,2.5,0,'#a9cf9a');
  for(const [x,i] of [[-1.1,2],[.4,7],[2.5,6],[3.6,1]])hang(W,i,x,1.52,.002,x<0?.62:.4,x<0?.46:.4,0,{bar:0});
  // Stacks, quiet sofas and scrolls behind the glass.
  for(let i=0;i<3;i++){const x=1.0+i*1.48;shadow(x,7.72,.6,2.5,.5);stack(W,b,x,7.72,2.4,i)}
  shadow(-2.35,9.2,1.6,.8,.5);sofa(W,b,-2.35,9.3,pi,2);
  shadow(-4.32,7.1,.8,1.6,.5);sofa(W,b,-4.38,7.05,pi/2,2);
  W.cyl('plain',-3.05,.4,7.7,.34,.03,'#e6dfcd',20);W.cyl('metal',-3.05,.03,7.7,.03,.37,steel,9);W.cyl('metal',-3.05,0,7.7,.2,.03,steel,16);
  b(-3.08,.43,7.68,.2,.012,.27,paint[4],.4);b(-2.96,.43,7.8,.16,.01,.22,pearl,-.3);
  for(const [x,i] of [[-3.05,0],[-1.6,1]]){b(x,1.3,depth-.012,.36,1.36,.014,'#8d7a56');W.box('metal',x,1.27,depth-.03,.42,.035,.035,'#5a3b26');W.box('metal',x,2.64,depth-.03,.42,.03,.03,'#5a3b26');W.panel('periodicals',x,1.31,depth-.0205,.35,1.32,pi,pearl,uv(390+i*58,112,52,190))}
  W.panel('periodicals',-width/2+.012,1.3,3.1,.54,.72,pi/2,pearl,uv(260,112,120,160));
  W.panel('periodicals',-width/2+.012,2.25,7.05,1.9,.15,pi/2,'#ffffff',uv(0,376,512,36));
  // A small flag hangs beside the scrolls.
  W.panel('periodicals',-.35,2.2,depth-.008,.66,.44,pi,pearl,uv(0,420,108,72));
  clock(W,-2.85,2.45,.012,0,.16);switches(W,-width/2+.006,.5,pi/2,3);sockets(W,-4.1,.004,0,2);
  exitSign(W,-width/2+.02,2.55,doorZ,pi/2);
}
