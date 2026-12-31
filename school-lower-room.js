// Lower Elementary English classroom. The facilities and Grade 1 photos
// show a grey carpet with taped squares, art on two levels, low chairs
// and perimeter tables. The teaching wall draws on a seasons lesson.
import {roomShell,bookcase,pi,ink,trim,pearl,steel,paint} from './school-fittings.js';

export const lowerViews=[
  [.21,1.31,5.89,358,-4,58,{widen:.11}],
  [.09,.72,1.32,154,2,53],
  [1.3,.81,1.66,234,2,58],
  [-1.47,1.42,6.16,159,-21,57],
  [3.85,1.44,7.57,326,-9,60]
];

const half=4.8,depth=9.75,ceil=3.39,turquoise='#1c7077',shale='#536067';
const rnd=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const tile=(x,y,w,h,W=768,H=512)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([a,b])=>[a/W,1-b/H]);

function drawings(W){
  const rand=rnd(707);
  // The view from carpet level shows a small repeated picture on each
  // coloured sheet. Draw individual crayon trees and matching cards.
  W.art('seasons',768,512,g=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()};
    const line=(x,y,u,v,w,c)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
    };
    const text=(word,x,y,size,c)=>{
      g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillText(word,x,y);
    };
    const names=['Spring','Summer','Autumn','Winter'];
    const sky=['#e9f6eb','#d9f2fa','#fff1cd','#e0edf8'];
    const leaf=['#d88ca8','#4a9b67','#df8548','#ffffff'];
    function tree(x,y,s,k){
      g.save();g.translate(x,y);g.scale(s,s);
      line(0,0,-1,-54,7,'#88593c');
      for(let i=-4;i<=4;i++){
        const dx=i*6.8,dy=-63+Math.abs(i)*5;
        line(-1,-29,dx,dy,2.4,'#765038');
        line(dx,dy,dx+i,dy-12,1.7,'#785840');
      }
      for(let i=0;i<(k===3?28:91);i++){
        const a=rand()*pi*2,r=rand()**.47;
        const c=i%3?leaf[k]:['#93ba5c','#97be3e','#efbc32','#adc7e0'][k];
        dot(36*r*Math.cos(a),-59+26*r*Math.sin(a),k===3?1.96:2+rand()*6,c);
      }
      for(let i=0;i<22;i++)dot((rand()-.5)*74,rand()*6,rand()*2.45,leaf[k]);
      g.restore();
    }
    rect(0,0,768,512,'#f8f5ed');
    // Upper region maps to a 16:9 projected slide.
    text('Four seasons',260,43,32,'#234c65');
    for(let i=0;i<4;i++){
      const x=18+i*123;
      rect(x,61,109,145,sky[i]);
      if(i!==3)dot(x+(i===1?74:91),83,i===1?15:8,'#ffca51');
      else for(let k=0;k<25;k++)dot(x+8+rand()*92,73+rand()*112,2,'white');
      tree(x+54,174,1.02,i);
      text(names[i],x+54,197,19,'#2f5062');
    }
    text('What changes in the trees?',260,253,23,'#29485b');
    // Twelve small framed pieces, a pin at each top edge.
    for(let i=0;i<12;i++){
      const x=64*i,k=i%4,y=299;
      rect(x,y,64,84,paint[(i*5+1)%8]);rect(x+4,y+5,56,75,'#fffdf5');
      rect(x+7,y+10,50,46,sky[k]);
      tree(x+31+rand()*4,y+51,.42+rand()*.091,k);
      text(names[k],x+32,y+68,9,'#364658');
      dot(x+32,y+4,2.2,'#c84638');
      for(let j=0;j<6;j++)line(x+12+j*6,y+74,x+16+j*6,y+72,1,paint[j]);
    }
    // The board's lower edge has an alphabet, colours and shape cards.
    for(let i=0;i<26;i++){
      const x=59*(i%13),y=386+Math.floor(i/13)*61;
      const ch=String.fromCharCode(65+i),c=paint[(i+2)%8];
      rect(x,y,58,61,'#e7b652');rect(x+3,y+3,52,55,'#fff9ed');
      text(ch+' '+ch.toLowerCase(),x+29,y+26,20,c);
      if(i%3===0)dot(x+29,y+43,9,c);
      else if(i%3===1)rect(x+21,y+35,16,17,c);
      else{
        line(x+20,y+50,x+29,y+34,3,c);line(x+38,y+50,x+29,y+34,3,c);
        line(x+20,y+50,x+38,y+50,3,c);
      }
    }
    // A small classroom chart and original ruled activity page.
    for(let j=0;j<8;j++){
      const y=j*35;
      rect(530,y,126,35,j%2?'#f9df94':'#8dc6c4');
      text(['I can','see','a','tree','with','green','leaves','.'][j],593,y+25,22,'#253c49');
    }
    rect(661,0,107,146,'#fffef9');text('Seasons',714,21,15,'#265d75');
    tree(713,82,.61,2);
    for(let i=0;i<5;i++)rect(672,96+i*9,84,1,'#86a2c3');
    for(let i=0;i<4;i++){
      const y=150+33*i;rect(661,y,107,31,sky[i]);
      text(names[i],714,y+21,18,'#364658');
    }
  });
  W.art('cards',768,384,g=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()};
    const text=(s,x,y,size,c)=>{
      g.fillStyle=c;g.textAlign='center';g.font='bold '+size+'px sans-serif';g.fillText(s,x,y);
    };
    rect(0,0,768,384,'#fffdf3');
    const months=['March','April','May','June','July','August','September','October','November','December','January','February'];
    const seasons=['Spring','Summer','Autumn','Winter'];
    for(let i=0;i<4;i++){
      const x=i*192,c=paint[[4,2,6,3][i]];
      rect(x,0,192,42,c);
      rect(x,0,2,144,c);
      text(seasons[i],x+96,30,29,'white');
      for(let j=0;j<3;j++)text(months[i*3+j],x+96,71+j*32,25,'#375065');
      const u=i*126;
      text('In '+seasons[i].toLowerCase(),u+63,197,18,c);
      rect(u+11,207,105,67,'#d9edf2');
      dot(u+89,225,8,'#eebb59');
      if(i===0){
        for(let t=0;t<21;t++)dot(u+18+rand()*89,231+rand()*39,1.57,'#71b4c9');
        for(let j=0;j<3;j++)dot(u+28+j*13,221,9,'white');
      }else if(i===1){
        rect(u+11,251,105,23,'#5dabc2');
        for(let j=0;j<8;j++)rect(u+16+rand()*72,255+rand()*14,17,1,'white');
      }else if(i===2){
        for(let j=0;j<29;j++)dot(u+16+rand()*94,227+rand()*42,3,j%2?'#ce7043':'#eca044');
      }else{
        rect(u+11,259,105,15,'white');
        for(let t=0;t<30;t++)dot(u+18+rand()*89,212+rand()*47,1.7,'white');
        dot(u+49,249,15,'white');dot(u+49,228,9,'white');
        dot(u+46,227,1,ink);dot(u+51,227,1,ink);
      }
      for(let j=0;j<5;j++)rect(u+13,295+j*13,98,1,'#8199c0');
    }
    // Clock face inspired by the Grade 2 guided reading photographs.
    rect(512,154,256,230,'#eee9d7');
    dot(640,269,113,'#b14945');dot(640,269,101,'#fff9e3');
    for(let i=1;i<=12;i++){
      const a=i*pi/6;
      text(i,640+83*Math.sin(a),277-83*Math.cos(a),24,shale);
    }
    g.lineWidth=6;g.strokeStyle=ink;g.beginPath();
    g.moveTo(602,249);g.lineTo(640,269);g.lineTo(698,234);g.stroke();
    dot(640,269,6,'#b14945');
  });
}

