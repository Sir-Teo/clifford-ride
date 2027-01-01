// Calligraphy at 孟丽红国学馆, Clifford School. The three observed areas
// share one material set. Connections between them are estimates.
// Photo credits, observed features and estimates in docs/school-calligraphy.md.
export const calligraphyViews=[
  [.091,1.476,1.131,180,0,56],
  [-1.944,1.333,3.182,12,-39,48],
  [-3.161,1.413,3.177,111,0,58],
  [.096,1.525,7.498,0,-3,61],
  [2.059,1.795,4.199,91,3,62],
  [13.824,1.499,6.376,3,0,54],
  [-14,1.479,3.763,0,-5,62]
];
const pi=Math.PI,half=4.272,depth=8.575,ceiling=3.46;
const ebony='#43241e',dark='#29191a',mahogany='#753620',red='#8e4230',rim='#a7603b';
const ivory='#f7e6c2',gold='#b78c55',ink='#251e19',steel='#9e8a67';
const rows=[2.491,4.031,5.571,7.111],tables=[-1.488,1.488];
const rect=(g,c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
const script='"Kaiti SC","KaiTi","STKaiti","Noto Serif CJK SC",serif';
const words=['春风细雨竹林新','秋水清明远山青','白云轻舟过小桥','朝阳照水莲叶圆','心静手稳笔墨香','一笔一画写福字'];

export function calligraphyExit(x,z){
  // Pass the end of the tea table before turning into the west passage.
  if(x< -4.08){
    if(x< -11.22&&z<3.7){
      const aisle=x< -14?-15.38:-12.58;
      return Math.abs(x-aisle)>.15?[aisle,z]:[aisle,4.78];
    }
    return z<4.65||z>4.94?[x,4.78]:[-3.31,4.78];
  }
  if(x<11.19||x<11.74&&z<1.4){
    // All three writing aisles meet in front of the demonstration table.
    // First clear the chair backs and the corners of the window recess.
    if(x<3.02||z>1.77){
      if(z<1.54)return [x,1.64];
      if(z<1.77)return [3.16,1.64];
      if(z>8.04&&Math.abs(x)>3.54)return [x,7.8];
      const aisle=Math.abs(x)<1?0:x<0?-3.31:3.16;
      return Math.abs(x-aisle)>.12?[aisle,z]:[aisle,1.64];
    }
    if(x<11.19&&(z<.52||z>.78))return [x,.635];
    return [12.13,.635];
  }
  // Come around the chest of drawers and turn between the timber jambs.
  const side=Math.abs(x-14);
  if(z<2.56){
    if(side<.36)return;
    if(side<1.62&&z<.69)return [x<14?12.13:15.87,z];
    return z<1.68||z>1.89?[x,1.79]:[14,1.79];
  }
  if(side>1.41&&z<3.92)return [x,4.13];
  if(side>.46&&z>7.53)return [x,7.31];
  if(side>.46)return [14,Math.min(7,z+1)];
}
function pool(g,x,y,w,h,col){
  g.save();g.translate(x,y);g.scale(w,h);
  const l=g.createRadialGradient(0,0,0,0,0,1);
  l.addColorStop(0,col);l.addColorStop(1,'#0000');
  rect(g,l,-1,-1,2,2);g.restore();
}
function letters(g,txt,x,y,size,step,col=ink){
  g.fillStyle=col;g.font=size+'px '+script;g.textAlign='center';
  for(const [i,v] of [...txt].entries())g.fillText(v,x,y+i*step);
}
const uv=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];

