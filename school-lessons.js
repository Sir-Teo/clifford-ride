// Original classroom reconstructions from the CIS Showcase (00:25–00:48).
// No video frames, names, faces, or actual student work are used as maps.
import {boatBoard,buildBoats,buildCars} from './school-challenges.js';
import {roomFittings} from './school-details.js';
import {roomShell,paint,pearl,steel,trim,ink,pi} from './school-fittings.js';
import {width,depth as defaultDepth,doorZ} from './international-plan.js';

const paper='#fffef2',desk='#dddccf',tub='#1c9289',navy='#294177',teal='#067271';
const hues=['#ca464a','#ee8c3e','#e5be3c','#5f9c56','#419bb3','#4873b6','#9863a0'];
function printLesson(g,id){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const text=(x,y,s,n,c=ink,w=900)=>{
    g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.textAlign='center';g.fillText(s,x,y,w);
  };
  const shape=(pts,c,w=4)=>{
    g.lineWidth=w;g.strokeStyle=c;g.beginPath();
    for(const [x,y] of pts)g.lineTo(x,y);
    g.closePath();g.stroke();
  };
  if(id==='light'){
    rect(0,0,1024,500,'#f1f7ff');
    text(512,66,'What colours can you see in white light?',41,navy);
    for(let i=0;i<7;i++){
      const r=154-i*11,y=424-i*48;
      g.beginPath();g.ellipse(433,y,r,32,0,0,pi*2);g.strokeStyle=hues[6-i];g.lineWidth=23;g.stroke();
      text(723,y+6,['violet','indigo','blue','green','yellow','orange','red'][i],28,hues[6-i]);
    }
    for(let i=0;i<6;i++)rect(81,122+i*53,101,9,'#88a8b7');
  }else if(id==='senses'){
    rect(0,0,1024,500,'#21514a');text(512,203,'S C I E N C E',128,paper);
    const icons=[
      'M -37 -9 Q -23 -22 -11 -14 Q -2 -9 10 -14 Q 24 -21 37 -8 Q 0 35 -37 -9 M -34 -7 Q 0 4 34 -7',
      'M -12 -39 Q -12 -6 -29 6 C -44 25 -17 28 -6 21 Q 0 33 10 21 C 28 27 39 22 28 8 L 12 -39',
      'M -48 0 Q 0 -55 48 0 Q 0 55 -48 0 Z M -19 0 A 19 19 0 1 1 19 0 A 19 19 0 1 1 -19 0',
      'M -15 37 L -30 -2 Q -36 -14 -26 -12 L -17 -2 L -17 -33 Q -12 -42 -7 -33 L -7 -10 L -7 -43 Q -1 -51 4 -43 L 4 -10 L 4 -36 Q 9 -43 14 -36 L 14 -9 L 14 -27 Q 23 -32 23 -22 L 23 10 L 13 37 Z',
      'M -16 14 C -44 -63 48 -52 20 5 C 10 20 12 41 -5 39 Q -18 38 -16 23 M -9 -7 C -8 -41 22 -20 8 -3 Q -8 1 0 15'
    ];
    for(let i=0;i<5;i++){
      const x=140+186*i;
      dot(x,355,78,['#e96565','#47c672','#ebca3c','#8958c3','#3989bf'][i]);
      g.save();g.translate(x,355);g.lineWidth=4.5;g.strokeStyle=paper;
      g.lineCap='round';g.lineJoin='round';
      if(typeof Path2D!=='undefined')g.stroke(new Path2D(icons[i]));
      if(i===2)dot(0,0,7,paper);
      g.restore();
    }
  }else if(id==='boats'){
    boatBoard(rect,text,shape,g);
  }else{
    rect(0,0,1024,500,'#eefaff');text(512,58,'Compare the attributes of the shapes',39,navy);
    for(const i of [0,1]){
      const x=256+i*512;
      text(x,125,i?'rhombus':'square',54,'#3d817f');
      text(x,182,'4 sides of equal length',29);
      text(x,226,i?'Opposite angles are equal':'4 right angles',27);
      shape(i?[[x,252],[x+79,358],[x,470],[x-79,358]]:[[x-90,271],[x+90,271],[x+90,451],[x-90,451]],'#477789',7);
      if(!i)rect(x-85,425,20,20,'#6a9c9f');
    }
  }
  // Two flanking boards, with the magnetic weekly schedule, senses
  // posters, or a grid of maths vocabulary. Use the lower band for work.
  const labels=id==='light'?['EXPLORING LIGHT','COLOURS']:id==='senses'?['SIGHT','SMELL']:['POLYGONS','QUADRILATERALS'];
  if(id!=='boats')for(const i of [0,1]){
    const x=i*512;
    rect(x,504,510,316,id==='senses'?'#f3dc81':paper);
    text(x+255,556,labels[i],42,ink,464);
    for(let k=0;k<12;k++){
      const u=x+21+k%4*119,y=573+Math.floor(k/4)*77;
      const c=hues[(k+i)%7];
      rect(u,y,109,66,id==='geometry'?navy:paper);
      if(id==='geometry'){
        const pts=[];
        for(let j=0;j<3+(k+i)%6;j++){
          const a=j*2*pi/(3+(k+i)%6);
          pts.push([u+55+24*Math.sin(a),y+35-24*Math.cos(a)]);
        }
        shape(pts,paper,3);
      }else if(id==='light'){
        rect(u+5,y+5,99,12,c);
        for(let j=0;j<4;j++)rect(u+11,y+26+j*9,50+(j*7+i*5+k*17)%42,3,'#758391');
      }else{
        dot(u+54,y+32,24,c);dot(u+59,y+27,16,paint[(i+k)%8]);dot(u+63,y+21,6,paper);
      }
    }
  }
  if(id==='light'){
    // The poster next to the water jug at 00:27. Schematic colour
    // regions and islands, sized to fit above the classroom shelf.
    rect(0,504,510,316,'#f6ecd6');text(143,565,'CANADA',42,navy);
    rect(353,519,134,67,paper);
    for(const x of [353,453])rect(x,519,34,67,'#ce383b');
    g.beginPath();g.fillStyle='#ce383b';
    for(const [x,y] of [[0,2],[4,9],[8,6],[6,19],[12,13],[14,17],[20,16],[18,23],[21,25],[8,34],[9,38],[1,37],[1,44],[-1,44],[-1,37],[-9,38],[-8,34],[-21,25],[-18,23],[-20,16],[-14,17],[-12,13],[-6,19],[-8,6],[-4,9]])
      g.lineTo(420+x,529+y);
    g.fill();
    for(const [i,p] of [
      [[26,600],[129,625],[102,691],[121,756],[84,742],[65,678],[31,663]],
      [[129,625],[191,644],[166,757],[122,756],[102,691]],
      [[191,645],[232,637],[261,691],[220,758],[166,757]],
      [[232,638],[256,615],[284,642],[268,681],[262,690]],
      [[221,758],[268,692],[301,714],[316,753],[362,757],[306,806],[272,766]],
      [[313,664],[355,695],[375,629],[427,698],[378,707],[403,732],[361,757],[316,752]],
      [[394,750],[453,714],[419,768],[400,774]]
    ].entries()){
      shape(p,paper,4);g.fillStyle=paint[i];g.fill();
    }
    for(let i=0;i<14;i++)dot(157+163*Math.sin(i*41)**2,563+57*Math.cos(i*5)**2,6+i%8,paint[(i+4)%8]);
  }
  if(id==='geometry'){
    for(let i=0;i<100;i++){
      const x=41*(i%10),y=824+Math.floor(i/10)*20;
      rect(x,y,40,19,hues[Math.floor(i/15)]);text(x+20,y+16,String(i+1),16,paper);
    }
  }else{
    rect(0,824,410,200,paper);
    text(205,887,id==='light'?'PASSPORT':'SCIENCE',44,navy);
    if(id==='light'){
      for(let j=0;j<7;j++)rect(65+j*41,904,37,7,hues[j]);
      text(205,983,'HERE!',58,navy);
    }else for(let j=0;j<6;j++)rect(47,911+j*16,192+j*37%124,5,'#658ea0');
  }
  for(let i=0;i<6;i++){
    const x=413+i*102;
    rect(x,826,99,196,paper);rect(x+6,833,87,14,paint[i]);dot(x+48,887,28,paint[5-i]);
    for(let j=0;j<9;j++)rect(x+9,932+j*9,48+(i*11+j*23)%34,3,ink);
  }
}

