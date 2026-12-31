// The yellow house in the view through the science doorway is also
// visible beside the bench vice in the 2025 Qifu open-day photographs.
const pi=Math.PI,paper='#f1efea',steel='#838e99',ink='#222834',navy='#194461',wood='#7e4934';
const honey='#eeba64',red='#a4262c',leaf='#518545';
export function scienceWorkshop(W){
  const b=(...args)=>W.box('plain',...args);
  const m=(...args)=>W.box('metal',...args);
  const bar=(x,y,z,X,Y,Z,t,c,open)=>W.beam('plain',W.V(x,y,z),W.V(X,Y,Z),t,t,c,open);
  const disc=(x,y,z,r,h,c,n=16,r1=r)=>W.cyl('plain',x,y,z,r,h,c,n,r1);
  // The small props sit below the spacing of the room's light samples.
  // Share a single soft contact spot across all the work surfaces.
  W.art('benchContact',64,64,g=>{
    const c=g.createRadialGradient(32,32,2,32,32,32);
    c.addColorStop(0,'#1b1a28b5');c.addColorStop(.54,'#1a1a225f');c.addColorStop(1,'#12182700');
    g.fillStyle=c;g.fillRect(0,0,64,64);
  },true);
  Object.assign(W.mats.benchContact,{transparent:true,depthWrite:false});
  const shadow=(x,z,w,d,h=.8406)=>W.plane('benchContact',x,h,z,w,d);
  // Suspended twin-tube strips and a square run of exposed ducting.
  for(const x of [-1.94,1.552])for(const z of [-2.014,-5.208]){
    for(const s of [-1,1]){
      m(x,2.885,z+s*.454,.008,.497,.008,ink);
      W.box('glow',x+s*.051,2.836,z,.043,.033,1.035,'#fafdf0');
    }
    b(x,2.869,z,.214,.047,1.128,paper);
  }
  b(0,3.068,-.668,8.64,.18,.268,'#c3c7c7');
  b(-.32,3.057,-3.499,.249,.198,5.51,'#c3c7c7');
  for(let j=0;j<8;j++)m(-3.56+j*.969,3.056,-.668,.028,.205,.279,steel);

  // A second small writing desk and a black five-spoke chair behind
  // the long pale teacher bench. Keep a through route at its right.
  const x=-2.032,z=-4.316;
  b(x,.008,z,.629,.079,.981,ink);
  b(x,.087,z,.614,.646,.974,wood);
  b(x,.733,z,.683,.038,1.053,'#653925');
  b(x,.772,z,.322,.006,.473,paper,.09);
  b(x+.187,.772,z-.072,.015,.011,.216,navy,-.06);
  const seat=x-.555;
  disc(seat,.057,z,.039,.382,ink);
  for(let i=0;i<5;i++){
    const a=i*pi*.4,u=seat+.227*Math.cos(a),v=z+.227*Math.sin(a);
    bar(seat,.121,z,u,.054,v,.022,steel);
    disc(u,.009,v,.025,.046,ink,8);
  }
  b(seat,.419,z,.404,.071,.421,ink);
  b(seat-.192,.47,z,.052,.449,.386,ink,0,0,.09);
  for(const s of [-1,1]){
    m(seat,.46,z+s*.2,.026,.173,.022,steel);
    b(seat,.629,z+s*.2,.232,.033,.039,ink);
  }

  // Instrumentation and printed displays viewed side-on past the chair.
  W.art('scienceSheets',384,384,g=>{
    for(let i=0;i<2;i++){
      const x=i*192;
      g.fillStyle=i?'#35628d':'#abe0ed';g.fillRect(x,0,192,320);
      g.fillStyle='#eeeee3';g.fillRect(x+9,10,174,295);
      g.fillStyle=navy;g.font='bold 18px sans-serif';
      g.fillText(i?'模型与结构':'电路与元件',x+24,38);
      for(let j=0;j<8;j++){
        g.fillStyle='#859592';g.fillRect(x+23,53+j*7,146-(j%3)*7,2.6);
      }
      for(let j=0;j<9;j++){
        const u=x+21+j%3*52,v=121+58*Math.floor(j/3);
        g.fillStyle=['#72959b','#6f917e','#b39c71'][(j+i)%3];g.fillRect(u,v,46,45);
        g.lineWidth=2;g.strokeStyle=paper;g.beginPath();
        if(i){
          g.moveTo(u+3,v+36);g.lineTo(u+43,v+36);g.lineTo(u+23,v+6+j);g.closePath();
          g.moveTo(u+23,v+7+j);g.lineTo(u+23,v+36);
        }else{
          g.arc(u+23,v+22,10+j*.6,0,2*pi);g.moveTo(u+1,v+22);g.lineTo(u+45,v+22);
        }
        g.stroke();
      }
    }
    // The open-day picture shows small red and blue captions. Use
    // descriptive labels in place of the indistinct place names.
    for(const [i,title] of ['斜拉桥','隧道','车站'].entries()){
      g.fillStyle=paper;g.fillRect(i*128,320,128,64);
      g.textAlign='center';g.font='bold 37px sans-serif';
      g.fillStyle=i===2?'#215891':red;g.fillText(title,i*128+64,366);
    }
  });
  const panel=(x,y,z,w,h,a,i)=>W.panel('scienceSheets',x,y,z,w,h,a,'#ffffff',
    [[i,.167],[i+.5,.167],[i+.5,1],[i,1]]);
  panel(-4.309,1.309,-6.197,.733,1.223,pi/2,0);
  for(let i=0;i<3;i++)panel(4.309,1.15,-1.334-i*1.938,.826,1.376,-pi/2,(i%2)*.5);
  b(-1.776,.084,-5.942,2.662,.763,.741,'#cccfc9');
  m(-1.776,.848,-5.942,2.688,.035,.754,steel);
  shadow(-1.223,-5.89,1.297,.732,.8836);
  shadow(-2.416,-5.909,1.26,.664,.8836);
  b(-2.361,.883,-6.127,.702,1.087,.023,navy);
  panel(-2.361,.895,-6.113,.672,1.063,0,.5);
  b(-2.894,.883,-5.786,.302,.821,.204,honey);
  b(-2.89,1.19,-5.674,.236,.331,.033,red);
  for(let i=0;i<5;i++){
    const x=-2.513+i*.084;
    disc(x,.885,-5.794,.034,.186,[leaf,red,honey,navy,leaf][i]);
    disc(x,1.071,-5.794,.025,.021,ink);
  }
  // A gold block-built house on a blue deck with a dark arched window.
  const u=-1.242,v=-5.897;
  b(u,.884,v,.833,.028,.559,'#537c48');
  for(const s of [-1,1])for(const t of [-1,1]){
    b(u+s*.198,.907,v+t*.173,.037,.343,.039,ink);
    for(let i=0;i<3;i++)disc(u+s*(.269+.038*i),.908,v+t*.185,.039,.064,i===1?red:leaf,7,.018);
  }
  b(u,1.235,v,.62,.043,.509,'#4386ab');
  for(let i=0;i<7;i++){
    const split=[.062,-.035,.127][i%3];
    for(const s of [-1,1]){
      const edge=.238*s;
      b(u+(split+edge)*.5,1.279+i*.056,v,Math.abs(edge-split)-.002,.054,.423,
        ['#dba052','#eab468','#f0c875'][(i+s+2)%3]);
    }
  }
  // The dark opening has straight jambs and a semicircular head.
  // Fan the outline from the lower left, just clear of the block faces.
  const arch=W.buf('plain'),col=W.lin(ink);
  const point=(x,y)=>arch.v(u+x,y,v+.214,0,0,1,0,0,...col);
  const sill=point(-.068,1.371);
  let last=point(.068,1.371);
  for(let j=0;j<=12;j++){
    const t=j*pi/12,next=point(.068*Math.cos(t),1.466+.068*Math.sin(t));
    arch.tri(sill,last,next);last=next;
  }
  disc(u,1.668,v,.373,.132,'#74716a',8,.066);
  disc(u,1.8,v,.067,.017,ink,8);
  bar(u,1.811,v,u-.046,2.039,v,.011,wood);
  for(const s of [-1,1])disc(u-.044+s*.027,1.985,v,.034,.033,leaf,6,.005);

  // The desk fan's wire cage and three blades sit next to the house.
  const fx=-.532,fz=-5.074;
  shadow(fx,fz,.538,.484);
  shadow(-.06,-4.978,.791,.533);
  disc(fx,.841,fz,.142,.026,ink,20);
  disc(fx,.866,fz,.017,.314,ink,10);
  b(fx,1.118,fz,.147,.106,.106,ink);
  function guard(t,r,q=0){
    return [fx+q-.61*r*Math.cos(t),1.177+r*Math.sin(t),fz+.792*r*Math.cos(t)];
  }
  for(let i=0;i<3;i++){
    const a=i*pi*2/3;
    bar(...guard(a,.03),...guard(a+.29,.152),.043,ink);
  }
  for(let j=0;j<18;j++){
    const a=j*pi/9,b=a+pi/9;
    for(const s of [-1,1]){
      bar(...guard(a,.037,s*.068),...guard(a,.189,s*.023),.003,ink);
      bar(...guard(a,.189,s*.023),...guard(b,.189,s*.023),.005,ink,true);
    }
    bar(...guard(a,.189,.023),...guard(a,.189,-.023),.003,ink,true);
  }
  // Green work mat with two long tools. The nearest model and many
  // loose components are visible in the close-up of the student bench.
  b(-.06,.841,-4.978,.488,.004,.321,'#3d8465',.094);
  for(let i=0;i<2;i++){
    const z=-5.014+i*.088;
    b(-.143,.848,z,.175,.027,.032,i?honey:wood,.056);
    m(.035,.852,z-.007,.19,.018,.019,steel,.056);
  }

  // The bench in the close-up has a dark vice, a steel straightedge,
  // spare tools and a round red architectural model on a stepped base.
  const a=-.138,d=-3.151;
  shadow(a,d,1.11,.885);
  for(let i=0;i<3;i++)disc(a,.841+.054*i,d,.328-i*.036,.054,paper,24);
  disc(a,1.003,d,.17,.198,red,24);
  disc(a,1.089,d,.172,.012,honey,24);
  for(let i=0;i<3;i++){
    disc(a,1.19+i*.105,d,.242-i*.064,.111,'#3e454e',20,.139-i*.064);
    disc(a,1.182+i*.105,d,.242-i*.064,.013,ink,20);
  }
  disc(a,1.519,d,.017,.033,honey,10,.002);
  for(let j=0;j<11;j++)b(a-.324+j*.013,.844+.013*j,d+.081,.017,.015,.097,paper);
  const V=-.779,Z=-2.873;
  shadow(V,Z,.336,.29);
  disc(V,.841,Z,.09,.041,ink,14);
  disc(V,.881,Z,.073,.044,navy,14);
  b(V,.914,Z,.297,.057,.083,ink);
  for(const s of [-1,1]){
    b(V+s*.038,.959,Z,.059,.075,.097,navy);
    m(V+s*.024,1.022,Z,.032,.022,.099,'#b4ad9e');
  }
  m(V,.993,Z,.008,.082,.319,steel);
  m(V-.143,.844,Z,.013,.214,.013,steel);
  for(let j=0;j<4;j++){
    const z=Z-.242-.054*j;
    b(-.668,.841,z,.146,.027,.023,[honey,navy,wood,ink][j]);
    m(-.53,.848,z,.148,.012,.012,steel);
  }
  // Ring task light, magnifying head and leads from a small component
  // assembly. The source does not show which bench holds the lamp.
  const X=-.249,D=-1.31;
  shadow(X+.369,D-.217,.412,.416);
  shadow(X+.537,D,.412,.331);
  shadow(X,D,.349,.217,.849);
  b(X,.841,D,.552,.007,.491,'#f2f2ec');
  disc(X+.369,.841,D-.217,.116,.033,steel);
  for(const s of [-1,1]){
    const z=D-.212+.036*s;
    bar(X+.369,.869,z,X+.538,1.331,z,.017,ink);
    bar(X+.538,1.331,z,X+.092,1.561,z,.017,steel);
  }
  disc(X,1.527,D-.108,.164,.034,paper,24);
  disc(X,1.519,D-.108,.064,.009,'#aabac3');
  for(let j=0;j<20;j++){
    const a=j*pi/10;
    W.box('glow',X+.113*Math.cos(a),1.518,D-.108+.113*Math.sin(a),.078,.011,.039,'#fffdf8',-a);
  }
  b(X,.849,D,.178,.016,.107,'#226951');
  for(let j=0;j<4;j++){
    b(X-.068+j*.036,.866,D,.017,.009,.047,ink);
    disc(X-.067+j*.036,.866,D+.037,.008,.014,j%2?honey:red,8);
  }
  for(const j of [-1,1]){
    const c=j>0?ink:red;
    bar(X+.084,.865,D+.027*j,X+.225,.874,D+.164*j,.005,c);
    bar(X+.225,.874,D+.164*j,X+.302,.864,D+.09*j,.005,c);
    bar(X+.302,.864,D+.09*j,X+.385,.954,D+.053*j,.005,c);
    bar(X+.385,.954,D+.053*j,X+.423,.928,D+.028*j,.005,c);
  }
  // Two sockets, a meter, a dark handle and a spiral tool stand.
  b(X+.537,.841,D,.263,.082,.18,paper);
  for(const s of [-1,1])disc(X+.423,.922,D+.028*s,.014,.008,s===1?red:ink);
  b(X+.552,.923,D,.105,.004,.107,ink);
  b(X+.552,.928,D,.089,.002,.054,'#a1c0a9');
  const h=X+.102,k=D+.302;
  shadow(h,k,.427,.221);
  b(h,.841,k,.237,.016,.103,'#343c47');
  b(h-.068,.857,k,.085,.009,.071,'#d1a447');
  const coil=t=>[h+.004*t+.022*Math.cos(t),.88+.002*t+.018*Math.sin(t),k+.024*Math.cos(t)];
  for(let i=0;i<42;i++){
    const a=i*pi/4;
    bar(...coil(a),...coil(a+pi/4),.004,steel);
  }
  bar(h,.88,k,h+.154,.957,k,.009,steel);
  bar(h+.115,.938,k,h+.288,1.025,k,.022,ink);
  // Repeat the photographed mix of loose papers, small electronics
  // and project folders without copying any student's work.
  for(const [i,z] of [-1.33,-3.174,-5.018].entries()){
    shadow(2.781,z,.669,.467);shadow(2.044,z,.79,.55);
    b(2.781,.841,z,.373,.019,.251,[navy,red,leaf][i],.08*i);
    b(2.774,.861,z,.34,.005,.237,paper,.08*i);
    b(2.044,.841,z,.514,.006,.364,'#448075');
    for(let j=0;j<4;j++){
      disc(2.123,.847,z-.108+j*.072,.021,.04,[honey,ink,red,steel][j],10);
      b(1.954,.847,z-.109+j*.072,.084,.025,.029,ink);
    }
  }
}