function rug(W,shadow){
  const size=4.86,z=3.32,color='#878785';
  shadow(0,z,size+.052,size+.058,.41);
  W.box('plain',0,.001,z,size,.015,size,'#676968');
  W.art('rug',512,512,(g,w,h)=>{
    const r=rnd(916);
    g.fillStyle=color;g.fillRect(0,0,w,h);
    for(let j=0;j<60500;j++){
      g.fillStyle=j%3?'#f3ecde19':'#10172428';
      g.fillRect(r()*w,r()*h,.85+r()*1.25,.83+r());
    }
    for(let i=1;i<6;i++){
      const a=i*512/6-.92;
      g.fillStyle='#eeeee4ad';g.fillRect(1,a,510,2.23);g.fillRect(a,1,2.23,510);
    }
    g.strokeStyle='#60605b';g.lineWidth=2.5;g.strokeRect(0,0,w,h);
    const grad=g.createLinearGradient(0,0,w,h*.5);
    for(const [a,c] of [[0,'#28273336'],[.32,'#4d4c5114'],[.8,'#fff7de0e'],[1,'#fff9e336']])
      grad.addColorStop(a,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  });
  W.plane('rug',0,.0165,z,size,size);
}

function teachingWall(W,b,shadow,open){
  const {panel,box,cyl}=W;
  const sign=(x,y,z,w,h,...args)=>panel('seasons',x,y,z,w,h,0,'#fff',tile(...args));
  b(0,.93,.058,5.83,1.76,.114,steel);
  b(0,.97,.116,5.75,1.68,.029,'#e3e8e3');
  b(0,.85,.172,5.93,.068,.166,'#bbbebd');
  b(0,.855,.212,5.86,.024,.008,'#e2e6e6');
  b(0,2.849,.212,3.26,.102,.121,pearl);
  b(0,1.062,.201,3.101,1.79,.077,ink);
  sign(0,1.102,.245,3.04,1.702,2,2,515,283);
  b(0,1.032,.266,3.16,.045,.034,ink);
  for(const s of [-1,1]){
    b(1.46*s,2.931,.17,.052,.126,.257,steel);
    b(3.12*s,2.518,.102,.246,.333,.198,'#70594b');
    b(3.12*s,2.539,.207,.212,.292,.033,'#303132');
    for(let j=0;j<10;j++)b(3.12*s,2.553+j*.028,.226,.199,.007,.011,'#555557');
    b(s*1.47,.216,.065,2.87,.599,.108,'#d6a548');
    if(s<0)sign(-1.47,.234,.127,2.82,.561,2,387,763,119);
    else panel('cards',1.47,.234,.127,2.82,.561,0,pearl,tile(1,1,766,143,768,384));
  }
  for(let i=0;i<7;i++){
    const c=paint[(i+3)%8];
    b(-2.67+.153*i,.934,.193,.133,.022,.022,c);
    b(1.72+i*.157,2.514,.151,.071,.071,.02,c);
  }
  sign(-2.31,1.16,.148,.697,1.375,531,2,124,276);
  sign(2.21,1.294,.148,.87,.995,662,151,104,128);
  for(const s of [-1,1]){
    const p=1.502*s;
    box('metal',p,2.937,.53,.028,.454,.028,steel);
    b(p,2.875,.53,1.311,.076,.135,trim);
    box('glow',p,2.867,.544,1.264,.018,.074,'#fffff7');
  }
  // Freestanding wipe board and pen shelf by the reading corner.
  const x=-3.29,z=open?.78:.94;
  shadow(x,z,.816,.46,.36);
  b(x,.648,z,.788,.899,.037,ink);
  b(x,.69,z+.026,.723,.818,.016,'#edece7');
  sign(x,.835,z+.037,.404,.547,663,1,103,143);
  for(const s of [-1,1]){
    for(const d of [-1,1])W.beam('metal',W.V(x+s*.37,.024,z+.275*d),W.V(x+s*.37,1.538,z),.018,.023,ink);
    b(x+.321*s,1.415,z+.054,.035,.056,.018,paint[s+2]);
  }
  b(x,.587,z,.819,.047,.301,'#d27841');
  for(let i=0;i<3;i++)b(x-.237+i*.165,.635,z+.088,.145,.016,.019,paint[i]);
  // Projector on a short metal rod with a vented enclosure.
  cyl('metal',0,2.984,3.61,.022,.399,shale,8);
  b(0,2.923,3.61,.347,.06,.273,ink);
  b(0,2.8,3.61,.42,.128,.32,pearl);
  b(-.113,2.825,3.441,.083,.064,.027,shale);
  box('glow',-.113,2.838,3.423,.051,.041,.012,'#dcf3ff');
  for(let i=0;i<10;i++)b(.209,2.815,3.493+i*.023,.011,.055,.008,shale);
}

function corner(W,x,z,angle=0){
  const s=Math.sin(angle),c=Math.cos(angle);
  const xy=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  const b=(u,y,v,w,h,d,col,rot=0,m='plain')=>{
    const [X,Z]=xy(u,v);W.box(m,X,y,Z,w,h,d,col,angle+rot);
  };
  const point=(u,y,v)=>{const [X,Z]=xy(u,v);return W.V(X,y,Z)};
  const rod=(u,y,v,U,Y,V,w,col,open=false)=>W.beam('metal',point(u,y,v),point(U,Y,V),w,w,col,open);
  const post=(u,y,v,r,h,col,n=8,m='plain')=>{const [X,Z]=xy(u,v);W.cyl(m,X,y,Z,r,h,col,n)};
  const paper=(u,y,v,w,h,t,rot=0,m='seasons')=>{
    const [X,Z]=xy(u,v),a=angle+rot;
    const p=(u,v)=>[X+Math.cos(a)*u+Math.sin(a)*v,y,Z-Math.sin(a)*u+Math.cos(a)*v];
    W.buf(m).quad(p(-w/2,h/2),p(w/2,h/2),p(w/2,-h/2),p(-w/2,-h/2),[0,1,0],t,W.lin(pearl));
  };
  return {xy,b,rod,post,paper};
}

function chair(W,shadow,x,z,a,kid=false){
  const {b,rod,xy}=corner(W,x,z,a);
  const c=kid?'#7da5db':'#e4dfd3',tube=kid?'#638cc6':'#9c9f9e';
  shadow(x,z,.334,.331,.247);
  b(0,.339,0,.369,.047,.352,c);
  b(0,.314,.002,.322,.027,.276,tube);
  for(const s of [-1,1]){
    const u=s*.144;
    if(kid){
      // The low blue backs by the door turn in at both shoulders.
      rod(u,.339,.149,u,.696,.18,.037,c);
      rod(s*.149,.682,.18,s*.091,.739,.185,.037,c);
      if(s>0)b(0,.716,.185,.208,.037,.037,c);
      b(s*.059,.462,.171,.032,.259,.034,c);
    }else{
      rod(u,.283,.078,u,.654,.179,.019,tube);
      b(u,.482,.127,.022,.171,.023,tube);
    }
    for(const d of [-1,1]){
      rod(u,.335,.093*d,u+.018*s,.032,.139*d,kid?.04:.022,tube,!kid);
      b(u+.018*s,.008,.14*d,.041,.033,.052,kid?tube:shale);
      shadow(...xy(u+.018*s,.14*d),.115,.096,.63);
    }
    if(!kid)b(u+.018*s,.021,0,.023,.022,.264,tube);
  }
  if(kid)b(0,.431,.17,.312,.043,.034,c);
  else{
    b(0,.531,.184,.343,.174,.032,c);
    b(0,.56,.202,.319,.135,.01,'#eae6dc');
    for(const s of [-1,1]){
      const [X,Z]=xy(s*.131,.214);
      W.panel('plain',X,.607,Z,.011,.01,a,steel);
    }
  }
}

function table(W,shadow,x,z,a,n){
  const {b,rod,post,paper,xy}=corner(W,x,z,a);
  const top=.642;
  shadow(x,z,a?.78:1.89,a?1.89:.78,.302);
  b(0,top-.044,0,2.04,.043,.947,'#c3b99f');
  b(0,top-.014,0,2.048,.015,.95,'#f6ecd5');
  for(const s of [-1,1]){
    b(0,.546,s*.399,1.929,.049,.049,shale);
    b(.924*s,.549,0,.055,.047,.821,shale);
    for(const d of [-1,1]){
      b(.925*s,.012,d*.4,.046,.551,.046,shale);
      b(.925*s,0,d*.4,.053,.036,.053,ink);
      shadow(...xy(.925*s,d*.4),.143,.109,.68);
    }
    for(let j=-1;j<=1;j++){
      const i=2+2*j+(s===1?1:0),u=.63*j;
      const [X,Z]=xy(u+.019*Math.cos(n+i),s*(.58+.06*Math.sin(n*27+i)));
      chair(W,shadow,X,Z,a+(s<0?pi:0)+.07*Math.cos(i+n));
      const twist=.083*Math.sin(n*7+i);
      if((n+i)%4!==1){
        const c=paint[(i+n+4)%8],w=.212,v=.292*s;
        b(u,top+.001,v,w+.028,.012,.299,c,twist);
        b(u,top+.013,v,w+.013,.009,.294,pearl,twist);
        const k=(n+3*i)%4;
        paper(u,top+.023,v,w,.287,tile(126*k+2,173,122,190,768,384),twist+(s<0?pi:0),'cards');
        const px=u+.165*s;
        b(px,top+.001,v,.009,.009,.14,'#d09a3c',twist);
        b(px+.077*Math.sin(twist),top+.001,v+.077*Math.cos(twist),.009,.009,.015,'#d57669',twist);
        b(px-.019,top+.001,v+.116*s,.047,.016,.026,'#e8dcd1',twist);
      }else{
        b(u,top+.001,s*.24,.296,.023,.202,paint[i],twist);
        b(u,top+.024,s*.24,.161,.002,.069,pearl,twist);
      }
    }
  }
  // One shallow cut-out tray with lesson cards and a pot of pencils.
  const col=['#4e9c92','#e27469','#e8b435','#70bad0'][n];
  b(0,top,0,.44,.018,.184,col);
  for(const s of [-1,1]){
    b(0,top,s*.091,.453,.072,.012,col);
    b(.22*s,top,0,.019,.074,.192,col);
    b(0,top+.072,s*.091,.472,.013,.02,col);
  }
  for(let i=0;i<4;i++){
    b(-.145+.095*i,top+.019,0,.085,.056,.124,pearl);
    paper(-.145+.095*i,top+.076,0,.082,.121,tile(64*((i+n)%12)+1,300,62,82));
  }
  const p=n%2?.617:-.574;
  post(p,top,0,.049,.087,col,10);
  post(p,top+.086,0,.052,.009,pearl,10);
  for(let j=0;j<8;j++){
    const t=j*pi/4,k=.061+.034*Math.sin(n+j);
    rod(p+.028*Math.sin(t),top+.09,.028*Math.cos(t),p+.045*Math.sin(t),top+.134+k,.045*Math.cos(t),.011,paint[j]);
  }
}

function workDisplays(W,b,shadow,open){
  const x=-half;
  function pages(X,Z,yaw,n){
    const {xy,b}=corner(W,X,Z,yaw);
    const w=.387;
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const v=(i-(n-1)/2)*w,y=1.221+j*.52+.019*Math.cos(3*i+j);
      const [u,z]=xy(v,.043),k=(i+j*7)%12;
      b(v,y-.012,.022,.328,.433,.023,'#cecac2');
      W.panel('seasons',u,y,z,.326,.429,yaw,pearl,tile(64*k+1,300,62,82));
      b(v,y+.416,.053,.024,.018,.018,paint[(k+j)%8]);
    }
  }
  pages(0,depth-.005,pi,16);
  pages(x+.005,6.63,pi/2,5);
  // A second teal corridor door, upper observation panes and kick plates.
  for(const z of open?[8.68]:[1.46,8.68]){
    b(x+.095,0,z,.18,2.395,1.154,'#926147');
    b(x+.198,.018,z,.029,2.313,1.046,turquoise);
    b(x+.218,1.224,z,.02,.99,.399,shale);
    W.box('glow',x+.236,1.272,z,.019,.899,.307,'#d4e6e5');
    b(x+.224,.012,z,.024,.134,1.043,'#817c73');
    b(x+.234,.825,z-.413,.04,.256,.087,steel);
    b(x+.282,.924,z-.342,.074,.031,.171,steel);
    for(const y of [.255,1.11,2.093])b(x+.209,y,z+.511,.023,.116,.041,steel);
  }
  b(x+.063,1.093,3.333,.077,1.272,2.351,steel);
  for(let i=0;i<3;i++){
    const z=2.568+.76*i;
    b(x+.113,1.123,z,.026,1.206,.763,['#f09c39','#cedd8b','#d57a52'][i]);
    for(let j=0;j<2;j++)W.panel('seasons',x+.141,1.508,z+.305*j,.291,.39,pi/2,pearl,tile(64*(i*2+j)+1,300,62,82));
  }
  for(let i=0;i<5;i++)chair(W,shadow,x+.379,(open?2.37:2.289)+i*.419,pi/2,true);
  // Grey cabinet with an open-grid upper face.
  const z=4.952;
  shadow(x+.257,z,.84,1.21,.56);
  b(x+.257,.011,z,.493,2.076,.895,'#adaea6');
  b(x+.511,1.162,z,.022,.859,.787,'#4c5957');
  for(let j=-4;j<=4;j++)b(x+.531,1.165,z+j*.083,.021,.852,.014,steel);
  for(let j=0;j<7;j++)b(x+.531,1.20+j*.132,z,.023,.013,.79,steel);
  for(let s of [-1,1]){
    b(x+.522,.124,z+s*.212,.029,.946,.408,'#c6c7c1');
    b(x+.549,.732,z+s*.053,.032,.126,.019,shale);
  }
  shadow(x+.192,6.73,.81,2.41,.61);
  b(x+.192,0,6.73,.381,.794,2.059,trim);
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    b(x+.391,.046+j*.381,6.73+i*.397,.018,.342,.36,'#8f887b');
    b(x+.429,.065+j*.381,6.73+i*.397,.061,.231,.335,paint[(i+3+3*j)%8]);
    b(x+.463,.218+j*.381,6.73+i*.397,.014,.054,.147,pearl);
  }
}