function materials({art,compact}){
  let seed=1452;
  const rand=()=>(seed=seed*16807%2147483647)/2147483647;
  const sz=compact?512:896;
  // The wear patterns, freehand marks and sheets are original. No part
  // of the news photograph is loaded by the room.
  art('boards',sz,sz,(g,w,h)=>{
    g.scale(w/(2*half),h/depth);g.translate(half,0);
    for(let i=0;i<41;i++){
      const x=i*.212-half;
      rect(g,['#9b6034','#a6673d','#9f6235'][i%3],x,0,.223,depth);
      for(let j=0;j<16;j++)rect(g,'#592c2018',x+.21*rand(),rand()*depth,.009,.48+rand());
      rect(g,'#6d412d',x,0,.007,depth);
    }
    for(const x of tables)for(const z of rows){
      pool(g,x,z+.121,1.936,1.06,'#281418d1');
      for(const s of [-1,1])for(const t of [-1,1])pool(g,x+s*1.041,z+t*.328,.336,.367,'#1a1213c7');
    }
    for(const s of [-1,1]){
      pool(g,s*half,depth*.5,1.212,7.65,'#321b14cd');
      pool(g,s*1.98,depth,2.468,2.923,'#fff4bf86');
    }
    pool(g,0,1.012,3.018,.86,'#21110bf1');
  });
  art('felt',512,192,(g,w,h)=>{
    rect(g,'#ac9d89',0,0,w,h);
    for(let i=0;i<3500;i++)rect(g,i%3?'#ead1ae34':'#67534346',rand()*w,rand()*h,2,1);
    for(let j=0;j<39;j++)pool(g,w*.457+rand()*58,23+rand()*140,1+rand()*7,1+rand()*13,'#514334a2');
    rect(g,'#6a3435',0,0,w,3);rect(g,'#623935',0,h-4,w,4);
  });
  // Horizontal practice paper, folded red squares and a single character.
  art('sheets',512,384,(g,w,h)=>{
    rect(g,'#f1cf87',0,0,w,h);
    for(let i=0;i<8;i++){
      rect(g,'#bd835771',9+63*i,8,1,173);
      rect(g,'#a76e4240',39+63*i,8,1,173);
    }
    for(let i=0;i<3;i++)rect(g,'#bd835775',9,8+i*86,496,1);
    for(let i=0;i<4;i++)letters(g,['永','山','水','林'][i],471-63*i,73,55,66);
    rect(g,'#d43e24',0,192,w,192);
    for(let i=0;i<190;i++)rect(g,'#f9be6b91',rand()*w,194+rand()*190,2+rand()*4,3);
    for(let j=0;j<2;j++){
      g.save();g.translate(128+256*j,288);g.scale(1,.75);g.rotate(pi/4);
      letters(g,j?'春':'福',0,48,118,130);g.restore();
    }
  });
  // A six-strip atlas gives each scroll its own arrangement of brushwork.
  art('scrolls',compact?672:960,compact?448:640,(g,w,h)=>{
    g.scale(w/960,h/640);
    for(let i=0;i<6;i++){
      g.save();g.translate(i*160,0);
      rect(g,'#e8d9b6',0,0,160,640);
      rect(g,['#c68a3f','#f0dfbe','#e2d8ba','#a79759','#f1dfbe','#e6d4ad'][i],10,108,140,455);
      for(let j=0;j<3;j++){
        const t=words[(i+j)%6];
        letters(g,t,130-j*46,156,36,59);
      }
      rect(g,'#a63e29',15,535,16,18);
      rect(g,'#f3b990',18,540,7,5);
      pool(g,80,40,93,161,'#fff3b6cf');g.restore();
    }
  });
  art('light',256,384,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#bca78b');c.addColorStop(.32,'#d6b99a');c.addColorStop(1,'#ba9379');
    rect(g,c,0,0,w,h);pool(g,128,2,135,241,'#fffbdacc');
    for(let i=0;i<800;i++)rect(g,'#ffe2a420',rand()*w,rand()*h,1,2);
  },true);
  art('curtain',256,416,(g,w,h)=>{
    rect(g,'#b08a68',0,0,w,h);
    for(let i=0;i<4;i++){
      const x=i*64;
      const l=g.createLinearGradient(x,0,x+64,0);
      for(const [k,v] of [[0,'#86624c'],[.22,'#d2aa83'],[.51,'#dfb890'],[.88,'#916d51'],[1,'#86624c']])l.addColorStop(k,v);
      rect(g,l,x,0,64,h);
      letters(g,words[i],x+21,30,13,23,'#603c2aac');
      letters(g,words[i+1],x+21,217,13,23,'#603c2aac');
    }
    pool(g,92,15,165,361,'#ffeeac69');
  },true);
}

// The octagonal lanterns have a flared shoulder, yellow paper sides,
// three dark belt ribs and a tapered diffuser at the bottom.
function lantern({cyl,beam,V},x,z,h){
  const y=h-1.034,body='#ffe48a';
  cyl('plain',x,y+.64,z,.009,h-y-.64,dark,6,.009,0);
  cyl('plain',x,y+.652,z,.154,.037,ebony,8);
  cyl('glow',x,y+.57,z,.246,.089,body,8,.151,0);
  cyl('glow',x,y+.093,z,.246,.479,body,8,.246,0);
  cyl('glow',x,y,z,.159,.098,body,8,.246,0);
  for(const d of [.088,.12,.156,.504,.539,.574])cyl('plain',x,y+d,z,.252,.008,ebony,8);
  cyl('plain',x,y-.011,z,.163,.021,dark,8);
  // The downlight fills about a third of the dark octagonal base.
  cyl('glow',x,y-.015,z,.05,.008,'#fff4c2',8,.05,1);
  for(let i=0;i<8;i++){
    const a=i*pi/4,p=(r,d)=>V(x+r*Math.cos(a),y+d,z+r*Math.sin(a));
    beam('plain',p(.153,.671),p(.249,.58),.011,.011,dark,true);
    beam('plain',p(.249,.58),p(.249,.091),.01,.01,dark,true);
    beam('plain',p(.249,.091),p(.156,0),.011,.011,dark,true);
  }
}

function scroll({beam,V,panel,box},x,z,y,size,n,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle),w=size*.248;
  const p=(u,v,t=0)=>V(x+u*c+t*s,y+v,z-u*s+t*c);
  const a=n%6/6;
  panel('scrolls',x,y,z,w,size,angle,'#fff7df',uv(a+.001,0,a+1/6-.001,1));
  const rod=(v,l,r,col)=>beam('plain',p(-l,v),p(l,v),r,r,col);
  rod(.004,w*.553,.022,ink);rod(.004,w*.512,.028,ivory);
  rod(size-.006,w*.5,.016,gold);
  for(const d of [-1,1])beam('plain',p(0,size+.081),p(d*w*.36,size-.004),.004,.005,ebony);
  const [u,v,k]=p(0,size+.078).toArray();
  box('metal',u,v,k,.031,.022,.041,steel,angle);
}

function artCeiling({art,buf,lin}){
  art('lightPools',384,384,(g,w,h)=>{
    rect(g,'#c7ab8c',0,0,w,h);
    for(const u of [115,269])for(const v of [93,291])pool(g,u,v,131,139,'#fff1bece');
  },true);
  const y=ceiling-.004;
  buf('lightPools').quad([-half,y,0],[half,y,0],[half,y,depth],[-half,y,depth],[0,-1,0],uv(0,0,1,1),lin('#ffffff'));
}