export function lessonDoor(W,depth=defaultDepth){
  const {box,plane}=W,b=(...a)=>box('plain',...a);
  // Open, teal-painted door. Separate stiles, a narrow inset pane and a
  // red stop allow a clear view of the class right from the corridor.
  const x=-width/2;
  plane('plain',x-.149,-.004,doorZ,.32,1.299,trim);
  for(const s of [-1,1])b(x,.01,doorZ+s*.65,.109,2.42,.071,'#8d3430');
  b(x,2.35,doorZ,.13,.083,1.38,'#8d3430');
  const z=doorZ+.61;
  for(const [u,w] of [[.233,.456],[.978,.485]])b(x+u,.025,z,w,2.303,.058,teal);
  b(x+.597,.025,z,.29,1.015,.06,teal);b(x+.597,2.041,z,.29,.287,.06,teal);
  b(x+.595,1.04,z,.295,1.001,.046,ink);
  b(x+.595,1.076,z,.234,.926,.056,'#9fbac0');
  box('metal',x+1.092,.875,z,.049,.15,.163,steel);
  box('metal',x+1.04,.957,z-.087,.166,.033,.038,trim);
  // Overhead closer, its folded arm, and the usual wall fittings. Inferred.
  box('metal',x+.33,2.232,z-.06,.235,.056,.062,steel);
  W.beam('metal',W.V(x+.3,2.3,z-.06),W.V(x+.07,2.315,z-.3),.022,.012,trim);
  roomFittings(W,width,depth,3.29,{z:doorZ,width:1.3});
}

