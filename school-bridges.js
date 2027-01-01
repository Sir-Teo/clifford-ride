// Grade 3, 204. The March 2026 programme names the class and room.
// Elementary programme photographs inform the fittings. The four
// bridge stations and diagrams are original studies for the lesson.
import {roomShell,pi,ink,steel,trim,pearl,paint} from './school-fittings.js';
import {width,depth as defaultDepth,doorZ} from './international-plan.js';
import {lessonDoor} from './school-lessons.js';

const white='#fffcf3',teal='#207765',navy='#204462',gold='#e6a443';
const red='#c34643',wood='#c09160',honey='#dbac6e',tape='#f4ddb0';
const titles=['Truss','Beam','Arch','Suspension'],colours=[red,'#138078','#b76832',navy];
const uv=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/1024]);
const card=i=>uv(i*176+2,668,172,198);

// Screen, magnetic cards, number line, month chart, project sheets
// and river mats share one classroom atlas.
function artwork(g){
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const text=(x,y,t,n,c=navy,w=900)=>{
    g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.textAlign='center';g.fillText(t,x,y,w);
  };
  const line=(p,c,w)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();
    for(const [x,y] of p)g.lineTo(x,y);
    g.stroke();
  };
  const profile=(id,x,y,scale)=>{
    g.save();g.translate(x,y);g.scale(scale,scale);
    const c=colours[id];
    rect(-89,27,178,10,'#6eb4c9');
    for(const s of [-1,1])rect(s*74-11,-1,22,33,'#a5aeab');
    if(id===0){
      for(let i=-2;i<2;i++)line([[37*i,-2],[37*i+18,-39],[37*i+37,-2]],c,5);
      rect(-56,-41,112,5,c);
    }else if(id===1){
      for(const s of [-1,1])rect(s*24-5,0,10,34,c);
    }else if(id===2){
      g.lineWidth=9;g.strokeStyle=c;g.beginPath();g.ellipse(0,30,64,28,0,pi,2*pi);g.stroke();
    }else{
      for(const s of [-1,1])rect(57*s-4,-58,8,61,c);
      const rope=[];
      for(let j=-6;j<=6;j++){
        const x=j*9.5,y=-18-j*j;
        rope.push([x,y]);rect(x-1,y,2,-y,c);
      }
      line([[-86,0],...rope,[86,0]],c,4);
    }
    rect(-90,-5,180,9,c);g.restore();
  };
  rect(0,0,1024,1024,white);
  rect(0,0,640,324,'#e4f4f7');
  rect(0,0,640,60,navy);text(320,43,'Bridges and Structures',37,white);
  for(let j=0;j<4;j++){
    const x=164+j%2*316,y=133+Math.floor(j/2)*126;
    profile(j,x,y,.94);
    text(x,y+54,titles[j],23,colours[j]);
  }
  for(let i=0;i<2;i++){
    const x=643+i*191;
    rect(x,0,188,320,'#ecf0e4');
    text(x+94,36,i?'Our plan':'March',26);
    if(i){
      for(const [j,t] of ['Sketch','Build','Test','Improve'].entries()){
        const y=60+j*62;
        rect(x+14,y,160,48,paint[j+1]);text(x+94,y+31,t,22,white);
      }
    }else{
      for(let j=1;j<=31;j++){
        const u=x+18+(j-1)%7*25,v=62+Math.floor((j-1)/7)*25;
        rect(u-10,v-16,22,22,j===21?red:'#b5d9d4');
        text(u,v,String(j),15,j===21?white:navy);
      }
      for(let j=0;j<4;j++){
        rect(x+8,194+j*29,36,19,paint[7-j]);
        rect(x+53,201+j*29,108-j*9,4,'#849398');
      }
    }
  }
  // The elementary photograph shows a row of numbers and a leafy
  // garland dipping between month cards on a lilac background.
  rect(0,324,1024,299,'#b8afe0');
  for(const y of [324,623])for(let j=0;j<=64;j++)dot(j*16,y,10,white);
  for(const x of [0,1024])for(let j=0;j<19;j++)dot(x,324+j*16,10,white);
  for(const [i,c] of [...'WATCH US GROW'].entries()){
    if(c===' ')continue;
    const x=255+i*43;
    rect(x-20,346,40,48,teal);dot(x,367,16,white);text(x,376,c,23,teal);
    line([[x-19,392],[x,402],[x+19,392]],teal,6);
  }
  const garland=t=>[22+t*980,486-66*Math.cos(10*pi*t)+5*Math.sin(73*t)];
  const vine=Array.from({length:181},(_,i)=>garland(i/180));
  line(vine,'#227452',4);
  for(let i=1;i<120;i++){
    const [x,y]=garland(i/120);
    g.save();g.translate(x,y);g.rotate(i*.84+Math.sin(i)*.63);
    g.beginPath();g.ellipse(0,8,6,14+Math.cos(i)*3,0,0,2*pi);
    g.fillStyle=['#387747','#338651','#155742','#52915c'][i%4];g.fill();
    line([[0,0],[0,18]],'#7caa6d',1);g.restore();
  }
  for(const [i,n] of ['August','September','October','November','December','January','February','March','April','May','June'].entries()){
    const x=59+i*90,y=i%2?455:558;
    rect(x-41,y-13,82,26,paint[i%8]);rect(x-38,y-10,76,20,white);text(x,y+5,n,14,ink,73);
  }
  for(let i=0;i<51;i++){
    const x=i*20+12;
    rect(x,629,20,2,ink);dot(x,630,2.4,ink);text(x,651,String(i+50),14,ink,19);
  }
  for(let i=0;i<4;i++){
    const x=i*176;
    rect(x,666,176,202,'#fdf8eb');rect(x+9,676,158,34,colours[i]);
    text(x+88,701,titles[i],19,white);profile(i,x+88,765,.74);
    text(x+88,827,['Count the triangles.','Count the supports.','Find the keystone.','Trace one cable.'][i],15,ink,151);
    rect(x+14,848,148,2,'#8fa9a3');
  }
  // Station plan and ruled sheet.
  rect(710,670,214,132,'#e3edf3');
  for(let j=0;j<15;j++)rect(719+j*14,706,1,84,'#afccda');
  for(let j=0;j<7;j++)rect(719,706+j*14,196,1,'#afccda');
  text(817,695,'Sketch your bridge',18,navy);
  rect(710,807,310,54,teal);text(865,843,'What holds it up?',29,white);
  // Two small flag cards on the side of the supply cabinet.
  rect(929,668,93,62,red);
  for(let i=0;i<5;i++){
    const x=944+[0,15,21,21,15][i],y=684+[0,-13,-5,4,11][i];
    g.beginPath();g.fillStyle='#ffd956';
    for(let j=0;j<10;j++){
      const r=(i?3.4:9.4)*(j%2?.383:1),a=j*pi/5+(i?Math.atan2(944-x,y-684):0);
      g.lineTo(x+r*Math.sin(a),y-r*Math.cos(a));
    }
    g.fill();
  }
  rect(929,740,93,47,red);rect(952,740,47,47,white);
  g.fillStyle=red;g.beginPath();
  const leaf=[[0,-20],[4,-12],[8,-14],[6,-2],[12,-8],[13,-5],[20,-6],[18,-1],
    [20,0],[11,7],[12,11],[1,10],[1,18]];
  for(const s of [1,-1])for(const [x,y] of s>0?leaf:leaf.slice().reverse())
    g.lineTo(975+x*s,764+y);
  g.fill();
  // Foam river mat with a printed contour, bank erosion, ripples and
  // the small contact shadows too fine for the room light volume.
  rect(0,874,840,150,'#69bcd8');
  for(let i=0;i<100;i++)rect(5+(i*61)%804,878+(i*173)%139,9+i%17,2,'#92d2e5');
  for(const k of [-1,1]){
    for(let j=0;j<150;j++){
      const u=420+k*(277+12*Math.sin(.06*j)+6*Math.cos(.171*j));
      rect(u,j+874,k*208,1,'#eac487');rect(u+19*k,j+874,k*178,1,'#90be67');
    }
    const x=420+k*291;
    rect(x-54,903,108,95,'#302c3860');
    rect(x-46,907,92,85,'#131b3290');
  }
  for(let i=0;i<28;i++){
    const x=i%2?21+i*3:819-i*3;
    dot(x,897+103*Math.sin(1.34*i)**2,5+i%6,i%3?'#70a550':'#458859');
  }
  rect(55,906,730,93,'#28252e20');
  rect(872,876,144,144,'#fffcf3');
  for(const [r,c] of [[70,'#a74937'],[61,white]])dot(944,948,r,c);
  g.save();g.translate(944,948);
  for(let i=0;i<60;i++){rect(-1,-57,i%5?2:4,i%5?4:9,ink);g.rotate(pi/30)}
  // First minute of the 9:25 demonstration.
  g.save();g.rotate(25*pi/360);rect(-41,-4,44,6,ink);g.restore();
  g.rotate(-pi/6);rect(-3,-4,6,54,ink);g.restore();
}