function shell(W,b){
  const {box,plane,panel,cyl}=W;
  plane('boards',0,0,depth*.5,half*2,depth);
  b(0,ceiling,depth*.5,half*2,.1,depth,'#edd7b7');
  artCeiling(W);
  for(const d of [-1,1]){
    const n=6;
    const opening=d<0?3:0,z0=opening*depth/n,z1=(opening+1)*depth/n;
    const skirt=(y,w,h,c)=>{
      if(z0)b(half*d,y,z0/2,w,h,z0,c);
      b(half*d,y,(z1+depth)/2,w,h,depth-z1,c);
    };
    for(let j=0;j<n;j++){
      if(j!==opening)panel('light',half*d,0,depth*(j+.5)/n,depth/n+.001,ceiling,-d*pi/2);
      panel('light',2*half*((j+.5)/n-.5),0,d<0?0:depth,half*2/n+.001,ceiling,d>0?pi:0);
    }
    for(let i=0;i<7;i++){
      const col=i%2?'#968577':'#9a8a78';
      skirt(i*.092,.041,.087,col);
      b(0,i*.092,d<0?0:depth,2*half,.087,.041,col);
    }
    skirt(.637,.075,.047,ebony);
    b(0,.637,d<0?0:depth,2*half,.047,.075,ebony);
    skirt(0,.058,.071,dark);
    b(0,0,d<0?0:depth,2*half,.071,.058,dark);
    for(const z of [2.086,depth-2.086]){
      lantern(W,1.741*d,z,ceiling);
      for(const k of [-1,1]){
        b(1.741*d+1.481*k,ceiling-.081,z,.099,.083,3.431,ebony);
        b(1.741*d,ceiling-.081,z+1.711*k,3.002,.083,.099,ebony);
      }
    }
    // Both upper caps sit inside the ceiling or the metal bezel.
    for(let i=0;i<8;i++){
      const z=depth*(i+.5)/8;
      cyl('metal',d*3.764,ceiling-.029,z,.06,.03,gold,8,.06,1);
      cyl('glow',d*3.764,ceiling-.031,z,.044,.009,'#fffae2',8,.044,1);
    }
    const x=d*1.926;
    b(x,.481,depth-.074,3.307,2.671,.127,gold);
    box('gymWindow',x,.509,depth-.146,3.271,2.582,.021,'#fff8cf');
    for(const k of [0,1,2,3])b(x,.51+k*.851,depth-.167,3.258,.031,.022,'#7d756c');
    b(x,.519,depth-.169,.051,2.589,.034,'#6f6864');
    box('metal',x,3.151,depth-.226,3.387,.034,.071,gold);
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const u=x+s*(.389+.491*i);
      panel('curtain',u,.296,depth-.224,.499,2.854,pi);
      b(u,.284,depth-.21,.498,.026,.054,gold);
    }
  }
  scroll(W,0,depth-.188,1.029,1.94,4,pi);
  for(let i=0;i<4;i++)scroll(W,half-.07,3.124+i*.744,.863,2.293,i,-pi/2);
  // Dark side cabinets, open at the centre with stacks of paper.
  for(const z of [1.861,6.691]){
    b(half-.205,.002,z,.483,3.452,1.381,dark);
    b(half-.432,.866,z,.038,1.839,1.146,'#311d1b');
    for(const d of [-1,1]){
      b(half-.501,.018,z+.613*d,.143,3.431,.137,ebony);
      b(half-.466,.057,z+.295*d,.052,.736,.575,mahogany);
      b(half-.506,.397,z+.062*d,.026,.044,.049,gold);
    }
    for(let j=0;j<5;j++){
      const y=.791+j*.362;
      b(half-.489,y,z,.171,.053,1.21,mahogany);
      if(j===4)break;
      for(let k=0;k<3+(j%2)*2;k++)b(half-.556,y+.053+.044*k,z+.097*Math.sin(j+k),.329,.041,.795-.06*Math.cos(3*k),[ivory,'#d79f68','#ebd5aa','#e5cda9'][k%4],.036*Math.cos(k));
    }
  }
  const x=-half+.047,z=6.638;
  b(x,.015,z,.072,2.518,1.107,ebony);
  b(x+.027,.066,z,.047,2.397,.999,'#b39b82');
  for(let j=0;j<4;j++)b(x+.063,.122+.613*j,z,.059,.052,.987,ebony);
  b(x+.058,.118,z,.059,2.32,.048,ebony);
  box('metal',x+.111,.98,z-.375,.081,.039,.143,gold);
  for(let i=0;i<3;i++)scroll(W,x+.02,1.869+i*.965,.848,2.291,i+3,pi/2);
  for(let i=0;i<2;i++)scroll(W,i?2.578:-2.578,.072,.853,2.236,i+2);
}

function card({buf,lin},x,y,z,s,n,angle=0){
  const a=pi/4+angle,c=s*Math.cos(a),r=s*Math.sin(a);
  const p=(u,v)=>[x+c*u+r*v,y,z-r*u+c*v];
  const left=(n%2)*.5;
  buf('sheets').quad(p(-1,1),p(1,1),p(1,-1),p(-1,-1),[0,1,0],uv(left,.001,left+.5,.498),lin('#ffffff'));
}

