// 302 and 303 use the 2026 programme, the earlier Showcase film and
// the Greek display photograph. All of the games and graphics are original.
import {ink,trim,pearl,steel,wood,pi,paint,roomShell,rearBookcase} from './school-fittings.js';
import {lessonDoor} from './school-lessons.js';
import {studySet,blueCurtain} from './school-secondary.js';
import {width,depth,doorZ} from './international-plan.js';

const blue='#2452a5',teal='#137066',paper='#fffdef',navy='#17314f',gold='#ffca4f',red='#c33b36';
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);
const screen=uv(0,0,740,406),poster=uv(746,0,276,406),reading=uv(0,411,1020,312);
const page=i=>uv(i*168,728,164,232);

function drawProjects(g,food){
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  function line(x,y,s,n,c,w=694){
    g.textAlign='center';g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.fillText(s,x,y,w);
  }
  function flag(x,y,w){
    const h=w/13.5;
    rect(x,y,w,h*9,paper);
    for(let i=0;i<9;i+=2)rect(x,y+i*h,w,h,blue);
    rect(x,y,h*5,h*5,blue);rect(x+2*h,y,h,h*5,paper);rect(x,y+2*h,h*5,h,paper);
  }
  function ingredient(x,y,r,j){
    const oval=(u,v,a,b,t,c)=>{
      g.fillStyle=c;g.beginPath();g.ellipse(u,v,a,b,t,0,pi*2);g.fill();
    };
    g.save();g.translate(x,y);g.scale(r/40,r/40);
    dot(0,0,39,'#b5d5c5');dot(0,0,35,paper);
    if(j===0){
      oval(0,5,29,19,-.63,gold);oval(-11,-15,14,6,.38,teal);
      oval(7,11,12,3,-.76,'#e8a427');
    }else if(j===4){
      rect(-16,-13,32,36,'#b8621c');rect(-16,-21,32,7,navy);
      rect(-15,-5,30,17,gold);dot(0,3,7,paper);dot(0,3,4,wood);
    }else if(j===1){
      rect(-1,-27,2,58,teal);
      for(const k of [-1,1])for(let i=0;i<4;i++)
        oval(k*(7+i),-22+12*i,10+i,4+i*.41,k*.63,i%2?teal:'#8bac47');
    }else{
      const c=['#8caa51','#728247','#465342'],v=['#913944','#c87948','#914541'];
      for(let i=0;i<8;i++){
        const a=i*2.4,u=Math.cos(a)*Math.sqrt(i)*9,vv=Math.sin(a)*Math.sqrt(i)*9;
        oval(u,vv,11,7,a,j===2?c[i%3]:j===3?v[i%3]:'#733967');
        oval(u,vv,7,3,a,j===5?'#f7ab76':j===3?'#e7a463':'#bac878');
      }
    }
    g.restore();
  }
  function report(x,y,w,c){
    rect(x,y,w,w*.59,c);
    dot(x+w*.81,y+w*.13,w*.082,gold);
    for(let i=0;i<9;i++){
      const a=x+w*i/9,h=w*(.093+.23*Math.sin(i*2.31)**2);
      rect(a,y+w*.45-h,w*.112,h,i%2?navy:'#1a445b');
      for(let k=0;k<2;k++)rect(a+w*(.014+.051*k),y+w*.47-h,w*.027,w*.027,paper);
    }
    rect(x,y+w*.45,w,w*.14,'#317ca9');
    for(let i=0;i<8;i++)rect(x+w*(.02+i*.118),y+w*(.47+i%3*.04),w*.067,1.4,'#c6f1ef');
  }
  rect(0,0,740,406,food?'#edf4fd':navy);
  if(food){
    rect(0,0,740,84,blue);
    line(370,61,'A TASTE OF GREECE',48,paper);
    flag(41,129,202);
    line(139,333,'Ελλάδα',44,navy);
    for(let i=0;i<3;i++){
      const y=146+i*89;
      dot(323,y,30,teal);line(323,y+12,i+1,33,paper);
      line(527,y+12,['Tell its story','List ingredients','Share a sample'][i],34,navy,299);
    }
    // Yellow science-fair card with a small separate title sheet,
    // blue-framed bowls, an antique temple and two illustrated cans.
    rect(746,0,277,406,'#fce993');
    rect(771,4,210,59,paper);flag(912,10,66);line(845,46,'GREECE',28,blue,110);
    for(const [x,y,a] of [[757,71,71],[839,88,64]]){
      rect(x,y,a,a+6,'#59a6cf');dot(x+a/2,y+a/2+3,a*.41,ink);dot(x+a/2,y+a/2+3,a*.38,paper);
      for(let j=0;j<56;j++){
        const r=2.6*Math.sqrt(j);
        dot(x+a/2+r*Math.sin(j*2.4),y+a/2+r*Math.cos(j*2.4),3.4,[teal,wood,trim,gold][j%4]);
      }
    }
    line(962,92,'INGREDIENTS',15,ink,106);
    for(const i of [0,1]){
      const x=915+i*52;
      rect(x,115,43,59,i?'#a2d7e5':'#cd9163');
      for(let j=0;j<6;j++)rect(x+4,128+j*7,21+j%3*6,2,navy);
      rect(x,112,43,6,ink);
    }
    line(816,191,'History',27,'#934328');
    for(let k=0;k<2;k++){
      rect(757+k*63,201,57,93,'#d6a25a');
      for(let j=0;j<12;j++)rect(761+k*63,207+j*7,41+j%3*3,1.7,ink);
    }
    rect(895,192,119,70,'#8acee3');rect(900,251,107,7,wood);
    for(let j=0;j<8;j++)rect(904+j*13,219,8,32,paper);
    for(let j=0;j<13;j++)rect(898+4*j,218-j*1.7,111-j*8,2,'#bc774e');
    line(951,281,'PARTHENON',15,navy);
    flag(768,307,76);line(928,328,'STEPS',31,teal);
    for(let j=0;j<7;j++)rect(870,342+j*7,100+15*(j%3),2,ink);
  }else{
    // Blue studio backdrop with a field report from the lake.
    report(0,0,740,'#1c8cb1');
    rect(31,24,128,48,red);line(95,59,'LIVE',34,paper);
    rect(0,279,740,91,paper);line(369,342,'THE LAKE REPORT',59,navy);
    rect(0,370,740,36,red);line(370,395,'NEWS STORIES     ·     GRADE 7     ·     PANYU',21,paper);
    rect(746,0,278,406,navy);
    line(885,52,'LAKE LINKS',39,gold,250);
    line(885,89,'Plan a route',24,paper);
    for(let j=0;j<7;j++)for(let k=0;k<7;k++){
      const x=774+32*k,y=115+32*j;
      rect(x,y,30,30,(k+j)%3?'#58a181':'#6caadc');
      if(k===Math.round(3+2*Math.sin(j)))dot(x+15,y+15,9,gold);
    }
    line(885,378,'STRATEGY   ·   G8',23,paper);
  }
  // The black display at 01:12 has lettering above the frame, small
  // book covers at an angle and four clusters of coloured notes.
  rect(0,411,1020,312,pearl);
  line(510,461,food?'STORIES BEHIND THE FOOD':'EXPLORE      LEARN      GROW',45,navy,943);
  rect(0,485,1020,236,food?red:'#193632');
  for(let i=0;i<45;i++)for(const y of [491,713])dot(10+22.7*i,y,2.7,paper);
  if(food){
    for(let i=0;i<10;i++){
      const x=12+i*100;
      rect(x,506,91,190,paper);rect(x+6,514,79,20,paint[i%8]);
      for(let j=0;j<11;j++)rect(x+7,547+j*6,49+(j*17+i*5)%29,2,navy);
      ingredient(x+45,651,32,i%6);
    }
  }else{
    for(let i=0;i<5;i++){
      g.save();g.translate(60+73*i,567-i%3*13);g.rotate((i-2)*.215);
      rect(-24,-33,51,66,paint[i]);rect(-19,-23,41,6,paper);dot(0,8,14,gold);
      rect(-22,61,55,46,paper);report(-19,66,49,paint[7-i]);g.restore();
    }
    line(510,555,'BOOK',38,paper);line(510,599,'CLUB',38,gold);
    dot(510,656,45,pearl);dot(510,656,40,teal);
    for(let i=0;i<6;i++)rect(485+9*i,638+i%3*4,7,31-i%3*4,paper);
    for(let i=0;i<4;i++)for(let j=0;j<15;j++){
      const x=628+i%2*187+j%3*57,y=510+Math.floor(i/2)*100+Math.floor(j/3)*17;
      rect(x,y,53,15,[red,'#8ed5e3',gold,'#a4be69','#e3afcd'][(j*3+i+j%3)%5]);
    }
  }
  for(let j=0;j<6;j++){
    const x=j*168,c=paint[j];
    rect(x,728,164,232,paper);rect(x+5,734,154,32,c);
    const names=food?['LEMON','HERBS','OLIVES','BEANS','HONEY','FIGS']:['SPORT','ARTS','LOCAL','TRAVEL','SCIENCE','FOOD'];
    line(x+82,758,names[j],21,paper);
    if(food)ingredient(x+81,811,39,j);
    else{
      report(x+11,771,142,['#e08d57','#67afca','#9d98c9','#6aab97','#81b2de','#c57b81'][j]);
      rect(x+9,860,145,27,'#e9e5d9');
      line(x+81,879,['TRACK DAY','OPEN STUDIO','SPRING FAIR','LAKE WALK','SOLAR CARS','TASTE TEST'][j],16,navy,136);
    }
    for(let k=0;k<2;k++)for(let i=0;i<(food?13:9);i++)rect(x+10+75*k,(food?865:890)+i*6,34+(j*19+i*6)%33,2.5,ink);
    rect(x+6,949,152,2,c);
  }
  for(let j=0;j<16;j++)for(let i=0;i<4;i++)
    rect(16*j,960+16*i,16,16,[paper,'#a5aacb',navy][j%2+i%2]);
}

