// Guidance office with meeting room 1010 behind it. Furniture and colours
// follow two school photographs, September 2022 and January 2022. The small
// blue plate reads 1010. Joining the two rooms and putting them beside the
// lobby is an inference. See docs/school-inside-rooms.md.
import {sockets,switches,turned} from './school-details.js';
import {lessonDoor} from './school-lessons.js';
import {addPaintings,hang} from './school-paintings.js';
import {roomShell,bookSpine,paint,pearl,steel,trim,ink,pi} from './school-fittings.js';
import {width,doorZ,floors} from './international-plan.js';

const depth=floors[0].find(r=>r.id==='guidance').depth,left=-width/2;
const maroon='#8d2f33',teal='#067271',grey='#aebbb8',leather='#1c1d22',wall=-.55;
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/512,1-v/512]);

// Brochure covers, a chart of study routes and the number plate.
function prints(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(s,x,y,n,c,w)=>{g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.textAlign='center';g.fillText(s,x,y,w)};
  const names=['CAMPUS LIFE','SCIENCE','ARTS','GUIDE','VISIT DAYS','COURSES','LIBRARY','HOUSING','DESIGN','ENGLISH','SPORT','MAP'];
  for(let i=0;i<12;i++){
    const x=i%6*85,y=Math.floor(i/6)*118,c=paint[(i*5+2)%8];
    rect(x,y,84,117,i%3===1?'#f4c62f':i%3?'#f5f5ef':c);
    rect(x+6,y+34,72,48,i%3?c:'#e7ecef');
    for(let k=0;k<6;k++)rect(x+8+k*12,y+80-9-(k*7+i*5)%27,9,9+(k*7+i*5)%27,i%2?'#27405c':'#6a8fa5');
    rect(x+6,y+78,72,4,'#58784d');
    text(names[i],x+42,y+22,11,i%3?ink:pearl,72);rect(x+12,y+92,44,3,i%3?'#70767c':'#ffffffa0');rect(x+12,y+99,58,3,i%3?'#9a9fa3':'#ffffff80');
  }
  rect(0,240,330,200,'#fbfbf6');rect(0,240,330,30,'#163468');text('MY PATHWAY   升学规划',165,262,18,pearl,310);
  for(let j=0;j<4;j++){rect(12+j*80,284,66,24,paint[j*2]);text('G'+(9+j),45+j*80,302,16,pearl,60);for(let k=0;k<6;k++){rect(12+j*80,318+k*19,9,9,k%2?'#dfe6ea':'#7ea6bb');rect(26+j*80,321+k*19,30+(k*11+j*7)%22,3,'#6f767c')}}
  rect(340,240,160,60,'#2e62a8');text('1010',420,284,44,pearl,130);
  // Contacts sheet and a desktop screen.
  rect(340,310,170,110,'#2b5b80');rect(350,322,70,86,'#f7f8f6');for(let k=0;k<9;k++)rect(356,330+k*8,30+(k*13)%27,3,'#7c8891');rect(430,322,70,40,'#dfeaf0');rect(430,370,70,38,'#f2cf66');
}
function cabinet(W,b,x,z,n){
  // Sloped magazine racks over a two-door base, painted grey steel.
  const m=(...a)=>W.box('plain',...a);
  b(x,0,z,.4,.045,.9,'#6f7b79');m(x,.045,z,.4,.86,.9,grey);m(x-.19,.9,z,.02,1.06,.9,'#93a19e');
  for(const k of [-1,1]){
    m(x,.9,z+k*.44,.4,1.1,.02,grey);
    m(x+.205,.07,z+k*.222,.012,.81,.428,'#b9c5c2');
    W.box('metal',x+.222,.5,z+k*.035,.02,.12,.018,steel);
    for(let i=0;i<3;i++)m(x+.213,.78+i*.022,z+k*.222,.004,.007,.16,'#7d8a87');
  }
  m(x,1.98,z,.42,.03,.92,grey);
  for(let j=0;j<4;j++){
    const y=.93+j*.265;
    m(x+.02,y-.015,z,.38,.014,.87,'#98a6a3');m(x+.205,y-.005,z,.012,.04,.87,'#c3cdca');
    for(let i=0;i<4;i++){
      const k=(i*3+j*5+n*7)%12;if((i+j*3+n)%9===8)continue;
      const u=z-.32+i*.212,o=.235;
      // Each cover leans back against the slope of the shelf.
      const q=(v,t)=>[x+.19-.11*t,y+.008+t*o,u+v*.082],s=uv(k%6*85+1,Math.floor(k/6)*118+1,82,115);
      W.buf('guide').quad(q(1,0),q(-1,0),q(-1,1),q(1,1),[.9,.42,0],s,W.lin(pearl));
      if((i+j)%2)m(x+.15,y,u,.05,.014,.17,paint[k%8]);
    }
  }
}
function armchair(W,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw),p=(u,y,d,w,h,t,col=leather,m='plain',rx=0)=>W.box(m,x+c*u+s*d,y,z-s*u+c*d,w,h,t,col,yaw,rx);
  p(0,.4,0,.48,.1,.46);p(0,.43,0,.44,.09,.42,'#26272d');
  p(0,.52,-.23,.46,.56,.09,leather,'plain',-.11);p(0,.6,-.185,.4,.4,.05,'#282930','plain',-.11);
  for(const k of [-1,1]){p(k*.26,.61,-.02,.055,.045,.36);p(k*.26,.42,-.13,.04,.2,.04,steel,'metal')}
  W.cyl('metal',x,.09,z,.028,.31,ink,8);
  for(let i=0;i<5;i++){const a=i*1.2566+yaw;W.beam('metal',W.V(x,.1,z),W.V(x+.27*Math.sin(a),.06,z+.27*Math.cos(a)),.045,.03,ink);W.cyl('plain',x+.27*Math.sin(a),.002,z+.27*Math.cos(a),.027,.05,ink,8)}
}
function pothos(W,x,y,z){
  turned(W,'plain',x,y,z,[[.075,0],[.1,.03],[.115,.11],[.12,.12],[.105,.125],[0,.11]],'#eceae2',14);
  const b=W.buf('plain'),tone=['#4f8f3b','#77b04c','#3b7733','#9cc765'].map(W.lin);
  for(let i=0;i<46;i++){
    const a=i*2.4,l=.08+.2*((i*7)%11)/11,h=.16+.16*((i*5)%9)/9,c=Math.cos(a),s=Math.sin(a),w=.045;
    const p=(u,v,t)=>[x+c*u-s*v,y+h+t,z+s*u+c*v];
    b.quad(p(l,0,-.012),p(l+.05,w,.012),p(l+.13,0,-.03),p(l+.05,-w,.012),[c*.3,.95,s*.3],undefined,tone[i%4]);
    b.quad(p(l,0,-.014),p(l+.05,-w,.01),p(l+.13,0,-.032),p(l+.05,w,.01),[-c*.3,-.95,-s*.3],undefined,tone[2]);
    if(i%4===0)W.beam('plain',W.V(x+c*.03,y+.1,z+s*.03),W.V(x+c*l,y+h-.01,z+s*l),.006,.006,'#5f8b3e',true);
  }
}
export function makeGuidance(W){
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4},ceiling:'none',blinds:.3,walls:{back:'#e9eeee',front:'#eef1ef'}});
  lessonDoor(W,depth);addPaintings(W);
  W.art('guide',W.compact?256:512,W.compact?256:512,(g,w)=>{g.scale(w/512,w/512);prints(g)});
  // Two pairs of ceiling troughs, one pair above each part.
  for(const [x,l] of [[-3.5,1.2],[-1.7,1.2],[1.1,1.2],[3.3,1.2]])for(const z of [1.1,3.0]){
    b(x,3.225,z,l+.06,.065,.3,trim);for(const k of [-.07,.07])W.box('glow',x,3.208,z+k,l,.022,.045,'#fffdf3');
  }
  // Partition and its burgundy frame, with the door folded back.
  const head=2.16,a=doorZ-.47,c=doorZ+.47;
  b(wall,0,a/2,.12,3.29,a,pearl);b(wall,0,(c+depth)/2,.12,3.29,depth-c,pearl);b(wall,head,doorZ,.12,3.29-head,.94,pearl);
  for(const z of [a+.035,c-.035])b(wall,0,z,.19,head,.07,maroon);b(wall,head-.07,doorZ,.19,.07,.94,maroon);
  b(wall+.125,.015,c+.49,.045,head-.1,.9,teal);b(wall+.152,1.15,c+.7,.008,.75,.22,'#9fbac0');W.box('metal',wall+.17,.95,c+.86,.04,.15,.04,steel);
  for(const z of [a/2,(c+depth)/2])for(const s of [-1,1])b(wall+s*.068,.002,z,.014,.12,z<1?a:depth-c,steel);
  b(wall-.067,1.62,a-.3,.014,.13,.32,'#2e62a8');W.panel('guide',wall-.0755,1.625,a-.3,.31,.12,-pi/2,pearl,uv(342,242,156,56));
  // Office.
  for(const [i,z] of [2.62,3.56].entries()){shadow(left+.24,z,.45,.95,.5);cabinet(W,b,left+.225,z,i)}
  hang(W,4,-2.35,1.35,depth-.002,1.02,.72,pi,{bar:0});
  shadow(-2.3,depth-.42,1.75,.75,.5);
  const sx=-2.3,sz=depth-.42;
  b(sx,.24,sz,1.62,.15,.66,leather);for(const k of [-.4,.4]){b(sx+k,.37,sz-.03,.79,.11,.6,'#24252b');b(sx+k,.45,sz+.27,.79,.36,.14,'#24252b',0,.12)}
  for(const k of [-1,1]){b(sx+k*.84,.3,sz,.09,.34,.66,leather);for(const d of [-.28,.28])W.box('metal',sx+k*.84,0,sz+d,.03,.62,.03,chromed);W.box('metal',sx+k*.84,.62,sz,.05,.03,.62,chromed);W.box('metal',sx+k*.84,.06,sz,.03,.03,.58,chromed)}
  const dx=-2.35,dz=.46;
  shadow(dx,dz,1.55,.68,.45);
  b(dx,.72,dz,1.5,.035,.66,'#cdb28a');for(const k of [-1,1])b(dx+k*.72,0,dz,.03,.72,.62,'#b8976b');b(dx,.3,dz-.28,1.4,.4,.02,'#b8976b');b(dx+.5,.16,dz+.02,.4,.54,.54,'#dad8cf');for(let i=0;i<3;i++)W.box('metal',dx+.5,.28+i*.17,dz+.3,.14,.02,.02,steel);
  W.box('plain',dx-.1,.85,dz-.16,.56,.34,.025,ink);W.panel('guide',dx-.1,.865,dz-.145,.53,.31,0,pearl,uv(342,312,166,106));b(dx-.1,.755,dz-.17,.06,.12,.03,ink);b(dx-.1,.755,dz-.16,.22,.012,.16,ink);
  b(dx-.1,.756,dz+.1,.42,.018,.13,'#2c2e33');b(dx+.2,.756,dz+.1,.06,.022,.1,ink);
  b(dx-.55,.756,dz+.05,.22,.05,.3,'#f4f2e8',.08);b(dx-.56,.806,dz+.04,.21,.02,.29,paint[3],-.05);W.cyl('plain',dx+.42,.756,dz-.1,.038,.095,'#3b7f8e',12);
  armchair(W,dx-.1,dz+.27,pi);
  b(-2.35,1.38,.014,1.5,.94,.028,'#c6a071');W.panel('guide',-2.35,1.41,.0295,1.44,.88,0,pearl,uv(1,241,328,198));
  // Pennants on a cord. Plain colours, no institution named.
  for(let i=0;i<5;i++){const u=-4.05+i*.2,y=2.36,q=W.buf('plain'),k=q.nv,col=W.lin(paint[(i*3+1)%8]);for(const [p,h] of [[-.08,0],[.08,0],[0,-.3]])q.v(u+p,y+h,.008,0,0,1,0,0,...col);q.tri(k,k+2,k+1)}
  switches(W,left+.006,doorZ-.95,pi/2,2);sockets(W,-1.2,0.004,0,2);
  // Meeting room.
  const tx=2.45,tz=2.2,wood='#3a211a';
  shadow(tx,tz,3.2,1.1,.22);
  b(tx,.69,tz,3.44,.03,1.24,'#2c1813');W.box('metal',tx,.72,tz,3.5,.035,1.3,wood);
  W.box('metal',tx,.7555,tz,2.3,.004,.1,'#b7bcbd');for(let i=0;i<5;i++){W.box('metal',tx-.9+i*.45,.7575,tz,.2,.004,.07,'#8b9192');b(tx-.9+i*.45,.7605,tz,.03,.003,.03,ink)}
  for(const k of [-1,1]){b(tx+k*1.15,.02,tz,.3,.68,.8,wood);b(tx+k*1.15,0,tz,.42,.05,.94,'#1e110d')}
  b(tx,.25,tz,2.1,.24,.05,wood);
  for(let i=0;i<4;i++)for(const s of [-1,1]){const x=tx-1.2+i*.8,z=tz+s*.86;shadow(x,z,.5,.5,.3);armchair(W,x,z,s<0?0:pi)}
  armchair(W,tx+2.06,tz,-pi/2);
  pothos(W,tx-.35,.757,tz);
  for(let i=0;i<7;i++){const x=tx-1.35+i*.42,s=i%2?1:-1;b(x,.757,tz+s*.42,.21,.002+.002*(i%3),.297,'#fbfaf4',.2*Math.sin(i*5));if(i%3===0)b(x+.14,.758,tz+s*.4,.009,.009,.14,'#2f5fa4',.7)}
  W.cyl('plain',tx+1.15,.757,tz-.3,.033,.17,'#9ec9d8',12);W.cyl('plain',tx+1.15,.927,tz-.3,.018,.025,'#e9eef0',10);
  // Six pictures in the photograph, large and small along one wall.
  [[3,.05,1.32,.5,.62,1],[1,.72,1.5,.42,.3,0],[1,1.45,1.38,.82,.56,0],[2,2.36,1.45,.56,.72,0],[3,3.2,1.47,.74,.54,0],[7,3.92,1.58,.28,.36,0]].forEach(([i,x,y,w,h,f],n)=>hang(W,n?i:0,x,y,depth-.002,w,h,pi,f?{frame:'#4a2c20',mount:.05}:{bar:0}));
  for(const [i,x] of [[0,1.2],[5,2.05],[6,3.4]])hang(W,i,x,1.4,.002,.56,.7,0,{frame:'#3d2619',mount:.055});
  // Cartons by the wall and a slim bookcase at the window end.
  b(.15,.002,depth-.27,.46,.34,.36,'#b98a55',.08);b(.17,.342,depth-.26,.4,.27,.32,'#c59763',-.06);b(.17,.613,depth-.26,.4,.003,.05,'#dcc79d',-.06);b(.3,.42,depth-.435,.1,.06,.002,pearl,-.06);
  const cz=.2;shadow(3.95,cz,.95,.34,.4);
  for(const k of [-1,1])b(3.95+k*.46,0,cz,.025,1.1,.3,'#6b3e2b');for(let j=0;j<4;j++){b(3.95,.04+j*.34,cz,.92,.025,.3,'#6b3e2b');if(j<3)for(let i=0;i<14;i++)if((i*5+j*3)%11<9)bookSpine(W,3.55+i*.058,.066+j*.34,cz+.08,.046,.2+.06*Math.sin(i*3+j),.18,i*7+j)}
  b(3.95,0,cz-.145,.92,1.08,.012,'#57301f');
  sockets(W,1.4,depth-.004,pi,2);
}
const chromed='#c8cdce';