function windows(W,b,shadow,open){
  // Soft bands seen through the curtains, on shallow accordion folds.
  W.art('cloth',128,256,(g,w,h)=>{
    const t=g.createLinearGradient(0,0,0,h);
    for(const [u,c] of [[0,'#e3e2df'],[.13,'#fce2ae'],[.3,'#ffe2e4'],[.35,'#eff1f2'],
      [.52,'#dae9ef'],[.76,'#f3ede6'],[1,'#e7e5e4']])t.addColorStop(u,c);
    g.fillStyle=t;g.fillRect(0,0,w,h);
    for(let i=0;i<w;i++){
      const d=.029+.071*(1+Math.cos(i*.23));
      g.fillStyle='rgba(69,67,81,'+d+')';g.fillRect(i,0,1,h);
    }
  },true);
  const cloth=W.buf('cloth'),x=half-.341;
  const tint=['#fffaf7','#f2f7ff','#fbfff5','#fffaf6'];
  for(let j=open?1:0;j<4;j++){
    const z=.43+(j+.5)*(depth-.86)/4;
    const w=2.163,n=48;
    const p=(i,top)=>{
      const f=i/n,fall=top?0:.026*Math.sin(3*i+j);
      return [x+.056*Math.cos(i*pi*.5)+.016*Math.sin(i*.88),top?3.037:.728+fall,z+(f-.5)*w];
    };
    for(let i=0;i<n;i++){
      const a=.955+.04*Math.sin(i*pi*.5),c=.955+.04*Math.sin((i+1)*pi*.5);
      cloth.quad(p(i,false),p(i+1,false),p(i+1,true),p(i,true),[-1,0,0],
        [[i/n,0],[(i+1)/n,0],[(i+1)/n,1],[i/n,1]],W.lin(tint[j]),undefined,[.9*a,.9*c,c,a]);
    }
    b(x,3.017,z,.14,.08,2.244,trim);
    b(x-.011,.661,z,.25,.078,2.21,'#e5d7c0');
  }
  // Freestanding yellow air conditioner at the far end of the curtain.
  const A=corner(W,4.036,9.282,pi-.39);
  shadow(4.036,9.272,.589,.428,.55);
  A.b(0,.004,0,.53,1.885,.384,'#e0ce99');
  A.b(0,.058,.206,.497,1.252,.038,'#edddac');
  A.b(0,1.368,.203,.493,.101,.041,'#b4a783');
  A.b(0,1.409,.226,.182,.039,.017,shale);
  A.b(0,1.48,.191,.475,.358,.02,'#614f3e');
  for(let i=0;i<8;i++)A.b(0,1.495+.045*i,.214,.471,.017,.042,'#dfcc94');
  for(let i=0;i<9;i++)A.b(0,.164+.038*i,.228,.357,.013,.018,'#bca978');
  A.b(-.145,.828,.23,.128,.226,.014,pearl);
  for(let j=0;j<4;j++)A.b(-.145,.841+j*.049,.241,.096,.029,.007,paint[1+j]);
}

