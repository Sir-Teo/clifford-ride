// Room 608, performing arts. Walls, board, door and drum kit follow the Gala
// Night 2024 film (00:12–03:24). The poster for the evening gives the room
// number. Its place on the sixth-floor gallery and the sizes are inferred.
// See docs/school-inside-rooms.md.
import {clock,switches,trophy,turned} from './school-details.js';
import {lessonDoor} from './school-lessons.js';
import {roomShell,paint,pearl,steel,trim,ink,pi} from './school-fittings.js';
import {width,depth,doorZ} from './international-plan.js';

const turquoise='#4aa79c',cork='#a9764a',black='#1d1f25',chrome='#b4babd',mauve='#8c6f6d';
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);

function sheet(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const line=(pts,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.stroke()};
  const text=(s,x,y,n,c=ink,w=900,f='sans-serif')=>{g.fillStyle=c;g.font='bold '+n+'px '+f;g.textAlign='center';g.fillText(s,x,y,w)};
  let seed=77;const r=()=>(seed=seed*16807%2147483647)/2147483647;
  // Letters cut from white card with piano keys along the foot.
  rect(0,0,1024,104,pearl);
  const word='PERFORMING ARTS';
  for(let i=0;i<word.length;i++){
    if(word[i]===' ')continue;
    const x=38+i*68;
    g.save();g.translate(x,88+(i%3-1)*3);g.rotate((i*7%5-2)*.018);
    g.textAlign='center';g.font='900 88px Arial Black,Arial,sans-serif';
    g.lineJoin='round';g.lineWidth=17;g.strokeStyle='#23252b';g.strokeText(word[i],0,0,62);
    g.lineWidth=6;g.strokeStyle='#fffef8';g.strokeText(word[i],0,0,62);
    g.fillStyle='#fffef8';g.fillText(word[i],0,0,62);
    g.fillStyle='#23252b';for(let k=-3;k<4;k++)g.fillRect(k*9-2,-30,4,18);for(let k=0;k<5;k++){g.beginPath();g.arc(-20+k*10+(i%2)*4,-54+(k*7+i*5)%12,2.6,0,2*pi);g.fill()}
    g.restore();
  }
  // Cork with pinned sheets. Every poster is an original drawing.
  rect(0,108,1024,476,cork);
  for(let i=0;i<9000;i++)rect(1024*r(),108+476*r(),1+2*r(),1+2*r(),['#8e5d36','#c08d5c','#b98050','#7d5230'][i&3]+'88');
  const pin=(x,y,k)=>{dot(x+1.5,y+2,4,'#0005');dot(x,y,4,paint[k%8]);dot(x-1.2,y-1.4,1.3,'#fff9')};
  const page=(x,y,w,h,c='#fffdf4',k=0)=>{rect(x+3,y+4,w,h,'#3a22128c');rect(x,y,w,h,c);pin(x+w/2,y+5,k)};
  page(16,122,142,58,'#fdf6e4',1);text('Welcome',87,164,31,'#b4405a',130,'Georgia');
  ['Tempo','Rhythm','Pitch','Melody','Harmony','Dynamics','Timbre','Form'].forEach((s,i)=>{
    const x=176+i%4*102,y=120+Math.floor(i/4)*62;
    page(x,y,94,54,'#fff',i);rect(x+6,y+12,82,13,paint[i]);text(s,x+47,y+23,12,pearl,78);
    for(let k=0;k<4;k++)rect(x+8,y+31+k*5,52+r()*24,1.6,'#6d7178');
  });
  ['PLAY','MAKE','MOVE','LISTEN','PRACTISE','PERFORM'].forEach((s,i)=>{
    const x=16+i%2*138,y=196+Math.floor(i/2)*124;
    page(x,y,128,114,'#fffdf4',i+2);rect(x+6,y+12,116,24,['#26333b','#c0506d','#3a7fa6','#d28c35','#497c56','#6e5293'][i]);text(s,x+64,y+30,19,pearl,108);
    for(let k=0;k<9;k++)rect(x+10,y+45+k*7,70+r()*38,2,'#63676e');
  });
  // A purple arrow sheet and a stave with a treble clef.
  page(306,262,104,206,'#8e5aa6',3);
  g.fillStyle='#f3cf45';g.beginPath();for(const [x,y] of [[358,286],[392,330],[370,330],[370,452],[346,452],[346,330],[324,330]])g.lineTo(x,y);g.fill();
  for(let i=0;i<6;i++)text('CRESC.'[i],358,352+i*18,13,'#8e5aa6');
  page(426,262,150,136,'#fdfcf5',0);text('TREBLE CLEF',501,287,17);
  for(let i=0;i<5;i++)rect(438,312+i*11,126,1.5,ink);
  g.save();g.translate(460,356);line([[2,30],[-5,24],[5,20],[0,-42],[8,-52],[10,-36],[-9,-12],[-10,6],[4,10],[12,0],[4,-8],[-3,-1]],2.8,ink);g.restore();
  [0,3,1,4,2].forEach((k,i)=>{const x=488+i*16,y=352-k*6;g.save();g.translate(x,y);g.rotate(-.35);g.fillStyle=ink;g.beginPath();g.ellipse(0,0,6,4.3,0,0,2*pi);g.fill();g.restore();rect(x+5,y-27,1.5,26,ink)});
  page(426,412,150,154,'#e6efe4',5);text('GALA NIGHT',501,440,20,'#7f2940',138);
  for(let i=0;i<7;i++){const a=i*pi/6-pi/2;line([[501,552],[501+80*Math.sin(a),552-80*Math.cos(a)]],7,['#d84b53','#eaae43','#3b8c83'][i%3])}
  dot(501,552,15,'#7f2940');
  page(306,482,104,86,'#fff',6);for(let i=0;i<5;i++)rect(314,500+i*13,88,8,i%2?'#e7eef2':paint[i]);
  // Rows of round symbols on white cards, at the right of the film frame.
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const x=594+i*104,y=120+j*91,k=i+j*4;
    page(x,y,94,82,'#fff',k);dot(x+47,y+40,26,[black,'#e9b13e','#d56785','#3b85a8','#6fa55a'][k%5]);
    g.save();g.translate(x+47,y+40);
    if(k%4===0){g.fillStyle=pearl;g.beginPath();g.ellipse(-7,9,7,5,-.4,0,2*pi);g.ellipse(9,6,7,5,-.4,0,2*pi);g.fill();line([[-1,8],[-1,-14],[15,-17],[15,5]],2.5,pearl)}
    else if(k%4===1){line([[-14,0],[-5,0],[4,-10],[4,10],[-5,0]],3,pearl);for(const q of [9,15])line([[q,-q*.6],[q+3,0],[q,q*.6]],2.4,pearl)}
    else if(k%4===2){dot(-5,-3,10,pearl);dot(8,4,8,pearl);dot(-8,-5,2,ink);dot(-2,-5,2,ink);line([[-9,1],[-5,4],[-1,1]],1.8,ink)}
    else{rect(-13,-9,26,18,pearl);for(let q=0;q<4;q++)rect(-9+q*6,-9,2.4,11,ink)}
    g.restore();rect(x+18,y+71,58,4,'#747980');
  }
  // Printed cloth for the piano, music on the stands and the door notices.
  rect(0,596,512,256,'#efe4d2');
  for(let i=0;i<60;i++){
    const x=512*r(),y=600+248*r(),s=8+13*r(),c=['#b6485a','#d98a8f','#8f3550','#c86f4f'][i&3];
    for(let k=0;k<3;k++){g.save();g.translate(x,y);g.rotate(r()*6);g.fillStyle=['#5f7d55','#7f9a67','#48694a'][k];g.beginPath();g.ellipse(s*1.15,0,s*.75,s*.27,0,0,2*pi);g.fill();g.restore()}
    for(let k=0;k<6;k++)dot(x+s*.5*Math.cos(k*1.05),y+s*.5*Math.sin(k*1.05),s*.43,c);
    dot(x,y,s*.3,'#f2c8a0');
  }
  rect(0,852,512,8,'#b28b4b');
  rect(520,596,240,300,'#fffef7');text('SPRING SONG',640,626,20,ink,220,'Georgia');
  for(let j=0;j<6;j++){for(let k=0;k<5;k++)rect(534,646+j*40+k*5,212,1,'#444');for(let k=0;k<12;k++){const y=648+j*40+20*r();dot(545+k*17,y,2.8,ink);rect(547+k*17,y-13,1,13,ink)}}
  rect(770,596,150,200,'#fff');text('↑',845,640,46,'#c43e35');text('EXIT ROUTE',845,668,16,'#c43e35');
  for(let i=0;i<12;i++)rect(784,682+i*8,60+r()*58,2,'#7c8085');
  rect(770,804,150,92,'#fff');rect(786,816,118,54,'#dde3e6');text('608',845,856,36,'#163468');
}

