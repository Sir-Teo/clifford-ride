// International School lightwell. See docs/grad-backgrounds.md for the
// two references to the court and the limits of the corridor reconstruction.
export const wellViews=[
  [-.63,15.88,9.862,1,-28.3,46,{widen:.24}],
  [-.67,15.94,10.31,1,-7,47,{widen:.23}],
  [-5.74,15.84,8.81,4,-4,66,{turn:5,widen:.12}],
  [-5.86,15.81,-9.45,1,-2,63],
  [0,1.54,16.525,0,-3,65,{widen:.08}],
  [-4.57,1.57,.07,90,46,53,{widen:.31}]
];
const pi=Math.PI,cream='#e9e6db',silver='#a3a7a4',teal='#087972',tan='#bfa48b';
const box=W=>(...a)=>W.box('plain',...a);
const uv=(u,v,w,h)=>[[u,1-v-h],[u+w,1-v-h],[u+w,1-v],[u,1-v]];
const rect=(g,c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
function paint(W,r){
  const {art}=W;
  art('stone',384,512,g=>{
    for(let j=0;j<8;j++)for(let i=0;i<6;i++){
      rect(g,'#c3b4a7',64*i,64*j,64,64);
      rect(g,['#e3d8cc','#e6dccf','#e4dacc'][Math.floor(r()*3)],64*i+.46,64*j+.46,63,63);
    }
    for(let i=0;i<4500;i++)rect(g,i%2?'#a38a7022':'#ffffff56',384*r(),512*r(),r()*2,.55);
    const a=g.createLinearGradient(0,0,384,0);
    a.addColorStop(0,'#69544556');a.addColorStop(.22,'#7e675100');a.addColorStop(.85,'#fff7df12');a.addColorStop(1,'#66483444');
    rect(g,a,0,0,384,512);
  });
  art('sash',512,512,g=>{
    const a=g.createLinearGradient(0,0,0,494);
    a.addColorStop(0,'#27415d');a.addColorStop(.42,'#7396aa');a.addColorStop(1,'#48647c');
    rect(g,a,0,0,512,512);
    for(const i of [0,1,2,3,4,5,6,7]){
      const x=i*64;
      for(let j=0;j<64;j++){
        g.fillStyle='rgba(180,202,227,'+(.22+.209*Math.sin(j*.263+i))+')';
        const w=x+j,k=5*Math.cos(j*.263+i);
        g.beginPath();g.moveTo(w,0);g.lineTo(w+k,511);g.lineTo(w+k+2,511);g.lineTo(w+2,0);g.fill();
      }
    }
    for(const x of [0,95,183,337,422,503]){
      rect(g,'#16384a77',x+2,0,12,512);
      rect(g,'#bbc6cb',x,0,9,512);
    }
    for(const y of [0,122,357,503]){
      rect(g,'#263646',0,y+4,512,11);rect(g,'#cad0cd',0,y,512,9);
    }
    rect(g,'#f0f4f49e',6,12,488,13);
    rect(g,'#dde7f78f',12,205,301,7);
    rect(g,'#adc2cc47',7,369,496,121);
  },true);
  art('fan',192,192,g=>{
    rect(g,'#d9d7c9',0,0,192,192);
    for(let j=0;j<10;j++){
      const x=92+79*Math.cos(j*.63),y=94+79*Math.sin(j*.63);
      rect(g,'#575952',x,y,4,4);
    }
    for(let i=76;i>0;i-=5){
      g.beginPath();g.arc(90,96,i,0,2*pi);g.fillStyle='#3c4b52';g.fill();
      g.strokeStyle='#cdd0ca';g.lineWidth=2;g.stroke();
    }
    for(let i=0;i<12;i++){
      g.beginPath();g.moveTo(90,96);g.lineTo(90+76*Math.cos(i*pi/6),96+76*Math.sin(i*pi/6));
      g.stroke();
    }
    rect(g,'#4085ae',163,7,22,8);
    for(let i=0;i<29;i++)rect(g,'#848e92',170,23+i*5,11,2);
  });
  art('locker',512,512,g=>{
    rect(g,'#877965',0,0,512,512);
    for(let j=0;j<6;j++){
      const x=j*85.33;
      rect(g,'#e2ddca',x+1,0,83,510);
      rect(g,'#c2bca9',x+2,0,3,508);
      rect(g,'#fffdf4',x+30,18,30,12);
      g.font='8px sans-serif';g.fillStyle='#624938';g.fillText(String(510+j),x+37,27);
      rect(g,'#928c82',x+9,233,23,27);
      rect(g,'#cfcbc2',x+11,235,20,23);
      rect(g,'#534937',x+16,243,11,8);
      rect(g,'#ebe3cf',x+17,242,9,3);
      rect(g,'#b7b29f',x+8,183,12,42);
      rect(g,'#757269',x+10,185,8,38);
      rect(g,'#dad8cd',x+13,186,5,36);
      for(let k=0;k<5;k++)rect(g,'#979180',x+29,473+4*k,28,2);
      for(let k=0;k<22;k++)rect(g,'#94684c85',x+r()*76,505+r()*6,r()*11,1+r()*2);
    }
  });
  art('mosaic',128,128,g=>{
    rect(g,'#f3e9d9',0,0,128,128);
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)
      rect(g,['#be9d74','#c1a782','#b59163','#bba17e'][Math.floor(4*r())],9.14*i,9.14*j,8.36,8.36);
  });
  art('leaf',256,256,g=>{
    rect(g,'#1f422d',0,0,256,256);
    for(let k=0;k<1880;k++){
      g.fillStyle=['#284d29','#457534','#639445','#496d30','#40742e','#2f622c'][k%6];
      g.beginPath();g.ellipse(256*r(),256*r(),2+4*r(),6+9*r(),pi*r(),0,2*pi);g.fill();
    }
  });
  art('shade',128,128,g=>{
    const a=g.createRadialGradient(64,64,7,64,64,63);
    a.addColorStop(0,'#261c10ac');a.addColorStop(.58,'#34241441');a.addColorStop(1,'#261c1000');
    rect(g,a,0,0,128,128);
  });
  W.mats.shade.transparent=true;
  W.mats.shade.depthWrite=false;
  art('lift',320,512,g=>{
    const a=g.createLinearGradient(0,0,0,512);
    for(const [k,c] of [[0,'#878887'],[.25,'#b6b5a9'],[.36,'#f8faf4'],[.45,'#b6bcc4'],[.52,'#707987'],[.57,'#a5a7aa'],[.68,'#eff4f0'],[1,'#757669']])a.addColorStop(k,c);
    rect(g,a,0,0,320,512);
    for(let k=0;k<1500;k++)rect(g,k%3?'#eeeade15':'#3d4f4717',r()*320,r()*512,54*r(),.66);
    rect(g,'#292f30',157,0,4,512);rect(g,'#e0e0d7',161,0,2,512);
  });
  art('boards',768,768,g=>{
    // A collection of painted botanical cards replaces a portrait board.
    rect(g,'#d2dedd',0,0,768,768);
    rect(g,'#13616a',0,0,768,56);
    g.font='bold 26px sans-serif';g.fillStyle=cream;g.textAlign='center';g.fillText('校园植物  ·  OUR GARDEN',384,37);
    const colors=['#e37444','#22847f','#346aa5','#cc9c3f','#494980'];
    for(let j=0;j<5;j++)for(let i=0;i<16;i++){
      const x=7+47*i,y=62+47*j;
      rect(g,'#fffdf5',x,y,43,44);
      rect(g,'#557552',x+21,y+13,2,25);
      for(let k=0;k<4;k++){
        g.beginPath();g.ellipse(x+21+6*(k%2?1:-1),y+13+k*5,4,9,k%2?.92:-.92,0,2*pi);
        g.fillStyle=colors[Math.floor(r()*5)];g.fill();
      }
      rect(g,'#8d8176',x+12,y+39,18,2);
    }
    for(let j=0;j<5;j++){
      const x=153.6*j;
      rect(g,colors[j],x,304,154,259);
      for(let k=0;k<9;k++){
        g.fillStyle=colors[Math.floor(r()*5)];g.beginPath();g.arc(x+45+r()*64,361+106*r(),11+32*r(),0,2*pi);g.fill();
      }
      g.fillStyle=cream;g.font='bold 23px sans-serif';g.fillText(['ART','DESIGN','PLAY','CLUB','MUSIC'][j],x+76,519);
      rect(g,cream,x+31,539,92,2);
    }
    for(let i=0;i<2;i++){
      rect(g,'#12615a',384*i,568,384,103);
      g.font='bold 49px sans-serif';g.fillStyle='#fff0bc';
      g.fillText(i?'↓  1F   大堂':'↑  5F   连廊',192+i*384,636);
      rect(g,'#e3bf60',384*i,657,384,7);
    }
    rect(g,'#bcbbb3',0,674,768,94);
    g.font='bold 39px sans-serif';g.fillStyle='#b03c41';g.fillText('消 火 栓   H Y D R A N T',367,737);
  });
}
const print=(W,x,y,z,k,yaw=0,w=.51)=>W.panel('boards',x,y,z,w,w*1.56,yaw,cream,uv(.2*k+.003,.399,.193,.328));
function windowWall(W,y,n){
  const b=box(W),yaw=-pi/2;
  b(4.1,y,0,.198,3.6,20.1,'#f0f0eb');
  b(3.72,y-.106,0,.694,.176,20,'#93948f');
  b(3.84,y+.082,0,.096,.067,20,'#8b8580');
  for(let i=-2;i<=2;i++){
    const z=4*i,w=i?2.143:2.731;
    b(3.967,y+.828,z,.099,2.117,w+.11,silver);
    W.panel('sash',3.911,y+.863,z,w,2.045,yaw,cream);
    for(const u of [-1,1])b(3.886,y+.87,z+u*w*.17,.054,2.001,.039,'#bfc6ca');
    for(const h of [1.47,2.38])b(3.889,y+h,z,.054,.043,w,silver);
    if((n+i)%3===0){
      // Shallow, outward-hinged lights interrupt the curtain grid.
      for(const d of [-1,1]){
        const u=z+d*w*.091;
        W.box('plain',3.764,y+1.544,u,.052,.918,w*.169,'#596d7c',0,0,-.305);
        for(const v of [-1,1])W.box('metal',3.74,y+1.544,u+v*w*.079,.049,.914,.022,'#d9dcd8',0,0,-.305);
        b(3.599,y+1.551,u,.067,.031,w*.164,cream);
      }
    }
  }
  // Cabinet heights and intervals vary. Power and condensate lines lie
  // along the dark outer lip of the slab.
  for(const [k,z] of (n?[-9.33,-5.53,-4.51,2.16,5.49,6.54]:[-8,-6.91,-4,-1.39,0,1.13,2.24,4.23,5.4,7.69,8.78]).entries()){
    const h=(k+n)%4===0?1.128:.686;
    b(3.692,y+.117,z,.42,h,.914,'#e1ddcc');
    for(const u of [-.31,.31])b(3.687,y+.067,z+u,.396,.058,.091,'#575963');
    W.panel('fan',3.474,y+.137,z,.876,h-.038,yaw);
    for(let j=0;j<3;j++)b(3.661,y+h-.145+j*.039,z+.461,.198,.016,.011,'#91928c');
    W.beam('plain',W.V(3.673,y+.351,z-.447),W.V(3.806,y+.087,z-.576),.047,.042,'#929693');
  }
}