function desks(W,b,shadow,open){
  // Two workstations, one beside the screen and one at the back wall.
  for(const [i,[x,z]] of [open?[3.565,.546]:[3.567,1.013],[-2.361,8.99]].entries()){
    const a=i?pi:0;
    const {b,rod,post,xy,paper}=corner(W,x,z,a);
    shadow(x,z,1.613,.764,.392);
    b(0,.714,0,1.759,.043,.782,'#e5d9bd');
    b(0,.676,0,1.681,.039,.713,shale);
    for(const s of [-1,1])for(const d of [-1,1])b(.817*s,.018,.32*d,.046,.681,.049,shale);
    b(-.608,.055,0,.425,.641,.635,trim);
    for(let j=0;j<3;j++){
      b(-.608,.067+j*.201,.335,.386,.191,.031,pearl);
      b(-.608,.186+j*.201,.358,.127,.025,.031,steel);
    }
    // Display, keyboard, document camera on an articulated arm and leads.
    b(-.313,.76,-.096,.216,.026,.152,shale);
    b(-.313,.77,-.096,.035,.208,.042,ink);
    b(-.313,.872,-.096,.513,.311,.045,ink);
    b(-.313,.892,-.071,.473,.271,.013,'#567985');
    const [X,Z]=xy(-.313,-.064);
    W.panel('seasons',X,.897,Z,.461,.257,a,pearl,tile(2,2,515,283));
    b(-.322,.762,.212,.381,.02,.138,shale);
    for(let j=0;j<5;j++)b(-.322,.782,.164+j*.024,.36,.006,.018,ink);
    b(-.046,.762,.221,.049,.032,.083,ink,-.198);
    b(.262,.757,.051,.361,.026,.351,'#586069');
    paper(.271,.785,.051,.205,.283,tile(662,1,104,143));
    rod(.382,.781,-.073,.398,1.162,-.089,.021,ink);
    rod(.398,1.162,-.089,.266,1.214,.066,.021,ink);
    b(.266,1.181,.066,.058,.047,.088,ink);
    rod(-.48,.86,-.119,-.47,.748,-.417,.01,shale);
    rod(-.47,.748,-.417,-.465,.203,-.386,.01,shale);
    for(let j=0;j<9;j++)b(.638,.759+j*.013,.12,.257,.012,.312,j%3?pearl:paint[(j+2)%8],.03*Math.sin(j));
    post(.667,.76,-.211,.077,.161,paint[2]);
    for(let j=0;j<6;j++)rod(.651,.874,-.203,.604+.024*j,1+.031*Math.cos(j),-.217,.012,paint[j]);
    if(open&&!i)continue;
    const [cx,cz]=xy(.12,.742);
    shadow(cx,cz,.52,.528,.272);
    post(.12,.055,.742,.043,.373,shale);
    b(.12,.412,.742,.468,.086,.442,ink);
    b(.12,.463,.961,.398,.492,.061,ink);
    for(let j=0;j<5;j++){
      const u=.12+.288*Math.sin(j*.4*pi),v=.742+.288*Math.cos(j*.4*pi);
      rod(.12,.088,.742,u,.055,v,.031,ink);
      post(u,.017,v,.044,.041,shale,6);
      shadow(...xy(u,v),.149,.132,.62);
    }
  }
  // A low book display and a row of labelled activity trays.
  bookcase(W,-3.989,.255,1.39,.969,3,3);
  shadow(-3.989,.265,1.44,.415,.48);
  shadow(1.311,9.41,4.56,.947,.62);
  b(1.311,0,9.474,3.861,.903,.458,trim);
  for(let i=0;i<7;i++)for(let j=0;j<3;j++){
    const x=-.317+.538*i,y=.053+j*.287;
    b(x,y,9.24,.498,.259,.029,'#726e61');
    b(x,y,9.201,.451,.166,.086,paint[(j*2+i)%8]);
    b(x,y+.152,9.136,.465,.039,.069,paint[(j*2+i)%8]);
    b(x,y+.084,9.149,.182,.047,.019,pearl);
  }
  b(1.311,.905,9.406,3.901,.041,.578,'#e1d4b6');
  for(let j=0;j<12;j++){
    const x=2.314+.066*j,c=paint[(j+2)%8];
    b(x,.946,9.357,.059,.247,.209,c);
    b(x,1.029,9.247,.036,.108,.016,pearl);
    b(x,.963,9.244,.032,.029,.021,ink);
  }
}