function backWall(W,b,shadow,D){
  // The classroom photo shows a number line above the month cards.
  const wall=(x,y,z,w,h,a,c)=>W.panel('bridges',x,y,z,w,h,a,'#ffffff',c);
  b(0,1.057,D-.051,6.38,1.949,.094,wood);
  wall(0,1.115,D-.102,6.282,1.84,pi,uv(0,324,1024,299));
  wall(0,3.011,D-.013,6.61,.206,pi,uv(0,625,1024,36));
  b(-4.719,.878,5.62,.104,1.785,5.664,wood);
  b(-4.656,.927,5.62,.031,1.686,5.566,'#28585a');
  for(let row=0;row<2;row++)for(let j=0;j<8;j++){
    const z=3.308+.659*j,y=1.051+row*.764;
    const i=j%4;
    b(-4.628,y,z,.009,.632,.532,paint[(j+row*3)%8]);
    if(row){
      wall(-4.618,y+.035,z,.468,.557,pi/2,card(i));
    }else{
      wall(-4.618,y+.26,z,.485,.31,pi/2,uv(711,671,211,129));
      wall(-4.618,y+.046,z,.408,.192,pi/2,uv(3+i*176,712,171,98));
    }
    b(-4.611,y+.584,z,.012,.023,.027,red);
  }
  wall(-4.744,2.685,5.62,2.212,.388,pi/2,uv(712,809,306,49));
  // Low open cupboards and orange-clipped tubs at the back.
  for(const s of [-1,1]){
    const x=s*2.676,z=D-.297;
    shadow(x,z,2.359,.571);
    b(x,.027,z,2.155,.648,.461,'#d3d2cb');
    b(x,.675,z,2.221,.041,.513,trim);
    for(let i=-2;i<=2;i++){
      const X=x+i*.422;
      b(X,.096,z-.232,.388,.533,.019,'#807e79');
      for(let j=0;j<2;j++){
        const y=.119+j*.251;
        b(X,y,z-.231,.346,.187,.105,j%2?'#95adbd':'#9fbbc6');
        b(X,y+.166,z-.243,.359,.026,.108,pearl);
        b(X,y+.136,z-.302,.12,.044,.014,'#ee7834');
        b(X,y+.031,z-.288,.172,.065,.014,'#f1efea');
      }
    }
  }
}