function chair({V,beam,box},x,z,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const p=(u,v,w)=>V(x+u*c+w*s,v,z-u*s+w*c);
  const slat=(a,q,w,h,open=true)=>beam('plain',p(...a),p(...q),w,h,mahogany,open);
  box('plain',x,.413,z,.412,.048,.395,'#93492c',yaw);
  for(const d of [-1,1]){
    for(const k of [-1,1])slat([.19*d,.009,.17*k],[.169*d,.415,.154*k],.039,.039);
    slat([.169*d,.415,.154],[.172*d,.826,.231],.034,.031);
    slat([0,.857,.232],[.172*d,.826,.231],.043,.049);
    slat([.172*d,.826,.231],[.241*d,.865,.204],.033,.039,false);
    slat([.169*d,.174,.17],[.169*d,.174,-.17],.026,.021);
  }
  slat([0,.414,.153],[0,.864,.233],.123,.031);
  slat([-.17,.192,.163],[.17,.192,.163],.028,.024);
}

function rack({V,beam,compact},b,x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,v,w=0)=>V(x+c*u+w*s,.826+v,z+s*u-w*c);
  const slat=(a,q,w,h,open=true)=>beam('plain',a,q,w,h,mahogany,open);
  const frame=(u,v)=>p(u,.03+.279*v,.12*v);
  for(let i=0;i<=5;i++){
    const w=i%5?.011:.021,u=-.205+i*.082;
    slat(frame(u,0),frame(u,1),w,.018);
  }
  for(let i=0;i<=4;i++)slat(frame(-.211,i/4),frame(.211,i/4),.019,i%4?.013:.026,false);
  for(const k of [-1,1]){
    const u=.156*k;
    slat(p(u,.012),p(u,.012,.214),.022,.024,false);
    slat(frame(u,.626),p(u,.012,.201),.019,.026);
    if(!compact)slat(frame(u,.074),p(u,.036,-.056),.018,.022,false);
  }
  b(x,.837,z,.436,.032,.052,red,-angle);
}

function brushRack(W,b,x,z,front=false){
  const {cyl,V,beam,compact}=W;
  const y=.825;
  b(x,y,z,.331,.028,.157,dark);
  b(x,y+.496,z,.413,.021,.026,ebony);
  for(const d of [-1,1]){
    const u=x+d*.131;
    b(u,y+.021,z,.021,.512,.019,dark);
    b(u,y+.021,z,.049,.079,.11,ebony);
    b(u,y+.068,z,.031,.079,.039,dark);
    for(const s of [-1,1])beam('plain',V(u,y+.135,z),V(u,y+.055,z+.064*s),.014,.014,ebony);
    if(!compact)cyl('metal',u,y+.529,z,.018,.012,gold,6);
  }
  for(let i=0;i<(front?4:2);i++){
    const u=x-.088+.046*i,h=y+.143+.048*(i%2);
    b(u,y+.446,z,.006,.054,.006,ink);
    b(u,h,z,.011,y+.453-h,.011,i%2?'#996537':'#d19c5f');
    b(u,h-.025,z,.015,.036,.015,dark);
    cyl('plain',u,h-.083,z,.001,.061,'#37302c',6,.011);
  }
}

function worktables(W,b){
  const {plane,box,cyl}=W;
  function table(x,z,w,d){
    for(const s of [-1,1])for(const t of [-1,1]){
      b(x+s*(w*.5-.072),0,z+t*(d*.5-.072),.087,.78,.087,mahogany);
      b(x+s*(w*.5-.072),.626,z+t*(d*.5-.072),.108,.088,.108,'#72361e');
    }
    b(x,.677,z,w-.153,.082,d-.12,'#794127');
    b(x,.753,z,w,.053,d,rim);
    b(x,.778,z,w+.016,.036,d+.007,mahogany);
    b(x,.806,z,w-.036,.017,d-.026,'#622e33');
    plane('felt',x,.824,z,w-.053,d-.032);
  }
  function inkstone(x,z){
    b(x,.825,z,.154,.031,.106,'#4a3a2e');
    b(x,.852,z,.123,.006,.071,'#241e1e');
    b(x+.051,.857,z,.014,.004,.056,'#755e46');
  }
  for(const x of tables)for(let j=0;j<4;j++){
    const z=rows[j];
    table(x,z,2.188,.861);brushRack(W,b,x,z-.143);
    for(const d of [-1,1]){
      const u=x+d*.577,n=2*j+(d+1)/2;
      chair(W,u,z+.625,.047*Math.sin(u*n));
      rack(W,b,u,z-.142,.064*Math.cos(3*u+j));
      plane('sheets',u,.826,z+.139,.731,.362,ivory,uv(.001,.503,.998,.998));
      if(n%3!==1)card(W,u+.041,.829,z+.167,.119,n,.086*Math.sin(u+j));
      // Brass-tipped paperweight, resting brush, inkstone and water dish.
      b(u+d*.376,.827,z+.136,.023,.015,.27,ebony);
      b(u+d*.376,.828,z+.26,.025,.015,.015,gold);
      box('plain',u+d*.298,.837,z+.131,.011,.011,.277,'#b07b39',.17*d);
      box('plain',u+d*.269,.837,z-.028,.014,.011,.056,ink,.17*d);
      inkstone(u+d*.357,z-.187);
      cyl('plain',u-d*.263,.825,z-.215,.027,.059,ivory,8,.04);
      cyl('plain',u-d*.263,.883,z-.215,.035,.004,'#80746c',8);
    }
  }
  // A demonstration table with ink jars and piles of red squares.
  table(0,.788,3.312,.781);
  brushRack(W,b,1.23,.797,true);brushRack(W,b,-1.286,.819,true);
  for(let j=0;j<3;j++){
    const x=-.4+j*.414,z=.836+.048*Math.sin(j*2.413);
    b(x,.824,z,.264,.046,.266,'#ae3720',.087*j);
    for(let v=0;v<3;v++)card(W,x+v*.008,.874+.003*v,z,.135,j,-pi*.25+.031*v+.043*j);
  }
  inkstone(-.993,.707);
  for(let j=0;j<3;j++){
    const x=.763+j*.143;
    b(x,.826,.749,.109,.145,.131,j===2?dark:red);
    b(x,.965,.749,.116,.026,.133,j===2?ink:rim);
    cyl('metal',x,.989,.749,.019,.009,gold,8);
  }
  for(let j=0;j<4;j++){
    const x=-.861+.098*j;
    cyl('plain',x,.826,.852,.04,.128,j%2?ivory:ink,8);
    cyl('metal',x,.946,.852,.028,.031,j%2?'#eec98e':gold,8);
  }
  // Upright guides and a white lidded jar in the wide exchange picture.
  for(let j=0;j<4;j++){
    const u=1.459+j*.042,h=.244+Math.sin(j*3.71)*.036;
    b(u,.824,.71,.039,h,.19,[dark,'#455031',gold,ivory][j]);
    for(const y of [.832,.785+h])b(u,y,.807,.035,.009,.004,gold);
  }
  cyl('plain',1.511,.824,.955,.071,.134,'#ffffee',10,.061,0);
  cyl('plain',1.511,.956,.955,.063,.022,'#fff8de',10,.038,0);
  cyl('plain',1.511,.978,.955,.038,.014,ivory,10,.021,2);
}