export function makeStoryRoom(W,id){
  const food=id==='greek';
  const {block:b,shadow}=roomShell(W,width,depth,3.29,{doorway:{z:doorZ,width:1.3,height:2.4}});
  lessonDoor(W,depth);
  W.art('projects',1024,1024,g=>drawProjects(g,food),true);
  const print=(...a)=>W.panel('projects',...a);
  b(0,.822,.064,6.76,1.723,.121,'#936f47');
  b(0,.89,.138,6.638,1.58,.041,pearl);
  b(0,.89,.19,2.96,1.607,.104,ink);
  print(0,.94,.245,2.82,1.508,0,paper,screen);
  b(0,.808,.171,6.79,.063,.184,steel);
  for(const k of [-1,1]){
    b(3.64*k,2.322,.108,.192,.37,.187,steel);
    b(3.64*k,2.357,.214,.16,.306,.04,ink);
    for(let i=0;i<3;i++)print(k*(1.83+.55*i),1.29,.174,.46,.691,0,paper,page(3*(k>0)+i));
    blueCurtain(W,4.38,4.92+k*3.64,1.52,'#387fae');
  }
  for(let j=0;j<10;j++){
    const z=2.21+.582*j,y=2.296+.014*(j-4.5)**2;
    print(4.264,y,z,.318,.428,-pi/2,paper,page(j%6));
    b(4.268,y+.387,z,.033,.081,.032,steel);
    b(4.268,y+.43,z,.012,3.286-y-.43,.012,trim);
  }
  b(0,1.146,9.671,5.92,1.747,.151,wood);
  print(0,1.205,9.586,5.79,1.628,pi,paper,reading);
  for(const k of [-1,1]){
    shadow(3.814*k,9.4,1.571,.513);rearBookcase(W,3.814*k,9.4,1.56,1.79,3,2);
  }
  b(-4.707,.867,5.769,.153,1.741,5.71,wood);
  b(-4.609,.92,5.769,.053,1.621,5.576,food?red:blue);
  for(let i=0;i<18;i++){
    const z=5.769+(i%9-4)*.593;
    print(-4.576,1.005+.743*Math.floor(i/9),z,.468,.683,pi/2,paper,page(i%6));
    b(-4.572,1.66+.743*Math.floor(i/9),z,.021,.017,.034,gold);
  }
  // Two islands either side of the main aisle, with a cross-aisle
  // between. People can look at the work from either end of each table.
  for(let i=0;i<4;i++){
    const x=i%2?2.056:-2.056,z=i<2?3.24:6.217;
    shadow(x,z,2.57,1.16,.26);
    for(const s of [-1,1]){
      const X=x+s*1.13;
      b(X,.02,z,.074,.699,.067,steel);
      b(X,.021,z,.079,.062,1.08,steel);
      b(X,.681,z,.094,.056,1.05,steel);
      for(const k of [-1,1])b(X,0,z+.49*k,.1,.043,.092,ink);
      b(x,.608,z+.41*s,2.291,.087,.038,steel);
    }
    b(x,.725,z,2.59,.059,1.178,food?trim:'#af703b');
    b(x,.784,z,2.601,.024,1.19,food?pearl:'#d89e62');
    if(food)fairTable(W,x,z,i);
    else games(W,x,z,i);
  }
  if(food){
    for(let i=0;i<6;i++){
      const x=(i%3+1)*(i<3?-1:1)*1.068;
      studySet(W,shadow,x,7.945);
      W.plane('projects',x,.754,7.945,.242,.321,paper,page(i));
    }
  }else{
    // The low, dark reading sofa beneath the display, with cushions.
    for(const k of [-1,1]){
      shadow(1.62*k,9.214,2.2,.79);
      b(1.62*k,.044,9.238,2.205,.311,.738,ink);
      b(1.62*k,.283,9.487,2.198,.762,.207,'#263749',0,.09);
      for(let i=-1;i<=1;i++){
        const X=1.62*k+.689*i;
        b(X,.34,9.132,.676,.148,.56,'#485461');
        b(X,.49,9.309,.463,.414,.14,paint[i+1+(k>0?3:0)],0,.21,-.129*i);
      }
    }
  }
}