export function makeLesson(W,d){
  const {art,plane,panel,cyl,beam,V}=W,depth=d.depth??defaultDepth;
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4}});
  const boats=d.id==='boats',young=boats||d.id==='senses',math=d.id==='geometry',light=d.id==='light';
  const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);
  const worksheet=uv(0,824,410,200);
  art('lesson',1024,1024,g=>printLesson(g,d.id),true);
  const x=-width/2;
  lessonDoor(W,depth);

  // Recessed screen in a long marker board, chalk rail, two sliding
  // boards, speakers and projecting scrolls of classroom work.
  b(0,.781,.078,6.62,1.78,.149,'#565448');
  b(0,.85,.16,6.52,1.64,.047,paper);
  b(0,.815,.218,6.65,.044,.18,steel);
  b(0,.858,.216,3.284,1.592,.081,'#23242a');
  panel('lesson',0,.905,.264,3.13,1.50,0,pearl,uv(0,0,1024,500));
  for(const k of [-1,1]){
    const X=k*2.45;
    if(!young||boats)panel('lesson',X,1.163,.196,1.452,.914,0,pearl,uv(light||k>0?512:0,504,508,315));
    else{
      for(let j=0;j<7;j++)b(X+.531,1.18+j*.134,.195,.193,.104,.023,hues[j]);
      for(let j=0;j<2;j++)b(X,1.89+j*.171,.198,.572,.016,.013,'#9eb6b4');
    }
    b(k*3.197,2.584,.083,.183,.364,.156,ink);
    b(k*3.197,2.601,.164,.151,.31,.016,'#242933');
    for(let i=0;i<6;i++)b(X-.659+i*.256,.864,.239,.134,.02,.029,paint[i]);
    for(let i=0;i<9;i++)panel('plain',X-.681+i*.172,2.29,.19,.145,.111,0,hues[(i+3)%7]);
    if(math)panel('lesson',k*.871,.147,.186,1.62,.6,0,pearl,worksheet);
  }
  // A clock with a raised painted rim and two hands.
  art('clock',160,160,g=>{
    g.translate(80,80);
    for(const [r,c] of [[79,young?'#b53e34':'#398363'],[69,paper]]){
      g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,pi*2);g.fill();
    }
    g.fillStyle=ink;
    for(let j=0;j<60;j++){g.fillRect(-1,-65,j%5?2:5,j%5?4:11);g.rotate(pi/30)}
    g.rotate(-1.15);g.fillRect(-4,-38,8,42);g.rotate(2.35);g.fillRect(-3,-56,6,60);
  },true);
  W.mats.clock.alphaTest=.52;
  panel('clock',.071,2.594,.044,.413,.413);
  // Pleated navy/cyan curtains on a projecting rail.
  b(4.43,2.932,depth/2,.082,.065,depth-.25,steel);
  for(const [pos,n] of [[.22,young?4:12],[4.48,5],[depth-(young?.69:1.48),young?6:15]]){
    for(let j=0;j<n;j++)b(4.42+.051*Math.sin(j*2.1),.129+j%3*.012,pos+j*.09,.097,2.804,.123,
      ['#2b5f80','#377a9d','#3b8aaf','#316a89'][j%4],j%2?.47:-.47);
  }
  // The rear / corridor-side bulletin boards, short essays and art.
  for(const k of [0,1]){
    const y=.983;
    if(k)b(x+.065,y,6.135,.096,1.49,5.34,'#865535');
    else b(0,y,depth-.066,6.244,1.49,.104,'#865535');
    const wall=young?'#252e38':math?'#276d6c':'#eab84a';
    if(k)b(x+.132,y+.048,6.135,.05,1.397,5.244,wall);
    else b(0,y+.048,depth-.13,6.13,1.397,.042,wall);
    for(let i=0;i<20;i++){
      const u=(i%10-4.5)*(k?.504:.596);
      panel('lesson',k?x+.166:u,1.104+Math.floor(i/10)*.635,k?6.135-u:depth-.162,.377,.552,k?pi/2:pi,pearl,uv(413+((i+3*k)%6)*102,826,98,196));
    }
  }
  // Three rows of flags or small suspended art sheets.
  for(const row of [3.75,6.24,8.729]){
    for(let i=0;i<13;i++){
      const u=(i-6)*.646,y=2.84+.109*(u/4)**2;
      if(math){
        for(let j=0;j<3;j++)b(u,y-.232+.078*j,row,.328,.078,.012,[paint[(i+5)%8],paper,paint[(i+j)%8]][j]);
      }else{
        for(const k of [-1,1])panel('lesson',u,y-.277,row,.239,.287,k===1?0:pi,pearl,uv(413+i%6*102,826,98,196));
      }
      b(u,y,row,.669,.014,.012,steel,0,0,u*.014);
    }
  }
  const height=young?.633:.721;
  function stool(x,z,col,h=.417){
    shadow(x,z,.415,.418);
    for(const k of [-1,1])for(const l of [-1,1])
      b(x+k*.141,.024,z+l*.141,.062,h-.023,.063,col,0,l*.086,-k*.086);
    b(x,h-.073,z,.356,.074,.35,col);
    for(const k of [-1,1])b(x,h-.142,z+k*.144,.328,.088,.045,col);
  }
  function station(x,z,k,i){
    const h=height,frame='#abb1b2',y=h-.159;
    shadow(x,z,.94,.71);
    b(x,y,z,.709,.12,.446,steel);
    panel('plain',x,y+.024,z+k*.227,.62,.082,k===1?0:pi,'#586466');
    for(const j of [-1,1]){
      const u=x+j*.345;
      b(u,.056,z,.058,h-.069,.087,frame);
      // The dark shoes cover both ends of this runner.
      b(u,.014,z,.069,.052,.513,frame,0,0,0,true);
      for(const n of [-1,1])b(u,.005,z+n*.231,.073,.062,.064,ink);
    }
    b(x,h-.045,z,.892,.047,.582,desk);
    b(x,h-.058,z,.896,.017,.588,'#819092');
    if(i%4!==2&&!(boats&&z<4||math&&x>0&&z<3)){
      plane('lesson',x-.066,h+.005,z,.406,.272,pearl,math?uv(413+i%6*102,826,98,196):worksheet);
      b(x+.219,h+.004,z,.017,.017,.227,paint[i%8],.28);
    }
    const a=z+k*.57;
    if(light)return stool(x,a,i%3?'#add749':'#a9cd42');
    const seat=young?.361:.428;
    shadow(x,a,.456,.464);
    b(x,seat,a,.438,.047,.415,'#9ba9b1');
    for(const j of [-1,1]){
      const u=x+.172*j;
      b(u,.012,a,.036,.038,.411,steel);
      b(u,.031,a-k*.16,.032,seat,.033,steel);
      b(u,.029,a+k*.16,.032,seat+.324,.038,steel);
      b(x+.154*j,seat+.133,a+k*.197,.128,.174,.055,'#a2b2b6');
    }
    for(const n of [.123,.301])b(x,seat+n,a+k*.197,.432,.074,.055,'#99abb0');
  }
  // Distinct teaching layouts with a metre-wide continuous central aisle.
  for(const s of [-1,1])for(let r=0;r<4;r++)for(let j=0;j<3;j++){
    const u=s*(.988+j*(young?.937:1.077)),k=young&&r%2===0?-1:1;
    station(u,young?3.24+Math.floor(r/2)*3.09+r%2*.606:2.604+r*1.633,k,3*r+j+(s>0?1:0));
  }
  if(boats)for(const s of [-1,1])buildBoats(W,b,s,height);
  if(math)buildCars(W,b,2.604,height);
  // Open classroom storage and the instructor's desk.
  const sx=3.831;
  b(sx,.012,.207,1.01,2.199,.325,'#747573');
  for(let j=0;j<5;j++)b(sx,.041+j*.543,.295,1.069,.041,.501,trim);
  for(const k of [-1,1])b(sx+.508*k,.041,.285,.046,2.186,.477,trim);
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const u=sx+(i-3.5)*.114,h=.29+.094*Math.cos(17*i+8*j);
    b(u,.082+j*.543,.406,.105,h,.231,paint[(i+j)%8]);
    panel('plain',u,.125+j*.543,.525,.079,.068,0,pearl);
  }
  b(3.155,0,1.145,1.44,.719,.651,'#a3a6a5');
  b(3.155,.719,1.145,1.529,.059,.737,'#c29972');
  b(3.394,.778,1.14,.28,.03,.164,ink);b(3.394,.808,1.14,.072,.155,.054,ink);
  b(3.394,.946,1.14,.534,.318,.058,'#424448');
  if(young){
    // A striped pocket organiser hangs below the marker board.
    for(let i=0;i<4;i++){
      const c=['#365498','#489367','#bd4346','#dcc838'][i],x=-2.92+.284*i;
      b(x,.091,.097,.284,.69,.052,c);
      for(let j=0;j<6;j++)b(x,.142+.105*j,.133,.276,.017,.032,trim);
    }
    for(const u of [2.54,3.094])stool(u,1.76,'#2751cd');
    // Large yellow work boards stand apart from the wall at the back.
    for(const k of [-1,1]){
      const x=k*2.106,z=depth-.479;
      b(x,0,z,1.71,.663,.61,steel);
      b(x,.663,z,1.759,.043,.688,trim);
      b(x,.706,z,1.607,1.014,.046,'#ebb64b');
      panel('lesson',x,.722,z-.029,1.573,.98,pi,pearl,uv(k===1?0:512,504,508,314));
      for(const j of [-1,1])b(x+j*.811,.706,z-.176,.048,1.01,.35,'#f0d166',-.263*j);
    }
  }else if(light){
    // Map and water dispenser at the leading edge of the curtains.
    b(3.963,1.412,.621,1.278,.827,.049,'#837e65');
    panel('lesson',3.963,1.433,.652,1.242,.785,0,pearl,uv(0,504,508,315));
    b(4.052,0,1.544,.393,.862,.391,trim);
    b(4.052,.468,1.747,.318,.287,.064,'#757e81');
    for(const k of [-1,1])b(4.052+k*.072,.675,1.799,.041,.067,.078,k===1?navy:hues[0]);
    cyl('plain',4.052,.864,1.544,.084,.122,'#5686bb',12,.163);
    cyl('plain',4.052,.984,1.544,.164,.264,'#759ec5',12);
    for(const y of [1.014,1.101,1.209])cyl('plain',4.052,y,1.544,.172,.023,'#a9c7de',12);
    // Showcase 00:27–29. The raised collection slip, perforated mint
    // basket and orange lid are visible together. Placement is inferred.
    const cx=2.976,mint='#59c9af';
    b(2.568,.778,1.14,.306,.21,.371,paper);
    b(2.568,.982,1.14,.319,.051,.382,'#e97735');
    panel('plain',2.568,.947,1.334,.052,.082,0,'#f1bc42');
    for(let j=0;j<2;j++)panel('plain',2.568,.955+j*.036,1.336,.05,.013,0,ink);
    b(cx,.779,1.14,.437,.024,.328,tub);
    for(let j=0;j<6;j++)
      b(cx+.009*(j%3),.802,1.045+j*.037,.298,.136+j*.007,.013,j%2?paper:'#acdedb',0,.082);
    b(cx,.802,1.018,.314,.324,.007,paper);
    panel('lesson',cx,.963,1.023,.306,.157,0,pearl,worksheet);
    for(const k of [-1,1]){
      const z=1.14+k*.16;
      b(cx,.79,z,.437,.034,.024,mint);
      b(cx,.913,z,.449,.024,.034,mint);
      b(cx+k*.212,.79,1.14,.018,.132,.327,tub);
      b(cx+k*.212,.913,1.14,.028,.024,.32,mint,0,0,0,true);
      for(let j=0;j<2;j++)b(cx,.849+j*.031,z,.417,.008,.014,mint);
      for(let j=-6;j<=6;j++)b(cx+j*.031,.823,z,.009,.093,.012,mint);
    }
  }else{
    // A small freestanding place-value demonstration frame at the board.
    for(const k of [-1,1])b(-2.39+.59*k,.04,.404,.04,1.318,.045,ink);
    for(let i=0;i<7;i++){
      beam('metal',V(-2.98,.315+i*.146,.404),V(-1.8,.315+i*.146,.404),.014,.014,steel);
      for(let j=0;j<8;j++)cyl('plain',-2.901+j*.104+(i>j?.305:0),.268+i*.146,.404,.048,.095,hues[i],8);
    }
  }
}