export function makeCalligraphy(W){
  // The two tall lights between the curtains follow the sky outside.
  W.mats.gymWindow=W.mats.glow.clone();
  const b=(...data)=>W.box('plain',...data);
  materials(W);
  shell(W,b);
  worktables(W,b);
  demonstration(W,b);
  entrance(W,b);
  tea(W,b);
  passages(W,b);
}

// Walk from the front cabinet to the entrance and from the wall scrolls
// to tea. Keep the original pictures in their own spaces, joined here by
// short, timber-framed exhibition corridors.
function passages(W,b){
  for(const d of [-1,1]){
    const west=d<0,end=west?11.041:11.166,len=end-half,x=(half+end)*d/2;
    const a=west?4.02:.057,c=west?5.343:1.214,z=(a+c)/2;
    const start=west?depth/2:0,stop=start+depth/6;
    b(x,-.067,z,len+.09,.066,c-a,'#ae6d3b');
    b(x,2.67,z,len+.05,.125,c-a,'#ffdfbd');
    for(const s of [-1,1]){
      const q=s<0?a:c;
      b(x,0,q,len,2.71,.088,'#e5c69f');
      b(x,.015,q-s*.057,len,.107,.046,dark);
      b(x,.593,q-s*.057,len,.039,.042,ebony);
      for(const wall of [half,end])b(wall*d,0,q,.14,2.575,.137,ebony);
      // Infill between the new door frame and the existing wall finish.
      const h=s<0?start:stop;
      b(half*d,0,(q+h)/2,.09,2.54,Math.abs(h-q),dark);
    }
    b(half*d,2.54,(start+stop)/2,.11,ceiling-2.54,stop-start+.015,'#e4caaa');
    for(const wall of [half,end]){
      b(wall*d,2.466,z,.176,.106,c-a+.129,ebony);
      b(wall*d,2.45,z,.156,.025,c-a,gold);
    }
    for(let j=-2;j<=2;j++){
      const u=x+1.235*j;
      b(u,2.596,z,.097,.082,c-a,ebony);
      W.box('glow',u,2.577,z,.068,.024,.731,'#ffe1aa');
      b(u,.001,z,.015,.003,c-a,dark);
      const s=j%2?1:-1;
      scroll(W,u,z+s*((c-a)/2-.111),.784,1.601,j+2,s<0?0:pi);
    }
  }
}

// Original teaching panel for the unseen wall. The exchange report
// describes a demonstration of different forms of 福.
function demonstration({art,panel},b){
  art('examples',512,256,(g,w,h)=>{
    rect(g,'#e7cd93',0,0,w,h);
    rect(g,'#763b2b',4,4,w-8,h-8);
    for(const [i,font] of ['serif',script,'sans-serif'].entries()){
      g.save();g.translate(90+166*i,129);
      g.rotate(pi/4);rect(g,'#e9b96e',-56,-56,112,112);rect(g,'#d44c30',-54,-54,108,108);
      rect(g,'#e69b49',-54,0,108,1);rect(g,'#e69b49',0,-54,1,108);
      g.rotate(-pi/4);g.fillStyle=ink;g.textAlign='center';
      g.font=(i===2?'bold ':'')+'70px '+font;g.fillText('福',0,26);
      g.restore();
    }
  });
  b(0,1.204,.04,3.278,1.677,.121,ebony);
  panel('examples',0,1.251,.103,3.172,1.583);
}