// Folding chair with a padded seat, facing the performers.
function chair(W,x,z){
  const c=(...a)=>W.box('plain',...a),m=(...a)=>W.box('metal',...a),s=.19;
  c(x,.437,z,.4,.036,.41,mauve);c(x+.215,.56,z,.03,.27,.41,mauve,0,0,-.12);
  for(const k of [-1,1]){
    m(x+.02,.012,z+k*s,.022,.835,.022,chrome,0,0,-.47);
    m(x+.03,.008,z+k*(s-.03),.022,.49,.022,chrome,0,0,.56);
  }
  m(x+.15,.2,z,.018,.018,.36,chrome);m(x-.2,.012,z,.02,.02,.4,chrome);
}
function kit(W,x,z){
  const {cyl,beam,V,box}=W,red='#7d1424',skin='#efeae0';
  // The bass drum lies on its side. Its hoops and lugs face the room.
  const b=W.buf('plain'),n=20,R=.27;
  const face=(r,d,col)=>{const c=W.lin(col),k=b.v(x,R+.03,z+d,0,0,1,0,0,...c);for(let i=0;i<n;i++){const a=2*pi*i/n;b.v(x+r*Math.cos(a),R+.03+r*Math.sin(a),z+d,0,0,1,0,0,...c)}for(let i=0;i<n;i++)b.tri(k,k+1+i,k+1+(i+1)%n)};
  const ring=(r,a0,a1,col)=>{const c=W.lin(col);for(let i=0;i<n;i++){const a=2*pi*i/n,e=2*pi*(i+1)/n,m=(a+e)/2,p=(t,d)=>[x+r*Math.cos(t),R+.03+r*Math.sin(t),z+d];b.quad(p(a,a0),p(e,a0),p(e,a1),p(a,a1),[Math.cos(m),Math.sin(m),0],undefined,c)}};
  ring(R,-.2,.2,red);ring(R+.014,.18,.215,chrome);ring(R+.014,-.215,-.18,chrome);face(R,.2,skin);face(.11,.202,'#22252b');
  const drum=(u,y,v,r,h)=>{cyl('plain',x+u,y,z+v,r,h,red,16);for(const k of [0,h-.022])cyl('metal',x+u,y+k,z+v,r+.008,.022,chrome,16);cyl('plain',x+u,y+h,z+v,r*.97,.004,skin,16,r*.97,2);
    for(let i=0;i<6;i++){const a=i*pi/3;box('metal',x+u+(r+.008)*Math.cos(a),y+h*.3,z+v+(r+.008)*Math.sin(a),.018,h*.4,.018,chrome,-a)}};
  drum(-.17,.63,.02,.14,.2);drum(.17,.63,.02,.15,.22);drum(.55,.26,-.12,.19,.34);drum(-.5,.52,-.15,.17,.13);
  for(const [u,y,v,r] of [[-.62,.96,.12,.2],[.64,1.06,.14,.23],[-.7,.82,-.2,.16]]){
    cyl('metal',x+u,y,z+v,r,.012,'#c9a24e',18,.03);cyl('metal',x+u,.03,z+v,.011,y,chrome,6);
    for(let i=0;i<3;i++){const a=i*2.1+.4;beam('metal',V(x+u,.3,z+v),V(x+u+.2*Math.cos(a),.015,z+v+.2*Math.sin(a)),.014,.014,chrome)}
  }
  cyl('metal',x-.5,.03,z-.15,.012,.5,chrome,6);for(const s of [-1,1])beam('metal',V(x+.55+s*.15,.3,z-.12),V(x+.55+s*.2,.01,z-.12),.014,.014,chrome);
  cyl('plain',x-.02,.43,z-.42,.16,.06,black,14);cyl('metal',x-.02,.03,z-.42,.02,.42,chrome,7);
}
function keyboard(W,x,z,lid=false){
  const b=(...a)=>W.box('plain',...a),{beam,V}=W;
  for(const k of [-1,1])for(const s of [-1,1])beam('metal',V(x+k*.36-s*.24,.03,z),V(x+k*.36+s*.24,.79,z),.032,.032,black);
  for(const k of [-1,1])b(x+k*.36,.008,z,.05,.03,.42,black);
  b(x,.79,z,1.32,.11,.29,black);b(x,.9,z-.1,1.3,.012,.08,'#34373f');
  for(let i=0;i<52;i++){const u=x-.63+i*.0242;b(u,.895,z+.065,.0225,.014,.14,pearl);if(i<51&&i%7!==2&&i%7!==6)b(u+.0121,.905,z+.03,.012,.016,.085,black)}
  for(let i=0;i<9;i++)b(x-.2+i*.05,.912,z-.1,.03,.005,.02,i===3?'#c34b42':'#747a86');
  if(lid){b(x,.92,z-.13,.62,.22,.016,'#2a2c33',0,-.24);W.panel('board608',x,.935,z-.104,.42,.2,0,pearl,uv(520,596,240,150))}
}
function musicStand(W,x,z,yaw){
  const {beam,V,cyl}=W,c=Math.cos(yaw),s=Math.sin(yaw);
  cyl('metal',x,.03,z,.012,.98,black,6);
  for(let i=0;i<3;i++){const a=i*2.094+.3;beam('metal',V(x,.24,z),V(x+.24*Math.cos(a),.012,z+.24*Math.sin(a)),.016,.016,black)}
  W.box('metal',x,.98,z,.5,.32,.012,'#25272d',yaw,-.28);W.box('metal',x+.05*s,.975,z+.05*c,.5,.016,.06,black,yaw);
  W.panel('board608',x+.035*s,1.0,z+.035*c,.23,.26,yaw,pearl,uv(520,596,240,300));
}
function piano(W,x,z){
  // Its back faces the seats. The cloth and three lamps are in the film.
  const b=(...a)=>W.box('plain',...a),wood='#2b2022';
  b(x,0,z,.56,1.2,1.48,wood);b(x+.285,.12,z,.012,.98,1.36,'#3b2b2a');
  for(let i=-2;i<=2;i++)b(x+.296,.12,z+i*.31,.014,.98,.045,wood);
  b(x-.35,.6,z,.26,.16,1.46,wood);b(x-.37,.762,z,.2,.016,1.26,pearl);
  for(let i=0;i<36;i++)if(![2,6].includes(i%7))b(x-.34,.776,z-.6+i*.0345,.11,.014,.016,black);
  for(const k of [-1,1])b(x-.43,0,z+k*.68,.08,.6,.08,wood);
  W.plane('board608',x,1.216,z,.62,1.52,pearl,[[0,.17],[.5,.17],[.5,.41],[0,.41]]);
  b(x,1.2,z,.615,.013,1.515,'#e7dac6');
  W.panel('board608',x+.312,.84,z,1.52,.375,pi/2,pearl,uv(0,596,512,120));
  for(const k of [-1,1])W.panel('board608',x,.9,z+k*.762,.62,.315,k>0?0:pi,pearl,uv(0,700,200,110));
  for(let i=0;i<50;i++)b(x+.313,.79+.008*(i%3),z-.745+i*.0304,.005,.055,.012,'#d8b878');
  for(const k of [-.42,0,.42]){
    W.cyl('plain',x,1.217,z+k,.055,.03,'#57422f',12);W.cyl('metal',x,1.247,z+k,.018,.04,'#b08d4c',8);
    turned(W,'glow',x,1.285,z+k,[[.016,0],[.022,.02],[.043,.055],[.043,.085],[.02,.115],[0,.12]],'#ffd9a0',10);
  }
  b(x-.85,.43,z,.34,.08,.72,black);for(const s of [-1,1])for(const k of [-1,1])b(x-.85+s*.13,0,z+k*.31,.04,.43,.04,wood);
}
function loudspeaker(W,x,z,yaw){
  const {beam,V}=W,c=Math.cos(yaw),s=Math.sin(yaw);
  W.cyl('metal',x,.3,z,.018,1.0,black,7);
  for(let i=0;i<3;i++){const a=i*2.094+yaw;beam('metal',V(x,.72,z),V(x+.38*Math.sin(a),.015,z+.38*Math.cos(a)),.02,.02,black)}
  W.box('plain',x,1.28,z,.34,.58,.3,black,yaw);W.box('plain',x+.152*s,1.31,z+.152*c,.3,.52,.008,'#33363c',yaw);
  for(const [y,r] of [[1.45,.12],[1.73,.055]])for(let i=0;i<12;i++){const a=i*pi/6;W.box('plain',x+.16*s+r*Math.cos(a)*c,y+r*Math.sin(a),z+.16*c-r*Math.cos(a)*s,r*.53,.012,.006,'#5b5f67',yaw,0,a+pi/2)}
}

