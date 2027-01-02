import {columnWraps} from './school-column-wrap.js';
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
// Local gallery coordinates shared with the walk triggers in school-cis.
export const liftCars=[-6.83,-4.672],liftPadWidth=1.365;
const pi=Math.PI,cream='#e9e6db',silver='#a3a7a4',teal='#087972',tan='#bfa48b';
const box=W=>(...a)=>W.box('plain',...a);
const uv=(u,v,w,h)=>[[u,1-v-h],[u+w,1-v-h],[u+w,1-v],[u,1-v]];
const rect=(g,c,...a)=>{g.fillStyle=c;g.fillRect(...a)};
function paint(W,r,onlyLobby=false){
  // The south entrance can be built independently of the gallery.
  const art=(name,...args)=>{
    if(!onlyLobby||name==='details'||name==='shade'||name==='boards')W.art(name,...args);
  };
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
  const fan=g=>{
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
  };
  art('locker',512,512,g=>{
    rect(g,'#877965',0,0,512,512);
    for(let j=0;j<6;j++){
      const x=j*85.33;
      rect(g,'#e2ddca',x+1,0,83,510);
      rect(g,'#c2bca9',x+2,0,3,508);
      // No repeated room numbers. The slips in the pullback are faint.
      rect(g,'#f5f0de',x+30,18,30,12);
      for(let k=0;k<3;k++)rect(g,'#a69d88',x+38+5*k,21,2+k%2,6);
      rect(g,'#fffbed',x+81,3,2,502);
      rect(g,'#857f70',x+2,501,80,2);
      for(const t of [53,434]){
        rect(g,'#817866',x+81,t,4,17);
        rect(g,'#e8ddc4',x+82,t+1,2,14);
      }
      // A dark nick in the enamel above one inset pull, 14:50.
      if(j===3)for(let k=0;k<8;k++)
        rect(g,k%2?'#745141':'#8a6b55',x+12-k*.36,139+k,2+2*Math.sin(k*.44),1.5);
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
  // Pack the condenser, column base and two lift indicators together.
  art('details',onlyLobby?128:320,onlyLobby?128:192,g=>{
    const x=onlyLobby?0:192;
    rect(g,'#f3e9d9',x,0,128,128);
    for(let i=0;i<14;i++)for(let j=0;j<14;j++)
      rect(g,['#be9d74','#c1a782','#b59163','#bba17e'][Math.floor(4*r())],x+9.14*i,9.14*j,8.36,8.36);
    if(onlyLobby)return;
    fan(g);
    rect(g,'#1d1a1b',192,128,128,64);
    g.textAlign='center';g.fillStyle='#ff6348';g.font='bold 38px monospace';
    g.fillText('1',213,172);g.fillText('5',255,172);
    rect(g,cream,276,128,44,64);
    for(const [radius,c] of [[19,'#6c2525'],[16,'#b52924'],[4,'#8d1f24']]){
      g.beginPath();g.arc(298,160,radius,0,pi*2);g.fillStyle=c;g.fill();
    }
  });
  art('leaf',256,256,g=>{
    rect(g,'#1f422d',0,0,256,256);
    for(let k=0;k<1880;k++){
      g.fillStyle=['#284d29','#457534','#639445','#496d30','#40742e','#2f622c'][k%6];
      g.beginPath();g.ellipse(256*r(),256*r(),2+4*r(),6+9*r(),pi*r(),0,2*pi);g.fill();
    }
  });
  art('shade',64,64,g=>{
    const a=g.createRadialGradient(32,32,3.5,32,32,31.5);
    a.addColorStop(0,'#261c10ac');a.addColorStop(.58,'#34241441');a.addColorStop(1,'#261c1000');
    rect(g,a,0,0,64,64);
  });
  W.mats.shade.transparent=true;
  W.mats.shade.depthWrite=false;
  art('lift',320,512,g=>{
    const a=g.createLinearGradient(0,0,0,512);
    for(const [k,c] of [[0,'#878887'],[.25,'#b6b5a9'],[.36,'#f8faf4'],[.45,'#b6bcc4'],[.52,'#707987'],[.57,'#a5a7aa'],[.68,'#eff4f0'],[1,'#757669']])a.addColorStop(k,c);
    rect(g,a,0,0,320,512);
    for(let k=0;k<1500;k++)rect(g,k%3?'#eeeade15':'#3d4f4717',r()*320,r()*512,54*r(),.66);
    // 03:31.8–03:32.1. Broad light across brushed steel, with a thin
    // bright stripe running through the darker reflection. Bake the
    // returned jambs' shadows and sill tracks into the same door map.
    const edge=g.createLinearGradient(0,0,320,0);
    for(const [k,c] of [[0,'#25212299'],[.07,'#35334212'],[.48,'#fff9ef18'],
      [.5,'#3f343480'],[.52,'#feeada12'],[.93,'#1e253415'],[1,'#201c2199']])edge.addColorStop(k,c);
    rect(g,edge,0,0,320,512);
    for(const [y,h,c] of [[0,6,'#211d1f66'],[6,9,'#221f201a'],[171,8,'#fffef772'],
      [232,4,'#fafcffbb'],[236,2,'#34314855'],[496,16,'#2e25272a']])rect(g,c,0,y,320,h);
    rect(g,'#292f30',157,0,4,512);rect(g,'#e0e0d7',161,0,2,512);
    for(const y of [502,507]){
      rect(g,'#dddcd6',0,y,320,2);
      rect(g,'#4f5150',0,y+2,320,3);
    }
  });
  art('boards',onlyLobby?512:768,onlyLobby?200:768,g=>{
    const colors=['#e37444','#22847f','#346aa5','#cc9c3f','#494980'];
    // The 03:34 case has four rows of mortarboards. Use silhouettes
    // with no likenesses, names or readable school records.
    if(onlyLobby){
      // Pack the hedge into the unused edge of the class board.
      const leaf=random();
      rect(g,'#234b2a',450,0,62,200);
      for(let k=0;k<1300;k++){
        g.fillStyle=['#366628','#669542','#528332','#416e24','#77a749','#2f622c'][k%6];
        g.beginPath();g.ellipse(450+62*leaf(),200*leaf(),.65+1.1*leaf(),2+2*leaf(),pi*leaf(),0,2*pi);g.fill();
      }
      g.scale(450/768,2/3);
    }
    rect(g,'#adc9d5',0,0,768,768);
    const sky=g.createLinearGradient(0,0,0,60);
    sky.addColorStop(0,'#1f607e');sky.addColorStop(1,'#5da8bf');
    rect(g,sky,0,0,768,60);
    g.font='bold 37px sans-serif';g.fillStyle='#154965';g.textAlign='center';
    const title='Good luck to the class of 2019';
    g.fillText(title,386,46);g.fillStyle='#e8f699';g.fillText(title,384,43);
    for(let j=0;j<4;j++)for(let i=0;i<18;i++){
      const x=27+42*i,y=64+58*j,ink=['#27374a','#324964','#343653'][i%3];
      rect(g,'#e8ebe7',x-19,y,38,56);
      rect(g,'#bccbd6',x-17,y+2,34,43);
      g.fillStyle=ink;g.beginPath();g.ellipse(x,y+38,13,6,0,pi,2*pi);g.fill();
      rect(g,ink,x-13,y+38,26,6);
      rect(g,'#efe3cb',x-4,y+31,8,6);
      g.fillStyle=['#ba8975','#ecc9a4','#cf9c80'][(i+j)%3];
      g.beginPath();g.ellipse(x,y+23,8,10,0,0,2*pi);g.fill();
      rect(g,ink,x-9,y+11,18,7);
      g.fillStyle=ink;g.beginPath();g.moveTo(x-16,y+11);g.lineTo(x,y+5);g.lineTo(x+16,y+11);g.lineTo(x,y+15);g.fill();
      rect(g,'#e6b023',x+12,y+12,1.3,12);
      rect(g,'#8d8176',x-9,y+49,18,2);
    }
    rect(g,'#ffffff24',210,0,176,296);rect(g,'#ffffff30',408,0,9,296);
    if(onlyLobby){
      // 03:34.15. The bright bank of windows reflects in the middle
      // of the glass. Keep the reflections in the existing case atlas.
      for(let j=0;j<3;j++)for(let i=0;i<4;i++)
        rect(g,'#edfaff30',307+i*54,71+j*52,49,46);
      for(const x of [247,510]){
        rect(g,'#1f344760',x,0,3,298);
        rect(g,'#ffffff83',x+3,0,2,298);
      }
      return;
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
    W.panel('details',3.474,y+.137,z,.876,h-.038,yaw,'#ffffff',uv(0,0,191/320,1));
    for(let j=0;j<3;j++)W.panel('plain',3.661,y+h-.145+j*.039,z+.461,.198,.016,0,'#91928c');
    W.beam('plain',W.V(3.673,y+.351,z-.447),W.V(3.806,y+.087,z-.576),.047,.042,'#929693');
  }
}

function column(W,x,y,z,onlyLobby=false){
  W.cyl('plain',x,y+.897,z,.337,2.462,cream,16,.337,0);
  W.cyl('plain',x,y,z,.345,.901,tan,16,.345,2);
  for(let j=0;j<16;j++){
    const a=(j+.5)*pi/8;
    const tiles=onlyLobby?uv(j%7/7,0,1/7,1):uv((193+j%7*18)/320,0,18/320,127/192);
    W.panel('details',x+.346*Math.sin(a),y,z+.346*Math.cos(a),.14,.893,a,cream,tiles);
  }
}
function lockers(W,x,y,z,yaw=pi/2){
  const b=box(W),c=Math.cos(yaw),s=Math.sin(yaw);
  b(x,y,z,3.844,2.017,.51,'#c6bfaa',yaw);
  W.box('metal',x,y+1.996,z,3.855,.049,.553,'#c8c1af',yaw,.29);
  for(const d of [-1,1])W.panel('locker',x+s*.258+d*.952*c,y+.032,z+c*.258-d*.952*s,1.895,1.887,yaw);
  const X=x-s*.208,Z=z-c*.208;
  b(X,y+2.483,Z,3.828,.551,.061,'#47545c',yaw);
  // Thin transom stiles can share the glass backing on the upper
  // unwalkable floors. Keep their projecting edges beside the walker.
  const near=y===0||y===14.4;
  for(let j=-3;j<=3;j++){
    const u=X+s*.035+.615*j*c,v=Z+c*.035-.615*j*s;
    if(near)b(u,y+2.487,v,.036,.543,.031,'#929592',yaw);
    else W.panel('plain',u,y+2.487,v,.036,.543,yaw,'#929592');
  }
  W.panel('plain',X+s*.039,y+2.844,Z+c*.039,3.828,.022,yaw,'#959c98');
  if(near){
    W.panel('plain',x+s*.26,y+.009,z+c*.26,3.818,.025,yaw,'#665745');
    for(const d of [-1,0,1])
      b(x+s*.277+d*.959*c,y+1.917,z+c*.277-d*.959*s,.012,.054,.017,'#928e83',yaw);
  }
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
    // The rounded end is visible above the slats at 03:33.7.
    const p=i=>W.V(-4.46+.14*Math.cos(i*pi/6),y+.39+.114*Math.sin(i*pi/6),z+u);
    for(let j=0;j<6;j++)W.beam('plain',p(j),p(j+1),.036,.034,'#241f24',true);
  }
  for(let i=0;i<5;i++)b(-4.66+.1*i,y+.398,z,.089,.042,1.589,i%2?'#854230':'#a05334');
}
function shrub(W,x,y,z,r,scale=1,white=false){
  W.plane('shade',x,y+.005,z,1.125*scale,1.078*scale);
  W.cyl('plain',x,y,z,.184*scale,.038,'#a99e8d',10,.239*scale,2);
  W.cyl('plain',x,y+.031,z,.155*scale,.341*scale,white?cream:'#894939',12,.235*scale,0);
  W.cyl('plain',x,y+.356*scale,z,.247*scale,.045,white?'#f9f7ed':'#9d5f41',12);
  const leaves=W.buf('plain');
  // The small terracotta pots in front of the display have upright,
  // strap-shaped leaves, unlike the round gallery foliage (03:34.30).
  if(scale<.6){
    for(let i=0;i<25;i++){
      const a=i*2.4,h=.223*r(),t=.828-h+r()*.194;
      const p=(u,v)=>[x+v*h*Math.sin(a)+u*Math.cos(a),y+.21+v*(t-.21),z+v*h*Math.cos(a)-u*Math.sin(a)];
      leaves.quad(p(0,0),p(-.043,.46),p(0,1),p(.043,.47),
        [Math.sin(a),.38,Math.cos(a)],uv(0,0,1,1),W.lin(i%2?'#396231':'#4f7e42'));
    }
    return;
  }
  if(!white){
    // The reverse angle at 14:40 shows the dark interior under a
    // clipped crown. Drooping tips break its outline beside the pots.
    W.cyl('plain',x,y+.393*scale,z,.212*scale,.012,'#382718',10,.212*scale,2);
    W.cyl('plain',x,y+.4*scale,z,.042*scale,.53*scale,'#60422e',6,.022*scale,0);
    // A dark inner mass keeps the bright wall from showing through
    // front-facing leaves when seen lengthwise along the gallery.
    W.cyl('plain',x,y+.573*scale,z,.212*scale,.49*scale,'#1c3c23',8,.355*scale,3);
    const count=scale>1?208:136;
    for(let i=0;i<count;i++){
      const a=i*2.4,sa=Math.sin(a),ca=Math.cos(a),v=r(),reach=.26+.22*r();
      const top=v>.72,h=top?reach*(1-v)/.28:reach;
      const base=top?1.068+.11*r():.638+.61*v;
      const drop=top?-.04+.19*r():.09+.16*r();
      const point=(u,t)=>[x+scale*((h+.148*t)*sa+u*ca),
        y+scale*(base+.077*t-(drop+.077)*t*t),z+scale*((h+.148*t)*ca-u*sa)];
      const shade=['#194229','#315b2b','#375e27','#204b2e','#416c35'][i%5];
      leaves.quad(point(0,-.37),point(-.066,.36),point(0,1),point(.066,.32),
        [sa*.8,.6,ca*.8],uv(0,0,1,1),W.lin(top&&i%3===0?'#648b3e':shade));
    }
    return;
  }
  for(let i=0;i<171;i++){
    const a=i*2.4,b=r()*pi*.829,h=(.237+.164*r())*Math.sin(b),s=.067*r();
    const p=(u,t)=>[x+scale*((h+.146*t)*Math.sin(a)+u*Math.cos(a)),
      y+scale*(.825+.394*Math.cos(b)+s+.147*t-.146*t*t),z+scale*((h+.146*t)*Math.cos(a)-u*Math.sin(a))];
    const col=W.lin(['#286039','#477938','#244d34','#245627'][i%4]);
    // Buf.orient already winds each blade towards its supplied normal.
    leaves.quad(p(0,-.77),p(-.084,0),p(0,1),p(.084,0),
      [0,.95,.24],uv(0,0,1,1),col);
  }
}

function lobby(W,r,onlyLobby=false){
  const b=box(W);
  b(0,0,10.46,4.68,3.39,.42,cream);
  b(0,0,10.685,4.682,1.035,.042,tan);
  b(0,.821,10.721,3.91,1.546,.119,'#685043');
  b(0,.893,10.786,3.775,1.404,.042,silver);
  W.panel('boards',0,.924,10.812,3.708,1.351,0,cream,uv(0,0,onlyLobby?.876:1,onlyLobby?1:.389));
  // The joint between panes runs behind the continuous metal lip.
  for(const h of [.868,2.313]){
    b(0,h,10.797,3.842,.024,.054,'#9d9186');
    W.panel('plain',0,h+.014,10.826,3.81,.006,0,'#eee4d2');
  }
  for(let k=-2;k<=2;k++)shrub(W,.68*k,0,11.194,r,.574);
  for(const d of [-1,1]){
    shrub(W,d*1.878,0,11.164,r,1.054,true);
    column(W,d*2.249,0,13.24,onlyLobby);
    const x=d*3.772;
    b(x,.123,12.602,.636,.287,2.165,'#2a2d34');
    b(x+d*.251,.387,12.602,.157,.55,2.192,'#212328');
    for(let j=-1;j<=1;j++)b(x,.412,12.602+j*.695,.578,.11,.668,'#35323b');
    for(const u of [-.986,.986]){
      b(x,.13,12.602+u,.624,.513,.079,'#32343d');
      for(const s of [-1,1])b(x+.273*s,.015,12.602+u,.029,.568,.034,silver);
      // Two bright horizontal rails on the outer face of each arm.
      for(const h of [.284,.577])b(x,h,12.602+u*1.045,.573,.021,.023,silver);
    }
    // Tall glazed cupboards flank the black seats at 03:34.67.
    b(d*4.166,0,12.602,.128,2.584,2.262,'#b8a68d');
    for(let j=-1;j<=1;j++)W.panel('plain',d*4.099,1.079,12.602+j*.713,.67,1.414,-d*pi/2,'#495456');
    b(d*4.141,0,13.714,.199,2.596,.137,'#c6b79e');
  }
  // The headings turn towards the door and the guidance office. The first
  // wrap starts a quarter turn before its letters.
  columnWraps(W,[[-2.249,13.24,-pi/2+.25],[2.249,13.24,pi/2+.15]]);
  // 03:34.72–87. A two-tone card on the right column, offset towards
  // the aisle. The line of small print is indistinct in both frames.
  W.panel('plain',2.143,1.646,13.567,.244,.148,-.31,'#b27374');
  W.panel('plain',2.141,1.658,13.572,.238,.072,-.31,'#f6cb72');
  W.panel('plain',2.137,1.67,13.576,.185,.012,-.31,'#633f3b');
  W.panel('plain',-2.334,2.997,13.573,.037,.03,-.25,'#4e4d48');
}
export function makeCisLobby(W){
  const r=random();
  paint(W,r,true);
  lobby(W,r,true);
}
function lifts(W,y,opening){
  const b=box(W);
  b(-5.632,y,-15.996,4.61,3.421,.118,cream);
  b(-5.632,y,-15.911,4.61,1.047,.075,tan);
  for(const x of liftCars){
    b(x,y,-15.81,1.308,2.43,.178,'#5d6261');
    W.panel('lift',x,y+.02,-15.712,1.222,2.347);
    // Recess the steel between two narrow satin returns.
    for(const s of [-1,1])b(x+s*.633,y,-15.697,.043,2.408,.082,silver);
    b(x,y+2.368,-15.697,1.31,.062,.082,'#bcbcb6');
    b(x,y+.01,-14.961,liftPadWidth,.009,.773,teal);
    W.plane('plain',x,y+.033,-14.66,1.346,.041,'#f1bf6c');
    for(const s of [-1,1])b(x+.106*s,y+.024,-14.94,.302,.008,.047,'#ffe0a1',-s*.51);
    W.panel('boards',x,y+2.54,-15.846,1.224,.337,0,cream,uv(y?.501:.001,.741,.497,.126));
  }
  // Two dark pictures flank the cars in the 03:32 pullback. Crop
  // abstract colour from the poster atlas without the invented titles.
  W.panel('boards',-7.59,y+1.54,-15.929,.184,.257,0,'#cebdcd',uv(.806,.419,.184,.19));
  W.panel('boards',-3.904,y+1.502,-15.929,.181,.294,0,'#8f9d98',uv(.206,.426,.184,.199));
  // Paired red car indicators and a corkboard immediately to their left.
  const controls=-5.605,cork=-5.995;
  b(controls,y+.978,-15.854,.248,.369,.063,silver);
  for(const d of [-1,1])print(W,controls+d*.124,y+1.4,-15.871,d<0?1:3,0,.215);
  for(const d of [-1,1]){
    W.panel('details',controls+d*.064,y+1.158,-15.815,.102,.154,0,'#ffffff',uv(y?.737:.606,.677,.119,.313));
    b(controls+d*.051,y+1.048,-15.814,.032,.032,.024,'#464d53');
  }
  // Two blue sheets hang below the cork. Colours and arrangement
  // follow the pullback, the contents and pin positions are inferred.
  b(cork,y+1.134,-15.867,.342,.658,.042,'#834e32');
  for(const [x,t,w,h,c] of [[-.077,1.48,.152,.243,cream],[.083,1.691,.126,.058,'#efd976'],
    [-.077,1.191,.132,.226,'#e6e8f0'],[.077,1.183,.145,.18,'#edbfba'],
    [-.078,1.009,.14,.157,'#91cef0'],[.079,1.018,.141,.164,'#7bbce5']]){
    W.panel('plain',cork+x,y+t,-15.837,w,h,0,c);
    W.panel('plain',cork+x,y+t+h-.019,-15.833,.019,.014,0,'#bd4540');
    if(t<1.1)for(let i=0;i<3;i++)
      W.panel('plain',cork+x,y+t+.04+i*.028,-15.833,.101,.008,0,'#446596');
  }
  b(-3.68,y,-14.696,.18,3.4,2.526,cream);
  b(-3.68,y,-14.696,.191,1.035,2.526,tan);
  b(-3.787,y+.965,-14.841,.11,1.264,1.789,'#c49c59');
  W.panel('plain',-3.846,y+1.004,-14.841,1.71,1.184,-pi/2,'#242325');
  for(let k=0;k<4;k++)print(W,-3.851,y+1.28,-15.465+k*.416,k,-pi/2,.359);
  if(!opening){
    door(W,-7.735,y,-14.154);
    print(W,-7.693,y+1.273,-12.86,2,pi/2,.614);
  }
  print(W,-7.693,y+1.273,-11.81,4,pi/2,.614);
  W.box('glow',-7.665,y+2.449,opening?-13.22:-14.154,.117,.153,.41,'#2bb773');
  b(-3.836,y+.037,-13.389,.224,1.799,.842,silver);
  W.panel('boards',-3.951,y+1.261,-13.389,.809,.175,-pi/2,cream,uv(0,.885,1,.114));
  for(const z of [-13.893,-13.75])b(-3.807,y+1.571,z,.069,.125,.092,'#b42625');
  W.panel('details',-3.774,y+2.304,-13.819,.214,.309,-pi/2,'#ffffff',uv(.866,.677,.131,.313));
  door(W,-3.237,y,-13.166,0);
}
function gallery(W,r,n,connected){
  const b=box(W),y=3.6*n,active=n===0||n===4;
  const floor=(x,z,w,d)=>{
    b(x,y-.281,z,w,.28,d,'#a7a8a4');
    W.plane('stone',x,y,z,w,d,active?'#ffffff':'#afa89f');
  };
  floor(-1.899,-11.722,11.78,3.444);
  floor(-5.763,-14.723,4.05,2.584);
  floor(-1.899,13.522,11.78,7.044);
  for(let k=0;k<4;k++)floor(-5.894,-7.5+k*5,3.789,5.001);
  const open=connected&&active;
  const wall=(a,c)=>{
    b(-7.812,y,(a+c)/2,.157,3.609,c-a,cream);
    b(-7.734,y,(a+c)/2,.03,1.031,c-a,tan);
  };
  if(open){
    wall(-17.0485,n?-14.08:-4.3);
    wall(n?-12.36:4.3,17.0485);
    if(n)b(-7.812,y+2.36,-13.22,.157,1.249,1.72,cream);
  }else wall(-17.0485,17.0485);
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
  }
  b(-1.909,y,16.988,11.817,3.6,.141,cream);
  if(!n&&connected){
    b(0,.839,16.88,5.08,2.015,.086,silver);
    for(let k=-2;k<=2;k++)W.panel('sash',k,.899,16.829,.986,1.895,pi,cream);
  }
  if(active){
    lifts(W,y,open&&n);
    for(const z of [-7.39,6.918])bench(W,y,z);
    for(const z of [-2.946,2.638])shrub(W,-4.762,y,z,r,1.089);
  }
  if(active&&(n||!connected)){
    // A folded umbrella leans against the end panel at 03:33.
    const stick='#191925';
    b(-7.236,y,-.121,.022,.856,.022,stick);
    W.cyl('plain',-7.236,y+.089,-.121,.021,.503,'#11243c',9,.142,0);
    W.cyl('plain',-7.236,y+.592,-.121,.142,.083,'#1d2e44',9,.038,2);
    W.cyl('plain',-7.236,y+.426,-.121,.108,.049,stick,9,.12,0);
    for(let j=0;j<9;j++){
      const a=j*2*pi/9;
      W.beam('plain',W.V(-7.236+.109*Math.cos(a),y+.478,-.121+.109*Math.sin(a)),
        W.V(-7.236+.145*Math.cos(a),y+.588,-.121+.145*Math.sin(a)),.019,.016,j%2?'#314459':'#233147',true);
    }
    for(let j=0;j<9;j++){
      const p=k=>W.V(-7.17-.066*Math.cos(k*pi/9),y+.858+.077*Math.sin(k*pi/9),-.121);
      W.beam('plain',p(j),p(j+1),.026,.026,'#151929');
    }
  }else if(!active){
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
  for(const z of open&&!n?[-7.044,10.497]:[-7.044,-2.22,4.339,10.497]){
    lockers(W,-7.418,y,z);
    if(active)print(W,-7.692,y+1.15,z+2.317,Math.floor(z+9)%5,pi/2,.523);
  }
  for(const z of open&&!n?[-9.314,7.109]:[-9.314,.933,7.109]){
    if(active)column(W,-7.462,y,z);
    else W.cyl('plain',-7.462,y,z,.342,3.337,cream,10,.342,0);
  }
  if(n||!connected)door(W,-7.666,y,1.777);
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
      // Clipped leaves cover both long sides, darker in the narrow gaps.
      for(const k of [-1,1]){
        const outer=x===-3.34&&k<0;
        if(w>d)W.panel('leaf',X,.278,z+k*(d/2+.002),w/count,h-.005,k>0?0:pi,'#9db58c');
        else W.panel('leaf',x+k*(w/2+.002),.278,Z,d/count,h-.005,k*pi/2,outer?'#bbcea9':'#9db58c');
      }
      // New shoots stand just clear of the clipped top, thickest along
      // its two edges, and lean outwards.
      const span=(w>d?w:d)/count,half=(w>d?d:w)/2;
      for(let j=0;j<10;j++){
        const e=(j%2?1:-1)*(1-.55*r()*r()),across=e*(half-.02),along=(r()-.5)*span;
        const q=w>d?X+along:x+across,t=w>d?z+across:Z+along,a=r()*2*pi;
        const L=.075+.05*r(),c=Math.cos(a)*.021,f=Math.sin(a)*.021,out=e*.05,up=.255+h;
        const lx=(w>d?0:out)-f*1.6,lz=(w>d?out:0)+c*1.6;
        W.buf('plain').quad([q,up,t],[q+c+lx*.5,up+L*.55,t+f+lz*.5],[q+lx,up+L,t+lz],
          [q-c+lx*.5,up+L*.55,t-f+lz*.5],[-f*20,.8,c*20],uv(0,0,1,1),W.lin(['#4c863b','#5d9443','#7aa652'][j%3]));
      }
    }
  }
}
function random(){
  let seed=211;
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export function makeWell(W,connected=false){
  const r=random();
  paint(W,r);
  for(let i=0;i<6;i++)gallery(W,r,i,connected);
  if(!connected)lobby(W,r);
  garden(W,r);
  W.box('plain',-5.888,21.261,.4,3.86,.355,33.398,cream);
  for(const d of [-1,1])W.box('plain',0,21.261,d*13.52,8.03,.355,7.033,cream);
}