// Blue flowers face the corridor in the school photo. Reserve one corner
// of the lettering atlas for the two forward facets of each porcelain pot.
function porcelain(g){
  rect(g,'#e1ded4',490,150,150,234);
  for(const d of [-1,1]){
    g.strokeStyle='#80919c';g.lineWidth=2;
    g.beginPath();g.moveTo(565,343);
    g.quadraticCurveTo(560+d*8,287,565+d*59,207);g.stroke();
    for(let j=0;j<4;j++){
      g.fillStyle=j%2?'#687998':'#476185';
      g.beginPath();g.ellipse(565+d*(22+10*j),289-j*17,6,15,d*(1.68-j*.47),0,2*pi);g.fill();
    }
  }
  for(const [x,y,r] of [[553,218,17],[578,258,11],[595,193,9]]){
    for(let j=0;j<5;j++){
      const a=2*pi*j/5;
      g.fillStyle=j%2?'#375189':'#607ca4';
      g.beginPath();g.arc(x+r*Math.cos(a),y+r*Math.sin(a),r*.69,0,2*pi);g.fill();
    }
    g.fillStyle=gold;g.beginPath();g.arc(x,y,r*.44,0,2*pi);g.fill();
  }
}

// Corridor view derived from the 2021 entrance picture. The opening
// behind the viewer, onto the Upper Elementary walk, is estimated.
function entrance(W,b){
  const {box,cyl,beam,V,art,panel}=W;
  const x=14,z=2.604,h=3.37,wall='#f0e8db';
  art('lobby',320,480,(g,w,h)=>{
    g.scale(w/5.782,h/8.122);g.translate(2.891,0);
    rect(g,'#d29858',-2.891,0,5.782,z);
    rect(g,'#e7dabc',-2.891,z,5.782,8.122-z);
    for(let i=-4;i<5;i++)rect(g,'#8f7b6844',i*.656,z,.011,8.122-z);
    for(let j=0;j<9;j++)rect(g,'#8f7b6844',-2.891,z+j*.678,5.782,.012);
    pool(g,0,1.031,1.225,.585,'#2e2017e8');
    for(const s of [-1,1]){
      pool(g,1.588*s,3.094,.601,.492,'#402f21ca');
      pool(g,1.954*s,z,2.23,.228,'#2c1d139d');
    }
  });
  W.plane('lobby',x,0,4.061,5.782,8.122);
  art('porch',192,256,(g,w,h)=>{
    rect(g,'#ded7ca',0,0,w,h);
    pool(g,96,19,88,162,'#fffeead6');
    pool(g,87,140,79,91,'#4f382a57');
    pool(g,96,256,145,53,'#52433146');
  },true);
  for(const s of [-1,1]){
    const from=s<0?1.214:0;
    b(x+s*2.837,0,(from+8.12)/2,.11,h,8.12-from,wall);
    if(from)b(x+s*2.837,2.54,from/2,.11,h-2.54,from,wall);
    b(x+s*1.798,0,z,2.061,h,.176,wall);
    for(const a of [1.252,2.271])panel('porch',x+s*a,0,z+.092,1.021,h);
    b(x+s*.791,0,z,.076,2.544,.249,ebony);
    b(x+s*1.031,.409,z+.127,.411,1.985,.091,dark);
    // Recessed timber returns and hinge plates inside the inner opening.
    b(x+s*.795,.018,z-.248,.108,2.431,.305,dark);
    b(x+s*.731,.026,z-.339,.038,2.396,.063,mahogany);
    for(const y of [.218,1.097,2.206])box('metal',x+s*.734,y,z-.144,.023,.093,.054,gold);

    b(x+s*2.767,0,(8.12+from)/2,.037,.094,8.12-from,steel);
    b(x+s*1.96,0,8.064,1.76,h,.112,wall);
    b(x+s*1.04,0,8.031,.08,2.45,.178,ebony);
  }
  b(x,2.53,8.064,2.16,h-2.53,.112,wall);
  b(x,2.45,8.031,2.16,.08,.178,ebony);
  b(x,0,.01,5.691,h,.092,'#b79660');
  b(x,0,.302,2.574,.068,.529,'#573123');
  b(x,h,4.053,5.721,.077,8.121,'#eff1ee');
  b(x,2.498,z,1.612,.959,.177,wall);
  b(x,2.453,z,1.615,.094,.258,ebony);
  b(x,.002,z,1.588,.024,.265,'#68594e');
  b(x,2.628,z+.116,1.858,.426,.074,dark);
  // Set the room name in a system typeface. The vertical panels use
  // original lines about practicing brush strokes, rather than traced art.
  art('hallName',640,384,(g,w,h)=>{
    rect(g,dark,0,0,w,h);
    g.fillStyle='#ffdf8f';g.textAlign='center';g.font='95px '+script;
    g.fillText('孟麗紅國學館',320,115);
    g.save();g.rotate(-pi/2);
    letters(g,'硯中秋水清',-199,75,72,96,'#ffdf8f');
    letters(g,'紙上春山秀',-326,75,72,96,'#ffdf8f');
    g.restore();
    porcelain(g);
  },true);
  panel('hallName',x,2.654,z+.159,1.798,.366,0,ivory,uv(.002,.611,.998,.998));
  for(const d of [-1,1]){
    const v=d>0?.024:.355;
    panel('hallName',x+1.031*d,.412,z+.174,.408,1.979,0,ivory,
      [[.75,v],[.75,v+.253],[0,v+.253],[0,v]]);
  }
  const frame=(u,t,angle,w,h,n)=>{
    const s=Math.sin(angle),c=Math.cos(angle),y=1.012;
    b(x+u,y,t,w,h,.056,ebony,angle);
    b(x+u+.031*s,y+.04,t+.031*c,w-.086,h-.082,.036,'#bd9a5c',angle);
    panel('scrolls',x+u+.052*s,y+.145,t+.052*c,w-.222,h-.288,angle,ivory,uv(n/6+.003,0,(n+1)/6-.002,1));
  };
  for(let i=0;i<2;i++)for(const d of [-1,1])frame(2.734*d,3.371+1.245*i,-d*pi/2,.875,1.832,i);
  frame(2.175,z+.168,0,.876,1.852,4);
  b(x,h-.044,2.962,5.554,.046,.069,'#aeaaa7');
  for(const u of [-2.357,-1.404,0,1.404,2.357]){
    b(x+u,h-.093,2.962,.215,.095,.193,steel);
    cyl('glow',x+u,h-.121,2.962,.069,.031,'#fffbe0',8);
  }
  // Wood screen behind the chest of shallow drawers.
  b(x,0,.501,2.612,2.774,.058,'#c49854');
  for(let j=-8;j<=8;j++){
    b(x+.142*j,0,.606,.048,2.779,.087,dark);
    b(x+.142*j,2.094+(j%2)*.161,.616,.073,.063,.107,'#c9954c');
  }
  b(x,.06,1.021,1.304,1.043,.454,'#643021');
  b(x,1.063,1.021,1.387,.097,.509,mahogany);
  for(let i=0;i<4;i++)for(const d of [-1,1]){
    const u=x+.313*d,y=.101+.242*i;
    b(u,y,1.269,.598,.218,.055,i%2?mahogany:'#864835');
    b(u,y+.083,1.318,.036,.043,.038,gold);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1])panel('scrolls',x+s*(.426+t*.071),1.397,.538,.114,1.071,0,'#ffdc94',
      uv(t<0?.214:.258,.178,t<0?.263:.308,.818));
    b(x+.429*s,1.162,1.086,.339,.296,.063,gold);
    b(x+.429*s,1.183,1.126,.294,.246,.029,ivory);
    panel('scrolls',x+.429*s,1.211,1.147,.246,.184,0,ivory,uv(.23,.165,.303,.787));
  }
  cyl('plain',x,1.161,1.085,.063,.232,ivory,10,.039);
  for(let j=0;j<27;j++){
    const u=x+.248*Math.sin(j*2.443),y=1.715+.23*Math.cos(j*.88),t=1.085+.062*Math.cos(j);
    beam('plain',V(x,1.357,1.085),V(u,y,t),.008,.008,'#847640',true);
    for(let k=0;k<3;k++)b(u+.027*Math.sin(k*4),y+.019*k,t,.048,.057,.046,j%3?'#ffcb41':'#f69925',j*1.48);
  }
  for(const d of [-1,1]){
    const u=x+d*1.588,t=3.094;
    cyl('plain',u,0,t,.249,.041,'#b1b0a9',12,.249,2);
    cyl('plain',u,.04,t,.147,.302,'#faf9eb',12,.211,0);
    cyl('plain',u,.314,t,.226,.027,'#44587d',12);
    cyl('plain',u,.341,t,.21,.016,'#423123',12,.21,2);
    for(const k of [-1,0]){
      const pt=(i,y,r)=>[u+r*Math.sin(pi*i/6),y,t+r*Math.cos(pi*i/6)];
      const a=(565+k*72)/640;
      W.buf('hallName').quad(pt(k,.052,.151),pt(k+1,.052,.151),pt(k+1,.309,.206),pt(k,.309,.206),
        [0,0,1],uv(a,.008,a+72/640,.601),W.lin('#cecdc8'));
    }
    for(let i=0;i<34;i++){
      const a=i*2.398+d,h=.484+i*.033,r=.284-i*.004;
      const p=(k,v,m=0)=>V(u+Math.sin(a)*k+Math.cos(a)*m,v,t+Math.cos(a)*k-Math.sin(a)*m);
      beam('plain',p(0,.346),p(r-.114,h-.06),.009,.012,'#677335',true);
      const root=p(r-.114,h-.06),tip=p(r+.197,h+.089+.132*Math.sin(i)),rib=p(r+.03,h+.106);
      for(const k of [-1,1]){
        const edge=p(r-.019,h+.041,k*.097);
        const n=rib.clone().sub(root).cross(edge.clone().sub(root)).normalize();
        const leaf=W.lin(['#64852a','#8eab36','#57912d'][i%3]);
        const outer=p(r+.108,h+.055+.07*Math.sin(i),k*.102);
        const vs=[root,rib,tip,outer,edge],buf=W.buf('plain');
        for(const dir of [-1,1]){
          const base=buf.nv;
          for(const [j,v] of vs.entries()){
            const shade=[.44,1,.85,.67,.56][j];
            buf.v(v.x,v.y,v.z,n.x*dir,n.y*dir,n.z*dir,0,0,leaf[0]*shade,leaf[1]*shade,leaf[2]*shade);
          }
          buf.tri(base,base+1,base+4,base+1,base+3,base+4,base+1,base+2,base+3);
        }
      }
    }
  }
}