function finish(W,b){
  // A red clock above the two rows of art, suspended light fittings
  // below the seams of the tiled ceiling and a wire to the projector.
  b(0,2.431,depth-.042,.421,.421,.079,trim);
  W.panel('cards',0,2.438,depth-.089,.407,.407,pi,pearl,tile(527,156,226,226,768,384));
  for(let i=-7;i<=7;i++)b(i*.603,ceil-.009,depth/2,.011,.011,depth,'#d1cfc9');
  for(let j=1;j<9;j++)b(0,ceil-.008,j*depth/9,half*2,.011,.011,'#d2d1cb');
  b(0,ceil-.038,1.811,.031,.031,3.622,trim);
  for(const x of [-half*.568,0,half*.568]){
    for(let j=0;j<4;j++){
      const z=(j+.5)*depth/4;
      for(const s of [-1,1]){
        b(x,ceil-.367,z+.605*s,.162,.062,.026,steel);
        b(x+s*.038,ceil-.384,z+.61*s,.025,.023,.035,pearl);
      }
    }
  }
}

// Reuse the room shell's floor canvas for the soft contact patches,
// so the feet have shadows without adding a mesh or a shadow pass.
function footShadow(W){
  const g=W.mats.floor.map.image.getContext('2d');
  return (x,z,w,d,k=.44)=>{
    g.save();g.translate(x,z);g.scale(w,d);
    const grad=g.createRadialGradient(0,0,0,0,0,.88);
    grad.addColorStop(0,'#251e19');grad.addColorStop(.43,'#39322cbb');grad.addColorStop(1,'#36312c00');
    g.globalAlpha=k;g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
  };
}