function column(W,x,y,z){
  W.cyl('plain',x,y+.897,z,.337,2.462,cream,16);
  W.cyl('plain',x,y,z,.345,.901,tan,16);
  for(let j=0;j<16;j++){
    const a=(j+.5)*pi/8;
    W.panel('mosaic',x+.346*Math.sin(a),y,z+.346*Math.cos(a),.14,.893,a,cream,uv(j%7/7,0,1/7,1));
  }
}
function lockers(W,x,y,z,yaw=pi/2){
  const b=box(W),c=Math.cos(yaw),s=Math.sin(yaw);
  b(x,y,z,3.844,2.017,.51,'#c6bfaa',yaw);
  W.box('metal',x,y+1.996,z,3.855,.049,.553,'#c8c1af',yaw,.29);
  for(const d of [-1,1])W.panel('locker',x+s*.258+d*.952*c,y+.032,z+c*.258-d*.952*s,1.895,1.887,yaw);
  const X=x-s*.208,Z=z-c*.208;
  b(X,y+2.483,Z,3.828,.551,.061,'#47545c',yaw);
  for(let j=-3;j<=3;j++)b(X+s*.035+.615*j*c,y+2.487,Z+c*.035-.615*j*s,.036,.543,.031,'#929592',yaw);
  if(y===14.4&&s>.9)for(let k=0;k<12;k++){
    const u=z+1.791-.317*k;
    b(x+.278,y+.973,u,.059,.016,.034,'#665d52');
    if(k%5===0)b(x+.295,y+.911,u,.029,.051,.038,'#c79d54');
  }
}
function door(W,x,y,z,yaw=pi/2){
  const b=box(W),s=Math.sin(yaw),c=Math.cos(yaw);
  const leaf=(u,t,v,w,h,d,col)=>b(x+s*v+c*u,y+t,z+c*v-s*u,w,h,d,col,yaw);
  leaf(0,0,.026,1.075,2.286,.108,'#603637');
  leaf(0,.017,.089,.972,2.214,.055,teal);
  leaf(-.19,.928,.124,.241,1.023,.02,'#183d44');
  leaf(-.35,.922,.17,.126,.04,.078,silver);
  leaf(0,2.329,.07,.396,.178,.044,'#243a53');
}
function bench(W,y,z){
  const b=box(W);
  W.plane('shade',-4.46,y+.004,z,.947,2.477);
  for(const u of [-.802,.802]){
    b(-4.46,y,z+u,.51,.419,.054,'#20222a');
    W.cyl('metal',-4.46,y+.346,z+u,.155,.083,'#20222a',8);
  }
  for(let i=0;i<5;i++)b(-4.66+.1*i,y+.398,z,.089,.042,1.589,i%2?'#854230':'#a05334');
}
function shrub(W,x,y,z,r,scale=1){
  W.plane('shade',x,y+.005,z,1.125*scale,1.078*scale);
  W.cyl('plain',x,y,z,.184*scale,.038,'#a99e8d',10,.239*scale);
  W.cyl('plain',x,y+.031,z,.155*scale,.341*scale,'#894939',12,.235*scale);
  W.cyl('plain',x,y+.356*scale,z,.247*scale,.045,'#9d5f41',12);
  const leaves=W.buf('plain');
  for(let i=0;i<171;i++){
    const a=i*2.4,b=r()*pi*.829,h=(.237+.164*r())*Math.sin(b),s=.067*r();
    const p=(u,t)=>[x+scale*((h+.146*t)*Math.sin(a)+u*Math.cos(a)),
      y+scale*(.825+.394*Math.cos(b)+s+.147*t-.146*t*t),z+scale*((h+.146*t)*Math.cos(a)-u*Math.sin(a))];
    const col=W.lin(['#286039','#477938','#244d34','#245627'][i%4]);
    for(const d of [-1,1])leaves.quad(p(0,-.77),p(-.084*d,0),p(0,1),p(.084*d,0),
      [0,.95,.24],uv(0,0,1,1),col);
  }
}