export function makePerforming(W){
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4},
    walls:{door:turquoise,back:turquoise},ceiling:'grid',blinds:.55});
  lessonDoor(W,depth);
  W.art('board608',W.compact?512:1024,W.compact?512:1024,(g,w)=>{g.scale(w/1024,w/1024);sheet(g)});
  // Board, heading and wall speaker on the white wall beside the door.
  const cx=.15;
  b(cx,.98,.014,4.02,1.64,.028,'#9a6b3f');
  W.panel('board608',cx,1.02,.0295,3.94,1.56,0,pearl,uv(0,108,1024,476));
  W.panel('board608',cx,2.64,.006,3.94,.34,0,pearl,uv(0,0,1024,104));
  W.box('plain',-2.35,2.52,.13,.2,.42,.2,'#8d9193');W.box('plain',-2.35,2.545,.233,.17,.36,.006,'#6b6f72');
  clock(W,-2.95,2.55,.012,0,.17);
  W.panel('board608',-width/2+.012,1.35,.42,.24,.32,pi/2,pearl,uv(770,596,150,200));
  W.panel('board608',-width/2+.012,1.12,.42,.24,.15,pi/2,pearl,uv(770,804,150,92));
  switches(W,-width/2+.006,2.55,pi/2,3);
  // The pale door in a pine frame further along the turquoise wall, 03:20.
  b(-width/2+.02,0,3.55,.04,2.16,1.06,'#b98a58');b(-width/2+.032,.01,3.55,.04,2.07,.9,'#ede6d3');
  W.box('metal',-width/2+.07,.98,3.9,.05,.15,.04,steel);
  shadow(.95,.72,1.5,.6,.5);kit(W,.95,.74);
  shadow(2.7,.72,1.4,.5,.4);keyboard(W,2.72,.72,true);
  shadow(3.2,1.55,1.3,.4,.35);keyboard(W,3.25,1.62);
  loudspeaker(W,-1.5,.5,.35);loudspeaker(W,-4.3,9.25,2.3);
  for(const [x,z,a] of [[-.75,.62,.3],[-1.6,8.75,-1.2],[-2.35,8.95,-.9]])musicStand(W,x,z,a);
  shadow(-2.9,5.9,.7,1.55,.55);piano(W,-2.95,5.9);
  for(let i=0;i<4;i++)for(const s of [0,1])for(let k=0;k<5;k++){
    const x=.74+i*.9,z=(s?6.52:3.02)+k*.56;
    shadow(x,z,.42,.42,.22);chair(W,x,z);
  }
  // Spare chairs folded against the rear wall, cables and two cases.
  for(let i=0;i<6;i++){W.box('plain',3.9-i*.075,.02,9.5,.035,.86,.42,mauve,0,-.12);W.box('metal',3.925-i*.075,.02,9.48,.012,.88,.44,chrome,0,-.12)}
  b(-3.3,.01,9.45,1.02,.16,.38,'#26282e',.06);b(-3.3,.17,9.44,.98,.14,.34,'#4a2a22',-.05);
  for(const k of [-.3,.3])W.box('metal',-3.3+k,.2,9.262,.09,.05,.012,'#c5a65b');
  for(let i=0;i<9;i++)W.beam('plain',W.V(.4+i*.28,.012,1.1+.05*Math.sin(i*1.7)),W.V(.68+i*.28,.012,1.1+.05*Math.sin(i*1.7+1.7)),.014,.012,black,true);
  for(let i=0;i<3;i++)trophy(W,4.52,.945,3.1+i*.5,.3-.03*i,.07,'#c99b3c');
}