// Estimated entrance for the connected campus. The portico supplies the
// exterior reveal. The threshold sits just below its paving so the room
// walk mask reaches the landing without a second visible floor surface.
const entrance={z:1.46,width:1.30,height:2.40};
function openEntrance(W,b){
  const {z,width,height}=entrance,x=-half;
  W.plane('plain',x-.275,-.008,z,.55,1.5,'#b9b6a9');
  for(const side of [-1,1]){
    const t=z+side*(width/2+.037);
    b(x+.029,.001,t,.061,height,.074,'#926147');
    b(x+.063,.006,t,.012,height-.006,.047,'#b18261');
    b(x+.036,.002,t,.074,.138,.074,steel);
  }
  b(x+.031,height,z,.065,.093,width+.148,'#926147');
  b(x+.066,height+.019,z,.012,.051,width+.125,'#b18261');
  // Leaf folded back against the exterior glazing. Its hardware and
  // kick plate follow the second teal door visible inside the classroom.
  const face=x-.58,hinge=z+width/2,centre=hinge+.547;
  b(face,.022,centre,.048,2.321,1.046,turquoise);
  for(const y of [.257,1.119,2.104]){
    W.cyl('metal',face+.013,y,hinge+.021,.018,.132,steel,8);
    b(face+.029,y+.033,hinge+.062,.011,.066,.083,steel);
  }
  b(face-.025,1.224,centre,.026,.99,.399,shale);
  b(face-.041,1.25,centre,.011,.939,.348,'#294449');
  b(face-.048,1.277,centre,.008,.883,.302,'#b1cece');
  b(face-.032,.023,centre,.018,.134,1.041,'#888683');
  const latch=centre+.438;
  W.box('metal',face-.032,.838,latch,.021,.239,.071,steel);
  W.box('metal',face-.074,.968,latch,.082,.033,.034,steel);
  W.box('metal',face-.116,.968,latch-.062,.029,.031,.151,steel);
  b(face-.045,.883,latch,.011,.031,.014,ink);
}