// The blue and yellow table in the school gallery has chunky counters,
// a brown top and a translucent parts tub. The routes here are invented.
function games(W,x,z,i){
  const {box,cyl,panel,plane}=W;
  const b=(...a)=>box('plain',...a),s=Math.sign(x);
  const u=x-s*.426;
  b(u,.808,z,1.052,.041,1.046,navy);
  for(let j=0;j<7;j++)for(let k=0;k<7;k++){
    const X=u+(k-3)*.143,Z=z+(j-3)*.143;
    const tile=i%2?((k+j)%2?gold:blue):((k+j)%3?'#58a181':'#6caadc');
    b(X,.849,Z,.14,.009,.14,tile);
    if(k===Math.round(3+2*Math.sin(j+i))||j===i&&k%2===0){
      const c=(k+j)%2?red:paper;
      cyl('plain',X,.858,Z,.051,.019,ink,8);
      cyl('plain',X,.877,Z,.051,.013,c,8);
      cyl('plain',X,.89,Z,.039,.049,c,8,.021);
      cyl('plain',X,.939,Z,.028,.027,c,8);
    }
  }
  const X=x+s*.65;
  // A different folded front page at each writing station. The rear
  // faces carry the route legend for the games on the other side.
  b(X,.808,z-.21,.756,.94,.043,paint[i]);
  panel('projects',X,.828,z-.186,.655,.887,0,paper,page(i));
  panel('projects',X,.829,z-.234,.605,.893,pi,paper,poster);
  for(const k of [-1,1])b(X+.295*k,.808,z-.267,.037,.435,.051,trim,0,.174);
  for(let j=0;j<3;j++){
    const a=X+.211*(j-1);
    b(a,.808,z+.326,.172,.024,.241,trim);
    plane('projects',a,.833,z+.326,.172,.241,paper,page((i+j+1)%6));
    b(a+.095,.81,z+.323,.011,.01,.18,red,.05);
  }
  const a=x+s*1.097;
  b(a,.808,z+.214,.243,.046,.468,trim);
  for(const k of [-1,1]){
    b(a+k*.116,.852,z+.214,.013,.127,.468,steel);
    b(a,.852,z+.214+.228*k,.229,.127,.013,trim);
  }
  for(let j=0;j<9;j++)cyl('plain',a+(j%2-.5)*.094,.856+.013*j,z+.079+.08*(j%4),.045,.025,paint[j%8],8);
}