// A stainless sink with separate counter sections around the basin,
// pull slots, soap pumps and stacked baskets, as in the Fringe photo.
function sink(W,b,shadow){
  const x=-4.518,z=8.773;
  const at=(u,h,v,w,t,d,c)=>b(x+u,h,z+v,w,t,d,c);
  shadow(x,z-.934,.61,2.588);
  at(0,.015,-.934,.473,.608,2.55,'#b19577');
  for(let i=0;i<6;i++){
    const v=-1.996+i*.425;
    at(.231,.088,v,.047,.656,.417,pearl);
    at(.257,.65,v,.014,.055,.124,ink);
    at(.265,.642,v,.012,.039,.117,steel);
  }
  at(0,.746,-1.219,.536,.047,1.992,trim);
  at(0,.746,.294,.536,.047,.132,trim);
  for(const s of [-1,1])at(.223*s,.746,.003,.091,.047,.451,trim);
  at(0,.62,.003,.37,.015,.459,'#76828a');
  for(const s of [-1,1]){
    at(.181*s,.622,.003,.016,.184,.473,steel);
    at(0,.622,.231*s,.374,.184,.015,steel);
  }
  W.cyl('metal',x,.636,z,.037,.006,ink);
  W.cyl('metal',x-.225,.792,z,.034,.048,steel);
  for(let j=0;j<10;j++){
    const point=t=>W.V(x-.225+.154*t,.831+.124*t+.132*Math.sin(t*pi),z);
    W.beam('metal',point(j/10),point((j+1)/10),.021,.021,steel);
  }
  for(let j=0;j<3;j++){
    const X=x-.129+.127*j,Z=z-.343-.051*j;
    W.cyl('plain',X,.794,Z,.046,.149,j===1?'#a2d5e1':white,10,.038);
    W.cyl('plain',X,.943,Z,.018,.047,steel,8);
    b(X+.025,.99,Z,.073,.018,.027,[navy,red,teal][j]);
  }
  for(let i=0;i<3;i++){
    const h=.793+i*.036,c=[teal,red,'#3f8198'][i];
    at(.003,h,-.88,.287,.011,.442,c);
    for(const s of [-1,1]){
      at(.141*s,h+.01,-.88,.013,.066,.442,c);
      at(0,h+.01,-.88+.214*s,.284,.066,.014,c);
    }
  }
  for(let j=0;j<4;j++)at(.02,.877+j*.013,-.88,.222,.011,.318,white);
  at(.011,.793,-1.484,.341,.225,.432,'#eeb52c');
  for(const s of [-1,1])at(.012,.792,-1.484+.137*s,.348,.237,.024,ink);
  at(.014,1.016,-1.484,.053,.048,.189,ink);
  at(.013,1.043,-1.484,.338,.017,.096,'#eeb52c');
  at(.185,.873,-1.484,.008,.049,.19,ink);
}

