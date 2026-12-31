import {threshold} from './school-threshold.js';
import {galleryWindows,stepX,windowStep} from './school-reading-windows.js';
// Upper Elementary, in metres relative to the silver entrance. The room
// order and two branches are a fit to the building outline. Photographs
// identify the furnishings, not a floor plan. See docs/school-reading.md.
export const readingDoors=[
  {id:'stacks',x:-9,z:-10.36,h:0},
  {id:'robotics',x:9.73,z:-10.36,h:0},
  {id:'calligraphy',x:20,z:-23.2,h:0},
  {id:'computers',x:-20.24,z:-10.36,h:0}
];
export const hallMouth=-6.91;
export function inReadingHall(x,z){
  return Math.abs(x)>=2.34&&x> -22.41&&x<21.54&&z<=-6-(x>stepX?windowStep:0)&&
    (z>=-10.36||x>=18.46&&z>=-23.2);
}

const ivory='#f3f0e7',silver='#abafab';
// Ink studies for the approach to 孟丽红国学馆. Eight small vertical
// pictures occupy the bottom strip of the same noticeboard texture.
function paintings(g,rand){
  const oval=(x,y,a,b,t,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fill();
  };
  for(let j=0;j<8;j++){
    g.save();g.translate(j*96,384);
    g.beginPath();g.rect(0,0,96,192);g.clip();
    const sky=g.createLinearGradient(0,0,0,192);
    sky.addColorStop(0,j%3?'#e1cead':'#d5dac6');sky.addColorStop(.57,'#fff6e0');sky.addColorStop(1,'#ddd3b4');
    g.fillStyle=sky;g.fillRect(0,0,96,192);
    if(j%2){g.translate(96,0);g.scale(-1,1)}
    oval(68,33+26*rand(),11,11,0,'#da664f99');
    for(let k=0;k<4;k++){
      const u=rand()*92;
      g.fillStyle=['#88989656','#748b8a66','#5873799c','#314d549e'][k];
      g.beginPath();g.moveTo(0,168);
      for(let x=0;x<=96;x+=2){
        const h=70*Math.exp(-(((x-u)/19)**2));
        g.lineTo(x,106+18*k-h*(.62+rand()*.18)-6*Math.sin(.112*x+k));
      }
      g.lineTo(96,166);g.fill();
    }
    for(let n=0;n<28;n++)oval(rand()*96,168+rand()*24,rand()*20,.42,0,'#54747d72');
    g.lineCap='round';g.strokeStyle='#473b34';
    if(j%3===0){
      for(let i=0;i<5;i++){
        const x=20+54*rand(),y=36+58*rand();
        g.lineWidth=1.18;g.beginPath();g.moveTo(x-6,y-2);g.lineTo(x,y+1);g.lineTo(x+5,y-3);g.stroke();
      }
    }else{
      let x=0,y=166;
      for(let i=0;i<9;i++){
        const a=rand()*14-4,v=rand()*11+8;
        g.lineWidth=5.8-i*.56;g.beginPath();g.moveTo(x,y);x+=a;y-=v;g.lineTo(x,y);g.stroke();
        const c=j%3===1?'#b4342ecf':'#2a5b46af';
        for(let k=0;k<6;k++){
          const t=rand()*6;
          oval(x+Math.sin(t)*8,y+Math.cos(t)*8,2.8,j%3===1?3.7:9.6,-t,c);
        }
      }
    }
    g.fillStyle='#bb3929';g.fillRect(78,152,8,11);
    g.fillStyle='#f5ddb8';g.fillRect(81,153,1,8);g.fillRect(79,157,6,1);
    g.restore();
  }
}

function gallery({box,panel}){
  for(let j=0;j<8;j++){
    const s=j%2?1:-1,end=j>5;
    const x=end?(s<0?-22.29:21.42):20+s*1.419;
    const z=end?-7.94:-12.71-3.61*(j>>1);
    const a=-s*Math.PI/2;
    const frame=(v,y,w,h,d,c)=>box('plain',x-s*v,y,z,d,h,w,c);
    frame(0,.723,1.01,1.86,.076,'#44332a');
    frame(.044,.767,.92,1.77,.017,'#ae8d52');
    frame(.055,.782,.89,1.739,.012,'#f2ead5');
    const u=(j*96+1)/768,v=u+94/768;
    panel('projects',x-s*.064,.932,z,.719,1.433,a,ivory,[[u,.252],[v,.252],[v,.498],[u,.498]]);
    frame(.013,.599,.307,.083,.024,'#ae8d52');
    frame(.033,.644,.236,.009,.019,'#473933');
  }
  for(const s of [-1,1]){
    box('plain',20+s*.825,3.154,-16.45,.055,.122,11.42,'#958775');
    for(let i=0;i<3;i++){
      const z=-12.71-i*3.61;
      box('metal',20+s*.84,3.036,z,.103,.189,.117,'#645651',0,0,.37*s);
      box('glow',20+s*.878,3.025,z,.101,.018,.119,'#ffefbd',0,0,.37*s);
    }
  }
}