function fairTable(W,x,z,i){
  const {box,cyl,panel,plane,beam,V}=W;
  const b=(...a)=>box('plain',...a),s=Math.sign(x),y=.814;
  const cloth=uv(0,960,256,64),half=uv(0,960,128,64);
  for(const k of [-1,1]){
    // Same check size throughout, including the folded corners.
    plane('projects',x,y,z+k*.3,2.612,.6,pearl,cloth);
    panel('projects',x,y-.56,z+k*.6,2.609,.56,k===1?0:pi,pearl,cloth);
    panel('projects',x+1.305*k,y-.56,z,1.2,.56,k*pi/2,pearl,half);
    for(const j of [-1,1])b(x+1.29*k,y-.56,z+.589*j,.042,.562,.031,navy,.32*k*j);
  }
  const X=x+s*.476;
  b(X,y,z-.312,.864,1.191,.042,'#fce699');
  for(const k of [-1,1])panel('projects',X,y+.018,z-.312+.024*k,.803,1.152,k===1?0:pi,pearl,i?page(i+1):poster);
  for(const k of [-1,1])b(X+k*.355,y,z-.405,.032,.544,.051,wood,0,.274);
  const u=x-s*.25,Z=z+.121;
  // Reflective pot with wire handles, an inset dark rim and a low
  // fill line. Highlights on the steel pick up the tablecloth checks.
  if(i===0||i===2){
    cyl('metal',u,y,Z,.195,.234,'#adb3bc',24,.219);
    cyl('metal',u,y+.233,Z,.226,.014,trim,24);
    cyl('metal',u,y+.248,Z,.209,.003,'#605c59',24);
    cyl('plain',u,y+.252,Z,.184,.003,i?'#cf9648':'#ecd4a1',22);
    for(let j=0;j<12;j++){
      const a=2*pi*j/12;
      b(u+.211*Math.sin(a),y+.054,Z+.211*Math.cos(a),.03,.153,.006,j%2?'#64718d':'#d7dfeb',a,0);
    }
    for(const k of [-1,1]){
      for(const j of [-1,1])b(u+.259*k,y+.196,Z+j*.077,.099,.023,.022,steel);
      b(u+.308*k,y+.196,Z,.026,.025,.176,trim);
    }
  }else{
    b(u,y,Z,.542,.038,.372,steel);
    for(let j=0;j<12;j++){
      const X=u+(j%4-1.5)*.124,v=Z+(Math.floor(j/4)-1)*.119;
      cyl('plain',X,y+.038,v,.042,.061,paint[(j+i)%8],8,.053);
      cyl('plain',X,y+.099,v,.054,.032,'#dea657',9,.038);
      cyl('plain',X,y+.131,v,.02,.011,paper,8);
    }
  }
  for(const k of [-1,1]){
    const a=u+k*.477,v=Z+.167*k;
    b(a,y,v,.282,.145,.262,'#9ca8b5');
    b(a,y+.146,v,.263,.006,.241,k===1?teal:trim);
    for(let j=0;j<21;j++){
      const X=a+.048*(j%5-2),t=v+.042*(Math.floor(j/5)-2);
      b(X,y+.149+(j%3)*.009,t,.049,.031,.05,k===1?['#3c6435',teal,'#8a9d5e'][j%3]:pearl,j);
    }
    beam('metal',V(a,y+.164,v),V(a+.152*k,y+.307,v-.042),.016,.009,steel);
  }
  // Tablet in a folding stand and a fan of small tasting dishes.
  const a=x-s*1.056;
  b(a,y,z+.28,.349,.263,.024,ink);
  panel('projects',a,y+.022,z+.296,.308,.213,0,pearl,screen);
  b(a,y,z+.18,.234,.205,.016,ink,0,.79);
  for(let j=0;j<9;j++){
    const v=z+.078+.142*Math.floor(j/3),X=x+s*(.592+.162*(j%3));
    cyl('plain',X,y,v,.043,.039,trim,10,.065);
    cyl('plain',X,y+.039,v,.065,.006,pearl,10);
    cyl('plain',X,y+.045,v,.041,.005,(i+j)%2?gold:'#a1ad7e',8);
  }
}