function lowerRoom(W,open){
  const {block:b,shadow}=roomShell(W,half*2,depth,ceil,open?{doorway:entrance,through:true}:undefined);
  if(open){
    openEntrance(W,b);
    // Leave the aisle aligned with the porch. Both jambs and the sill
    // contribute to the same floor mask as the desks.
    const {z,width,height}=entrance;
    W.plane('plain',half+.28,-.008,z,.56,1.54,'#aaa99c');
    for(const s of [-1,1]){
      b(half,.002,z+s*(width+.08)/2,.24,height,.08,turquoise);
      b(half-.08,.003,z+s*(width+.08)/2,.1,.16,.09,steel);
    }
    b(half,height,z,.24,.1,width+.16,turquoise);
  }
  drawings(W);
  rug(W,shadow);
  const contact=footShadow(W);
  teachingWall(W,b,contact,open);
  workDisplays(W,b,contact,open);
  windows(W,b,contact,open);
  for(const [i,[x,z,a]] of [[-3.319,5.819,pi/2],[3.37,4.748,pi/2],[-1.331,7.281,0],[1.331,7.281,0]].entries()){
    table(W,contact,x,z,a,i);
  }
  desks(W,b,contact,open);
  finish(W,b);
}
export function makeLowerRoom(W){lowerRoom(W,false)}
export function makeOpenLowerRoom(W){lowerRoom(W,true)}