// October 2024 parent orientation in UE105 and the lit invention
// cabinet at 00:23–25 in 祈福新邨's March 2026 film.
function notices(g){
  g.save();g.translate(0,576);
  g.fillStyle='#fff6ce';g.fillRect(0,0,768,192);
  g.fillStyle='#fffdf1';g.fillRect(3,3,378,186);
  g.fillStyle='#244b63';g.font='bold 24px sans-serif';
  g.fillText('家长会   Parent Orientation',192,37);
  g.fillStyle='#875549';g.font='bold 34px Georgia, serif';
  g.fillText('Reading   阅读',192,82);
  g.fillStyle='#244b63';g.font='bold 18px sans-serif';
  g.fillText('UE105 Lecture Theater   ·   2024.10',192,118);
  for(let i=0;i<30;i++){
    const h=31+19*Math.sin(i*2.08)**2,x=6+i*12.5;
    g.fillStyle=['#ce5a44','#56a88f','#ebb444','#6694bf','#de728e'][i%5];
    g.fillRect(x,187-h,11,h);
    g.fillStyle='#ffebba';g.fillRect(x+2,190-h,7,3);g.fillRect(x+3,178,5,6);
  }
  // The pan at 00:22–24 separates the open cases from the certificates.
  // Pack the upright lids below the paper so both surfaces can move
  // apart in perspective without a new texture.
  for(let i=0;i<4;i++){
    const x=384+96*i;
    g.fillStyle=i?'#449644':'#bd5b77';g.fillRect(x+5,5,86,115);
    g.fillStyle=i%2?'#fffafa':'#fff0be';g.fillRect(x+11,6,74,113);
    g.fillStyle='#ae5630';g.font='bold 8px sans-serif';g.fillText(i%2?'AWARD':'INVENTION',x+48,18);
    g.fillStyle='#786a60';
    for(let k=0;k<14;k++)g.fillRect(x+15,23+k*5,45+17*Math.sin(k*5),k%4?1:1.9);
    g.save();g.translate(x+72,86);g.rotate(i%2?.046:-.059);
    g.fillStyle='#47352542';g.fillRect(-23,-29,44,63);
    g.fillStyle='#fffbef';g.fillRect(-22,-31,44,63);
    g.fillStyle='#435990';g.fillRect(-15,-26,30,2);
    g.fillStyle='#af4332';g.fillRect(-6,-19,12,3);
    g.fillStyle='#4e5151';
    for(const j of [-19,19])for(const k of [-28,29])g.fillRect(j-1,k-1,2.5,2.5);
    for(let k=0;k<9;k++)g.fillRect(-16,-12+k*4,30-k%3*3,1);
    g.restore();

    // Lower gold disc inside a much larger clear capsule. The star ring
    // and folded striped neckband are visible on the left at 00:23.
    const u=x+25,star=i===0;
    g.fillStyle='#251722';g.fillRect(x,124,50,68);
    const disc=(r,y,c)=>{
      g.beginPath();g.fillStyle=c;g.arc(u,y,r,0,2*Math.PI);g.fill();
    };
    const rim=g.createLinearGradient(x,139,x+46,169);
    for(const [t,c] of [[0,'#958d89'],[.3,'#fff7e1'],[.55,'#796c65'],[1,'#eee6ed']])rim.addColorStop(t,c);
    g.fillStyle='#b4a497';g.fillRect(u-5,130,10,7);
    disc(23,157,rim);disc(21,157,star?'#821f20':i===1?'#334568':'#382f30');
    if(star)for(let j=-2;j<=2;j++){
      g.fillStyle=j%2?'#f2be4a':'#bc3127';g.fillRect(u+j*5-2,141,5,8);
    }
    const y=star?161:165;
    disc(13,y,'#ba792f');disc(12,y,'#ffdc87');disc(10,y,'#e4ab47');
    g.fillStyle='#8e5528';g.font='bold 10px serif';g.fillText('★',u,y+3);
    if(star)for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      g.fillRect(u+8*Math.cos(a)-1,y+8*Math.sin(a)-1,2,2);
    }
  }
  g.restore();
}