// Tea table shown in the same school's Chinese studies photo sequence.
// The opposite wall, extent and connection to the other rooms are unknown.
function tea(W,b){
  const {panel,cyl,box,beam,V}=W;
  const x=-14,z=2.214;
  W.art('teaBoard',256,512,(g,w,h)=>{
    rect(g,'#b2632a',0,0,w,h);
    for(let j=0;j<16;j++){
      rect(g,'#8d4e2577',j*16,0,1,h);
      for(let k=0;k<21;k++)rect(g,'#fbbf7b27',j*16+(k*21)%16,(k*97)%512,1,66);
    }
    pool(g,128,307,115,69,'#291709df');
    pool(g,128,185,84,63,'#3f2313c1');
    pool(g,217,264,32,56,'#1b0d079e');
  });
  b(x,-.082,2.678,5.934,.083,5.37,'#875e37');
  b(x,3.217,2.678,5.934,.083,5.37,'#ffdc9d');
  for(const d of [-1,1]){
    for(let j=0;j<4;j++){
      panel('light',x-2.229+j*1.486,0,d<0?0:5.346,1.488,3.227,d<0?0:pi);
      if(d>0&&j===3)b(x+d*2.959,2.54,4.678,.099,.695,1.344,'#f4d8a3');
      else panel('light',x+d*2.959,0,.669+j*1.338,1.341,3.222,-d*pi/2);
    }
    scroll(W,x+d*.738,.068,.444,2.518,d<0?1:4);
    box('metal',x+d*.738,3.134,.384,.112,.093,.122,gold);
    cyl('glow',x+d*.738,3.123,.384,.046,.037,'#fff5bf',8);
    b(x+d*2.303,0,2.052,.851,.794,3.574,mahogany);
    b(x+d*2.303,.789,2.052,.885,.048,3.635,ivory);
    for(let i=0;i<9;i++){
      const u=x+2.341*d,t=.844+i*.046;
      b(u,t,1.143,.643,.045,.364,d<0?ivory:'#ab3322',.027*Math.sin(i));
      b(u,t+.048,1.149,.045,.009,.376,gold);
    }
    for(const t of [1.47,2.172,2.923])chair(W,x+d*.732,t,d*pi/2);
    for(const k of [-1,1])b(x+d*.395,.001,z+k*1.159,.079,.754,.079,mahogany);
  }
  b(x,.677,z,.853,.083,2.394,mahogany);
  b(x,.738,z,1.031,.069,2.616,'#aa5521');
  W.plane('teaBoard',x,.812,z,1.027,2.614);
  chair(W,x,.652,pi);
  // The brick base lies flush with the wall. Only its room side is seen.
  for(let j=0;j<8;j++)for(let i=-9;i<=9;i++){
    const u=x+i*.329+(j%2)*.165;
    panel('plain',u,.077*j,.051,.325,.074,0,'#aa9175');
  }
  b(x,.619,.031,5.925,.044,.081,dark);
  // Porcelain pot, lid, upturned spout and bent handle on a shallow tray.
  const t=2.476;
  cyl('plain',x,.813,t,.269,.042,ivory,20);
  cyl('plain',x,.855,t,.248,.007,'#ce9c46',20);
  for(let i=0;i<7;i++)b(x,.861,t+.047*(i-3),.337,.004,.009,mahogany);
  cyl('plain',x,.864,t+.086,.068,.048,ivory,16,.086);
  cyl('plain',x,.911,t+.086,.087,.051,ivory,16,.057);
  cyl('plain',x,.96,t+.086,.063,.009,'#5e7093',16);
  cyl('plain',x,.969,t+.086,.062,.022,ivory,16,.016);
  cyl('plain',x,.989,t+.086,.012,.016,ivory,9);
  beam('plain',V(x+.067,.907,t+.086),V(x+.132,.978,t+.087),.027,.032,ivory);
  for(const [u,y,U,Y] of [[-.053,.938,-.113,.971],[-.113,.971,-.13,.911],[-.13,.911,-.064,.892]])
    beam('plain',V(x+u,y,t+.086),V(x+U,Y,t+.086),.012,.014,ivory);
  for(let j=0;j<3;j++){
    const u=x+(j-1)*.112,v=t-.098;
    cyl('plain',u,.865,v,.027,.061,ivory,9,.048);
    cyl('plain',u,.923,v,.048,.011,'#536986',9);
    cyl('plain',u,.934,v,.039,.002,'#99622c',9);
  }
  for(let j=0;j<10;j++){
    const a=pi*2*j/10;
    b(x+.083*Math.sin(a),.909,t+.086+.083*Math.cos(a),.014,.015,.009,'#506695',a);
  }
  for(const ring of [.88,.934])cyl('plain',x,ring,t+.086,.079,.004,'#6d80af',16);
  b(x,.813,t-.489,.282,.042,.322,gold);
  for(const d of [-1,1]){
    cyl('plain',x+.068*d,.859,t-.542,.057,.177,d<0?ivory:'#ad3426',10);
    cyl('metal',x+.068*d,1.032,t-.542,.059,.022,gold,10);
  }
  // The photo shows a pale lid and a blue band on the left-hand cup.
  cyl('plain',x-.164,.865,t+.016,.041,.066,ivory,12,.059,0);
  cyl('plain',x-.164,.931,t+.016,.061,.008,'#536986',12,.061,0);
  cyl('plain',x-.164,.939,t+.016,.061,.017,'#fff6de',12,.016,0);
  cyl('plain',x-.164,.956,t+.016,.016,.011,'#536986',9,.018,2);
  b(x+.349,.813,t-.175,.147,.009,.377,'#90694a');
  b(x+.349,.822,t-.175,.149,.004,.365,'#a27650');
  for(let j=-7;j<=7;j++)W.plane('plain',x+.349+j*.009,.816,t+.02,.006,.02,'#775237');
}