function lobby(W,r){
  const b=box(W);
  b(-1.9,0,17.242,12.2,3.5,.15,cream);
  b(0,0,10.46,4.68,3.39,.42,cream);
  b(0,.821,10.721,3.91,1.546,.119,'#685043');
  b(0,.893,10.786,3.775,1.404,.042,silver);
  W.panel('boards',0,.924,10.812,3.708,1.351,0,cream,uv(0,0,1,.389));
  for(let k=-2;k<=2;k++)shrub(W,.68*k,0,11.194,r,.574);
  for(const d of [-1,1]){
    shrub(W,d*1.994,0,11.164,r,1.074);
    column(W,d*2.249,0,13.513);
    const x=d*3.327;
    b(x,.123,13.284,.731,.287,2.165,'#2a2d34');
    b(x+d*.298,.387,13.284,.157,.55,2.192,'#212328');
    for(let j=-1;j<=1;j++)b(x,.412,13.284+j*.695,.65,.11,.668,'#35323b');
    for(const u of [-.986,.986]){
      b(x,.13,13.284+u,.721,.513,.079,'#32343d');
      for(const s of [-1,1])b(x+.31*s,.015,13.284+u,.029,.568,.034,silver);
    }
    b(d*2.39,.024,16.978,2.746,2.924,.11,'#566971');
    b(d*1.55,.079,16.908,1.049,2.399,.035,'#7396a3');
    for(const h of [.082,.711,1.351,2.002,2.496,2.863])b(d*1.55,h,16.861,1.151,.041,.035,silver);
    b(d*2.514,.438,16.926,.214,2.065,.025,'#b23025');
  }
  b(0,.025,17.101,2.023,2.851,.126,'#29776d');
  b(0,.026,17.023,.039,2.844,.044,'#ebdcca');
}
function lifts(W,y){
  const b=box(W);
  b(-5.632,y,-15.996,4.61,3.421,.118,cream);
  b(-5.632,y,-15.911,4.61,1.047,.075,tan);
  for(const d of [-1,1]){
    const x=-5.751+d*1.079;
    b(x,y,-15.81,1.308,2.43,.178,'#5d6261');
    W.panel('lift',x,y+.02,-15.712,1.222,2.347);
    print(W,-5.743+d*.193,y+1.353,-15.876,d<0?1:3,0,.309);
    b(x,y+.01,-14.961,1.365,.009,.773,teal);
    b(x,y+.021,-14.66,1.346,.012,.041,'#f1bf6c');
    for(const s of [-1,1])b(x+.106*s,y+.024,-14.94,.302,.008,.047,'#ffe0a1',-s*.51);
    W.panel('boards',x,y+2.54,-15.846,1.224,.337,0,cream,uv(y?.501:.001,.741,.497,.126));
  }
  b(-5.75,y+.886,-15.854,.159,.376,.063,silver);
  W.cyl('glow',-5.75,y+1.117,-15.815,.043,.039,'#ff8033',8);
  b(-3.68,y,-14.696,.18,3.4,2.526,cream);
  b(-3.68,y,-14.696,.191,1.035,2.526,tan);
  b(-3.787,y+.911,-14.691,.11,1.207,2.064,'#403736');
  for(let k=0;k<4;k++)print(W,-3.851,y+1.28,-15.39+k*.449,k,-pi/2,.368);
  door(W,-7.735,y,-14.154);
  print(W,-7.693,y+1.273,-12.86,2,pi/2,.614);
  print(W,-7.693,y+1.273,-11.81,4,pi/2,.614);
  W.box('glow',-7.665,y+2.359,-14.154,.117,.153,.41,'#2bb773');
  b(-3.836,y+.037,-13.389,.224,1.799,.842,silver);
  W.panel('boards',-3.951,y+1.261,-13.389,.809,.175,-pi/2,cream,uv(0,.885,1,.114));
  W.cyl('plain',-3.94,y+2.129,-13.389,.104,.11,'#be493b',10);
  door(W,-3.237,y,-13.166,0);
}
function gallery(W,r,n){
  const b=box(W),y=3.6*n,active=n===0||n===4;
  const floor=(x,z,w,d)=>{
    b(x,y-.281,z,w,.28,d,'#a7a8a4');
    W.plane('stone',x,y,z,w,d,active?'#ffffff':'#afa89f');
  };
  floor(-1.899,-11.722,11.78,3.444);
  floor(-5.813,-14.723,3.95,2.584);
  floor(-1.899,13.522,11.78,7.044);
  if(!n)b(-1.9,-.26,17.145,11.78,.258,.269,'#d6cfc4');
  for(let k=0;k<4;k++)floor(-5.894,-7.5+k*5,3.789,5.001);
  b(-7.812,y,0,.157,3.609,34.097,cream);
  b(-7.734,y,0,.03,1.031,34.097,tan);
  for(const z of [11.714,-11.714])b(4.053,y,z,.135,3.601,3.476,cream);
  b(4.053,y,15.14,.135,3.601,3.836,cream);
  b(.102,y,-13.534,7.787,3.6,.188,cream);
  b(.102,y,-13.432,7.777,1.023,.054,tan);
  if(n){
    b(-4.088,y-.175,0,.179,1.407,20.274,'#ebeeef');
    b(-4.088,y+1.227,0,.202,.054,20.267,'#d7cfc2');
    for(const z of [-10.064,10.064]){
      b(0,y-.174,z,8.008,1.408,.163,'#f2f1ed');
      b(0,y+1.224,z,8.012,.054,.186,'#cfc9bd');
    }
    b(-4.201,y,0,.045,1.046,20.028,tan);
    b(-1.909,y,16.988,11.817,3.6,.141,cream);
  }
  if(active){
    lifts(W,y);
    for(const z of [-7.39,6.918])bench(W,y,z);
    for(const z of [-2.946,2.638])shrub(W,-4.762,y,z,r,1.089);
    // A folded umbrella leans against the end panel at 03:33.
    W.cyl('plain',-7.236,y,-.121,.024,.664,'#11243c',9,.127);
    b(-7.236,y+.63,-.121,.026,.229,.027,'#1e242d');
    for(let j=0;j<9;j++){
      const p=k=>W.V(-7.17-.066*Math.cos(k*pi/9),y+.858+.077*Math.sin(k*pi/9),-.121);
      W.beam('plain',p(j),p(j+1),.026,.026,'#151929');
    }
  }else{
    b(-5.632,y,-15.996,4.61,3.421,.118,cream);
    b(-3.68,y,-14.696,.18,3.4,2.526,cream);
    shrub(W,-4.762,y,n%2?-3.18:3.17,r,.961);
    bench(W,y,-7.45);
  }
  if(n>1)lockers(W,.012,y,-13.14,0);
  else{
    b(0,.938+y,-13.311,4.032,1.421,.08,'#7e6856');
    W.panel('boards',0,.974+y,-13.256,3.94,1.344,0,cream,uv(0,0,1,.389));
    b(0,.705+y,-13.035,3.59,.088,.654,'#754b36');
    for(const x of [-1.4,1.4])b(x,y,-13.085,.154,.731,.551,'#654439');
  }
  if(!active)door(W,-2.856,y,-13.411,0);
  door(W,2.904,y,-13.411,0);
  for(const z of [-7.044,-2.22,4.339,10.497]){
    lockers(W,-7.418,y,z);
    if(active)print(W,-7.692,y+1.15,z+2.317,Math.floor(z+9)%5,pi/2,.523);
  }
  for(const z of [-9.314,.933,7.109]){
    if(active)column(W,-7.462,y,z);
    else W.cyl('plain',-7.462,y,z,.342,3.337,cream,10);
  }
  door(W,-7.666,y,1.777);
  for(const z of [-14.118,-10.82,-7.557,-4.289,-1.011,2.25,5.552,8.821,12.137,15.294]){
    b(-5.868,y+3.278,z,1.173,.041,.418,'#919489');
    if(active)for(const d of [-1,0,1])W.box('glow',-5.868,y+3.26,z+d*.115,1.08,.031,.068,'#fbf9ed');
  }
  for(const z of [-11.644,11.742,14.77])for(const x of [-2,0,2])W.box('glow',x,y+3.234,z,.242,.035,1.18,'#fffef1');
  windowWall(W,y,n);
}
function garden(W,r){
  const b=box(W);
  b(0,-.181,0,8,.176,20,'#827d64');
  b(0,0,0,7.69,.253,19.76,'#eceee4');
  b(0,.251,0,7.5,.044,19.57,'#483e2f');
  for(const [x,z,w,d] of [[-3.34,0,.652,19.411],[3.34,0,.652,19.411],[0,-9.018,6.7,1.337],
    [0,9.018,6.7,1.337],[-2.186,0,.632,13.378],[2.186,0,.632,13.378],[0,-6.431,4.36,.64],[0,6.431,4.36,.64],
    [0,0,.714,9.598],[1.052,-4.637,2.063,.521],[-1.056,4.637,2.044,.521]]){
    const h=.623+r()*.292;
    b(x,.275,z,w,h,d,'#2b5a30');
    const count=Math.ceil(Math.max(w,d)/1.13);
    for(let i=0;i<count;i++){
      const u=(i+.5)/count-.5,X=x+(w>d?w*u:0),Z=z+(w>d?0:d*u);
      W.plane('leaf',X,.276+h,Z,w>d?w/count:w,w>d?d:d/count);
      for(let j=0;j<10;j++){
        const a=r()*pi,L=.087+.064*r(),v=.279+h+.057*r(),q=X+(.5-r())*.557,t=Z+(.5-r())*.673;
        W.buf('plain').quad([q-L,v,t],[q,v,t+L],[q+L,v,t],[q,v+.066*Math.sin(a),t-L],
          [0,1,0],uv(0,0,1,1),W.lin(j%3?'#4c863b':'#689645'));
      }
    }
  }
}
export function makeWell(W){
  let seed=211;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  paint(W,r);
  for(let i=0;i<6;i++)gallery(W,r,i);
  lobby(W,r);
  garden(W,r);
  W.box('plain',-5.888,21.261,.4,3.86,.355,33.398,cream);
  for(const d of [-1,1])W.box('plain',0,21.261,d*13.52,8.03,.355,7.033,cream);
}