function front(W,b,shadow,D){
  // White board with inset monitor, magnetic cards, calendar and rails.
  b(0,.731,.071,6.501,1.763,.135,'#7e684e');
  b(0,.792,.149,6.396,1.643,.038,white);
  b(0,.852,.194,3.279,1.548,.089,'#232a33');
  W.panel('bridges',0,.911,.241,3.142,1.434,0,'#ffffff',uv(1,1,637,320));
  for(const s of [-1,1]){
    W.panel('bridges',s*2.412,.958,.172,.857,1.342,0,pearl,uv(s<0?645:837,1,183,316));
    b(3.091*s,2.527,.117,.228,.356,.193,ink);
    b(3.091*s,2.561,.213,.193,.281,.016,'#1a2631');
    for(let i=0;i<5;i++){
      b(s*2.991,1.948-i*.223,.183,.148,.137,.019,paint[(i+3)%8]);
      b(s*(2.017+.21*i),.822,.227,.131,.021,.026,paint[i]);
    }
  }
  b(0,.772,.185,6.513,.045,.166,steel);
  W.panel('bridges',0,2.564,.031,.411,.411,0,pearl,uv(873,878,142,142));

  // Blue curtains, warm storage and a small red lantern seen above
  // the open bookshelf in the elementary classroom photograph.
  b(4.437,2.957,D/2,.06,.036,D-.116,steel);
  for(const z of [.69,D*.503,D-.7])for(let j=-4;j<=4;j++){
    const x=4.424+.046*Math.cos(j*2.72);
    b(x,.145+.023*(j%3),z+j*.12,.075,2.811,.173,
      ['#306791','#3577a4','#245580'][(j+6)%3],j%2?.478:-.478);
  }
  const sx=3.804;
  b(sx,.016,.088,.985,2.056,.146,'#797e7d');
  for(const s of [-1,1])b(sx+s*.48,.012,.275,.041,2.064,.486,steel);
  for(let i=0;i<=5;i++)b(sx,.048+i*.399,.286,.971,.036,.528,'#bdc2c0');
  for(let j=0;j<5;j++)for(let i=-4;i<=4;i++){
    if((i+j*4)%11===1)continue;
    const x=sx+i*.095,y=.084+j*.399,h=.229+.081*Math.cos(3*i+j);
    b(x,y,.335,.088,h,.252,paint[(i+j+8)%8]);
    b(x,y+.047,.462,.054,.068,.006,pearl);
  }
  for(const [y,r,R,h,c] of [[2.079,.124,.124,.034,gold],[2.113,.118,.19,.074,red],
    [2.187,.19,.19,.139,red],[2.326,.19,.119,.067,red],[2.393,.121,.115,.028,gold]])
    W.cyl('plain',sx,y,.295,r,h,c,16,R);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    const q=(r,h)=>W.V(sx+r*Math.cos(a),h,.295+r*Math.sin(a));
    W.beam('plain',q(.116,2.11),q(.192,2.188),.005,.005,gold);
    W.beam('plain',q(.192,2.188),q(.192,2.325),.005,.005,gold);
    W.beam('plain',q(.192,2.325),q(.116,2.394),.005,.005,gold);
  }
  W.panel('bridges',sx-.504,1.839,.16,.197,.131,-pi/2,white,uv(930,669,91,60));
  W.panel('bridges',sx-.504,1.839,.388,.203,.103,-pi/2,white,uv(930,741,91,45));
  // A low teaching desk facing the pupils.
  shadow(3.17,1.176,1.758,.78);
  b(3.17,.019,1.176,1.563,.677,.647,'#dfab61');
  b(3.17,.695,1.176,1.72,.05,.755,'#bd844f');
  b(3.17,.118,1.501,1.432,.485,.038,'#865d3a');
  b(3.17,.296,1.542,1.42,.036,.123,'#cf9052');
  for(let i=0;i<12;i++){
    const x=2.56+i*.11;
    b(x,.334,1.551,.093,.156+.056*Math.sin(4*i),.156,paint[i%8]);
  }
  b(3.013,.75,1.11,.288,.034,.208,ink);b(3.013,.781,1.12,.057,.182,.052,steel);
  b(3.013,.896,1.149,.571,.35,.055,'#262c33');
  for(const s of [-1,1]){
    const x=s<0?2.538:3.642,c=s<0?red:'#ee8d3a';
    b(x,.745,1.172,.396,.032,.339,c);
    for(const j of [-1,1]){
      b(x+.184*j,.77,1.172,.024,.105,.336,c);
      b(x,.77,1.172+.158*j,.381,.105,.022,c);
    }
    b(x,.784,1.35,.233,.077,.011,white);
    b(x,.778,1.172,.336,s>0?.149:.044,.241,pearl,.049);
    for(let i=-3;i<=3;i++)b(x+.043*i,.809,1.344,.025,.049,.004,s<0?'#a12d2b':'#ce6924');
    b(x,.793,1.353,.174,.055,.004,pearl);
  }
}