function cabinet({box,panel,plane,buf,lin}){
  const block=(x,y,z,w,h,d,c)=>box('plain',x,y,z,w,h,d,c);
  block(-4.71,1.063,-10.008,1.89,.97,.1,'#8f613f');
  panel('projects',-4.71,1.095,-9.95,1.824,.906,0,ivory,[[0,0],[.5,0],[.5,.249],[0,.249]]);
  block(5.15,.727,-9.996,2.61,1.35,.115,'#a47646');
  panel('projects',5.15,.794,-9.93,2.49,1.228,0,ivory,[[.501,.091],[.999,.091],[.999,.249],[.501,.249]]);
  for(const s of [-1,1]){
    block(5.15+1.274*s,.745,-9.849,.064,1.306,.331,'#d5b080');
    block(5.15,s<0?.714:2.018,-9.85,2.63,.068,.381,'#86583f');
  }
  plane('glow',5.15,.784,-9.804,2.48,.275,'#fff6da');
  box('glow',5.15,2,-9.764,2.46,.02,.072,'#fff0b4');
  for(let i=0;i<4;i++){
    // Case spacing and cabinet location beside robotics are inferred.
    const x=4.09+i*.6225,u=384+96*i;
    const lid=[[2,3],[48,3],[48,65],[2,65]].map(([s,t])=>[(u+s)/768,t/768]);
    block(x,.783,-9.835,.303,.045,.211,'#831f1b');
    plane('plain',x,.83,-9.822,.272,.166,'#321e25');
    block(x,.828,-9.89,.303,.372,.039,i?'#9e2520':'#571921');
    panel('projects',x,.833,-9.868,.278,.35,0,ivory,lid);
    // The coloured band rises off the illuminated shelf and doubles
    // back behind the medal. Share the two edge vertices at each fold.
    const band=buf('glow'),h=i%2?.116:.085;
    const folds=[
      [.13,.30,-.07,'#9d1932'],[.18,.168,.01,'#e44122'],[.22,.02,.05,'#f69421'],
      [.31,.00,.06,'#d73928'],[.395,.022,.04,'#8d1751'],[.417,h,0,'#224297'],
      [.37,h+.038,-.04,'#077d65'],[.27,.065,-.06,'#bea920'],[.14,.043,-.07,'#b92c31']
    ];
    for(const [j,[a,b,c,colour]] of folds.entries()){
      const k=band.nv;
      for(const dy of [0,.036])band.v(x+a,.785+b+dy,-9.805+c,0,0,1,0,0,...lin(colour));
      if(j)band.tri(k-2,k,k+1,k-2,k+1,k-1);
    }
  }
}

function exhibits({art,box,panel,compact}){
  // Blue cards at the flagpole, 2021 and 2026 Reading Month. One atlas
  // includes both numerals and children's landscape and writing sheets.
  const size=compact?640:768;
  art('projects',size,size,g=>{
    g.scale(size/768,size/768);
    g.fillStyle='#497451';g.fillRect(0,0,768,384);
    g.textAlign='center';
    let n=3493;
    const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<2;i++){
      const top=i*192;
      g.fillStyle='#ba8756';g.fillRect(0,top,768,192);
      g.fillStyle=i?'#274e6d':'#2f654a';g.fillRect(4,top+4,760,184);
      g.fillStyle='#fff0b8';g.font='bold 20px sans-serif';
      g.fillText((i?'2026':'2021')+'     英文读书月     ·     Minutes read',198,top+39,345);
      g.fillText(i?'Book Reports':'Painting   &   Writing',570,top+32);
      for(const [j,c] of [...(i?'1350687':'1374123')].entries()){
        g.save();g.translate(53+j*48,top+94+5*Math.sin(j*4));g.rotate(.056*Math.sin(j*3.5));
        g.fillStyle='#0b2437';g.fillRect(-20,-30,45,69);
        g.fillStyle=j%2?'#468ada':'#5489d1';g.fillRect(-22,-34,44,69);
        g.font='bold 57px Georgia,serif';g.fillStyle='#bf3135';g.fillText(c,0,18);
        g.restore();
      }
      for(let j=0;j<5;j++)for(let k=0;k<2;k++){
        g.save();g.translate(423+j*73,top+76+k*69);g.rotate(.105*rand()-.052);
        g.fillStyle=['#f5ecca','#e8f4ef','#ffe9d8'][j%3];g.fillRect(-33,-31,66,62);
        g.fillStyle='#bc5045';g.fillRect(-13,-27,26,3);
        g.fillStyle='#c0dfee';g.fillRect(-29,-20,58,24);
        for(let m=0;m<7;m++){
          g.fillStyle=m%2?'#6ea588':'#89b968';g.beginPath();
          g.arc(m*8-24,3,rand()*8+3,Math.PI,2*Math.PI);g.fill();
        }
        g.fillStyle='#efac49';g.beginPath();g.arc(rand()*38-20,-13,4,0,Math.PI*2);g.fill();
        g.fillStyle='#938575';
        for(let t=0;t<4;t++)g.fillRect(-29,9+t*5,32+rand()*24,1.5);
        g.fillStyle='#cf6437';g.fillRect(-2,-32,4,5);g.restore();
      }
    }
    paintings(g,rand);
    notices(g);
  },true);
  for(const [i,x] of [-15.18,14.62].entries()){
    box('plain',x,.918,-10.019,4.54,1.186,.062,'#885b36');
    const v=(3-i)/4;
    panel('projects',x,.955,-9.981,4.47,1.116,0,ivory,[[0,v],[1,v],[1,v+.25],[0,v+.25]]);
    box('plain',x,.9,-9.98,4.59,.065,.14,'#cc985e');
  }
}

export function readingHall(W){
  const {box}=W;
  const b=(...a)=>box('plain',...a);
  const wall=(x,z,w,d)=>{
    b(x,0,z,w,3.34,d,ivory);
    b(x,0,z,w+.021,.151,d+.021,'#b2a692');
  };
  // Ceramic square tile joints and suspended fluorescent troughs.
  function run(a,c,near,far){
    const w=c-a,x=(c+a)/2,z=(near+far)/2,d=near-far;
    b(x,-.131,z,w,.131,d,'#dcd5c6');
    b(x,3.269,z,w,.112,d,ivory);
    for(let i=Math.ceil(a/.665);i*.665<c;i++)
      W.plane('plain',i*.665,.002,z,.009,d,'#acaa9d');
    for(let j=Math.ceil((far+.125)/.65);j*.65-.125<near;j++)
      W.plane('plain',x,.002,-.125+j*.65,w,.009,'#acaa9d');
    const count=Math.round(Math.max(w,d)/3.6);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,u=w>d?a+t*w:x,v=w>d?z:far+t*d;
      b(u,3.177,v,1.42,.088,.316,silver);
      for(const s of [-1,1])box('glow',u,3.143,v+s*.074,1.317,.043,.054,'#fffce7');
    }
  }
  run(-22.41,-2.34,-6,-10.36);
  run(2.34,stepX,-6,-10.36);
  run(stepX,21.54,-6-windowStep,-10.36);
  run(18.46,21.54,-10.36,-23.2);
  wall(-22.415,-8.18,.143,4.46);
  wall(21.541,-14.6-windowStep/2,.143,17.22-windowStep);
  wall(18.453,-16.68,.143,12.99);
  for(const [a,c] of [[-22.41,-21.12],[-19.36,-9.88],[-8.12,-2.36],[2.36,8.85],[10.61,18.46]])
    wall((a+c)/2,-10.114,c-a,.118);
  for(const s of [-1,1])wall(20+1.27*s,-22.954,.54,.118);
  galleryWindows(W);
  // A run of recessed gridded lights, as seen in the night passage.
  for(const [a,c] of [[-22.41,-2.4],[2.4,21.54]]){
    const w=c-a,x=(c+a)/2;
    if(a<0)wall(x,-5.967,w,.122);
    else{
      wall((a+stepX)/2,-5.967,stepX-a,.122);
      wall(stepX,-5.967-windowStep/2,.122,windowStep);
      wall((c+stepX)/2,-5.967-windowStep,c-stepX,.122);
    }
    const n=5;
    for(let j=0;j<n;j++){
      const pitch=w/n,u=a+pitch*(j+.5),v=u>stepX?-windowStep:0;
      for(let t=-2;t<=2;t++)b(u+t*(pitch-.58)/4,1.003,v-6.071,.051,1.89,.057,silver);
      for(const h of [1.005,2.292,2.855])b(u,h,v-6.076,pitch-.519,.055,.07,silver);
      b(u,.933,v-6.123,pitch-.441,.084,v?.149:.257,'#c8baab');
    }
  }
  for(const d of readingDoors)threshold(W,d);
  exhibits(W);
  cabinet(W);
  gallery(W);
}