const top=.686;
function desks(b,shadow,x,z){
  // Two rows of three individual desks meet around each river mat.
  for(let j=-1;j<=1;j++)for(const s of [-1,1]){
    const u=x+.747*j,v=z+s*.286,a=v+s*.549;
    shadow(u,v,.759,.573,.24);shadow(u,a,.471,.415,.29);
    b(u,top-.147,v,.644,.107,.428,'#b5b9ae');
    b(u,top-.135,v+.216*s,.567,.083,.011,'#656b6b');
    b(u,top-.049,v,.738,.017,.568,'#8c9693');
    b(u,top-.033,v,.739,.033,.564,'#ededdf');
    b(u,.361,a,.406,.042,.372,'#a8b3b9');
    b(u,.512,a+s*.189,.391,.158,.036,'#9eacb6');
    b(u,.66,a+s*.19,.338,.027,.034,'#8697a0');
    for(const t of [-1,1]){
      const X=u+.301*t;
      b(X,.038,v,.041,top-.088,.069,steel);
      b(X,.021,v,.058,.051,.469,steel);
      for(const d of [-1,1])b(X,.003,v+d*.214,.065,.065,.052,ink);
      const U=u+.161*t;
      b(U,.012,a,.035,.036,.379,steel);
      b(U,.035,a-s*.142,.024,.332,.039,steel);
      b(U,.035,a+s*.164,.025,.571,.029,steel);
    }
  }
}

// The models share a deck, end seats and paper plan. Each has a
// different load path, repeated in the four drawings on the screen.
function model(W,b,x,z,id){
  const y=top+.006;
  const block=(u,h,v,w,t,d,c,a=0,r=0)=>b(x+u,y+h,z+v,w,t,d,c,a,0,r);
  const beam=(u,h,v,U,H,V,w,c)=>W.beam('plain',W.V(x+u,y+h,z+v),W.V(x+U,y+H,z+V),w,w,c);
  const token=(u,h,v,r,t,c,n=10)=>W.cyl('plain',x+u,y+h,z+v,r,t,c,n);
  const deck=[.21,.175,.341,.224][id],colour=colours[id];
  W.plane('bridges',x,y-.003,z,1.799,.557,'#ffffff',uv(1,875,837,148));
  for(const s of [-1,1]){
    block(.633*s,0,0,.203,.028,.322,wood);
    block(.633*s,.028,0,.146,deck-.061,.236,honey);
    block(.633*s,deck-.033,0,.198,.033,.282,wood);
  }
  block(0,deck,0,1.529,.029,.228,id===3?'#777e88':'#e7c184');
  for(const s of [-1,1])block(0,deck,.113*s,1.551,.044,.018,colour);
  // Truss of flat laths and pinned joints with spare sticks.
  if(id===0){
    for(const s of [-1,1]){
      const v=s*.121;
      block(0,deck+.287,v,.953,.028,.021,red);
      for(let j=0;j<8;j++){
        const a=-.632+j*.158,t=deck+(j%2?.302:.019);
        beam(a,t,v,a+.158,deck+(j%2?.019:.302),v,.023,honey);
        block(a,t-.017,v+s*.016,.031,.032,.013,red);
        if(j%2&&s===1)beam(a,t,-v,a,t,v,.017,wood);
      }
      block(.632,deck+.002,v+s*.016,.031,.032,.013,red);
    }
    for(let j=-5;j<=5;j++)block(j*.116,deck+.03,0,.101,.007,.201,j%2?tape:honey);
    for(let j=-1;j<=1;j++)block(.102*j,deck+.037,0,.09,.087,.091,paint[j+3]);
    for(let j=0;j<6;j++)block(.499,.002,.334+j*.022,.36,.012,.017,honey,.027*j);
  }
  // A simple beam on three spans. The second small structure follows
  // the pale sticks, white joints and little pennant in the school photo.
  if(id===1){
    for(const s of [-1,1]){
      block(s*.222,0,0,.095,deck,.194,teal);
      block(s*.222,.009,0,.152,.025,.225,'#3c9983');
      block(s*.222,deck-.022,0,.141,.022,.231,'#3c9983');
    }
    for(let i=-1;i<=1;i++){
      const u=.442*i;
      for(let j=0;j<2-Math.min(1,Math.abs(i));j++)block(u,deck+.029+j*.081,0,.082,.081,.083,paint[j+3-i]);
    }
    for(let j=0;j<2;j++){
      const u=.526-j*1.139,d=j?.644:1;
      const nodes=[[u-.132*d,.02,.433],[u+.132*d,.02,.433],[u,.02,.23],[u,.227*d,.356]];
      for(const [i,q] of nodes.entries()){
        block(q[0],q[1]-.018,q[2],.038,.037,.037,white,.25);
        for(const t of nodes.slice(0,i))beam(...q,...t,.009,honey);
      }
      beam(u,.21*d,.356,u,.387*d,.356,.009,wood);
      block(u-.071,.305*d,.356,.143,.079*d,.005,j?red:gold);
    }
  }
  // A masonry arch with a centre block. Rotate each voussoir about
  // its own centre and seat the outer blocks against the two piers.
  if(id===2){
    for(let i=-8;i<=8;i++){
      const a=i*pi/17,r=.523*Math.sin(a),rise=deck-.049,h=rise*Math.cos(a);
      const w=Math.hypot(.523*Math.cos(a),rise*Math.sin(a))*pi/17;
      const rot=-Math.atan2(rise*Math.sin(a),.523*Math.cos(a));
      block(r,h-.049,0,w-.003,.098,.208,i?i%2?'#d28456':'#e69966':'#f2c651',0,rot);
    }
    for(const s of [-1,1]){
      block(.455*s,.167,0,.12,deck-.167,.193,honey);
      block(.353*s,.248,0,.082,deck-.248,.193,honey);
      block(.213*s,.29,0,.134,deck-.29,.193,honey);
    }
    for(let j=-7;j<=7;j++)block(j*.093,deck+.029,0,.087,.006,.195,j%2?wood:tape);
    for(let j=-1;j<=1;j++)block(-.397+j*.104,.002,.352,.091,.063,.118,j?honey:gold,.17*j);
  }
  // Twin towers. The main cables curve between the towers, with thin
  // vertical hangers carrying the roadway and a yellow model bus.
  if(id===3){
    const peak=.648;
    for(const s of [-1,1]){
      const v=.128*s;
      for(const t of [-1,1]){
        const u=.465*t;
        block(u,.003,v,.043,peak+.029,.043,navy);
        block(u,.008,v,.077,.044,.073,'#9a96a2');
        block(u,peak+.032,v,.046,.017,.043,red);
        beam(u,peak,v,.77*t,deck+.031,v,.012,red);
      }
      block(s*.465,.586,0,.033,.042,.245,navy);
      const wire=j=>.384+.264*(j/8)**2;
      for(let j=-8;j<8;j++){
        const u=j*.465/8;
        beam(u,wire(j),v,(j+1)*.465/8,wire(j+1),v,.012,red);
        if(j!==-8)beam(u,deck+.023,v,u,wire(j),v,.006,navy);
      }
    }
    for(let j=-7;j<=7;j++)block(.098*j,deck+.03,0,.046,.002,.011,white);
    block(.124,deck+.049,.047,.218,.076,.082,'#f4af22');
    block(.124,deck+.125,.047,.21,.009,.084,gold);
    for(const s of [-1,1]){
      const v=.047+.042*s;
      for(let j=-2;j<=2;j++)block(.124+j*.038,deck+.082,v,.032,.031,.004,ink);
      block(.124,deck+.058,v,.217,.005,.003,ink);
      block(.124+s*.109,deck+.086,.047,.004,.029,.061,ink);
      for(const j of [-1,1]){
        const u=.124+j*.07;
        for(let i=0;i<3;i++)block(u,deck+.03,v,.035,.035,.011,ink,0,i*pi/6);
        block(u,deck+.04,v+s*.006,.014,.014,.004,steel);
      }
    }
  }
  // Each group has a pair of sketch sheets, colour pencils, a stand
  // with the enlarged profile, loose counters and a clip-top tub.
  for(const s of [-1,1]){
    const sheet=uv(711,671,211,129);
    W.plane('bridges',x-.037,y,z+s*.425,.393,.239,white,s<0?[sheet[2],sheet[3],sheet[0],sheet[1]]:sheet);
    block(.203,.002,s*.409,.014,.014,.226,paint[(id+(s>0?3:0))%8],.188*s);
    block(-.499,.001,-.421+s*.078,.371,.007,.068,'#dfae59');
    for(let i=0;i<16;i++)W.plane('plain',x-.664+.022*i,y+.009,z-.438+s*.078,.003,i%5?.019:.036,ink);
  }
  const side=x>0?1:-1;
  block(.982*side,.002,0,.135,.028,.29,ink);
  block(.983*side,.03,0,.018,.119,.043,steel);
  block(.983*side,.102,0,.033,.362,.321,colour);
  W.panel('bridges',x+.964*side,y+.12,z,.286,.325,-side*pi/2,white,card(id));
  const c=-side*.844;
  block(c,.001,-.409,.322,.026,.227,'#a8c7d4');
  for(const s of [-1,1]){
    block(c+s*.151,.027,-.409,.017,.064,.229,'#b4cbd8');
    block(c,.027,-.409+s*.105,.315,.064,.016,'#adbfce');
    block(c,.076,-.409+s*.116,.092,.032,.023,'#ed6b32');
    for(let i=0;i<3;i++)token(c+.083*(i-1),.028,-.41+.042*s,.034,.061,paint[i+id],7);
  }
}

export function makeBridges(W,d={}){
  const D=d.depth??defaultDepth;
  const {block:b,shadow}=roomShell(W,width,D,3.29,{doorway:{z:doorZ,width:1.3,height:2.4}});
  lessonDoor(W,D);
  W.art('bridges',1024,1024,artwork);
  backWall(W,b,shadow,D);
  sink(W,b,shadow);
  front(W,b,shadow,D);
  for(let i=0;i<4;i++){
    const x=i%2?1.966:-1.966,z=i<2?3.394:6.767;
    desks(b,shadow,x,z);
    model(W,b,x,z,i);
  }
}
