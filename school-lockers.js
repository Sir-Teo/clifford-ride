// International graduation film, 09:05–09:07 and 09:59–10:06.
// One gallery bay beside 510 stands in for the filmed locker corridor.
import {pi,pearl,steel,ink} from './school-fittings.js';

const yaw=-pi/2;
const crop=(x,y,w,h)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/512,1-v/512]);

// Original basketball and dance prints echo the two contrasting sheets.
// Use the remainder of the same texture for number slips, tile and wear.
function prints(g){
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function arc(x,y,r,a,b,c,w){
    g.beginPath();g.arc(x,y,r,a,b);
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  const dark='#1a1923',gold='#ffca33';
  rect(0,0,198,308,gold);
  rect(202,0,198,308,dark);
  for(let i=0;i<14;i++)rect(8,99+i*15,182,4,'#d7941f');
  arc(99,140,80,0,2*pi,dark);
  arc(99,140,74,0,2*pi,'#eb5733');
  for(const s of [-1,1])arc(99+s*100,140,68,s===1?pi-.84:-.84,s===1?pi+.84:.84,dark,6);
  rect(96,64,6,152,dark);rect(24,137,151,6,dark);
  arc(319,55,33,0,2*pi,gold);
  for(let i=0;i<135;i++){
    const a=i/135;
    arc(299+52*Math.sin(7.3*a)-36*a,85+150*a,13-11*a,0,2*pi,'#fb846e');
    arc(310-36*Math.sin(8.4*a)+52*a,77+156*a,8-6*a,0,2*pi,'#ffe4cd');
  }
  g.font='bold 35px sans-serif';g.fillStyle=dark;g.textAlign='center';
  g.fillText('HOOPS',99,282);g.fillStyle=pearl;g.fillText('DANCE',301,282);
  rect(404,0,108,384,pearl);
  g.fillStyle=ink;g.font='bold 28px sans-serif';
  for(let i=0;i<12;i++)g.fillText(String(534+i),458,26+i*32);
  // The film at 11:40 resolves the square ochre tiles and light grout.
  rect(0,312,241,200,'#ebddc8');
  for(let j=0;j<20;j++)for(let i=0;i<24;i++){
    const k=i+24*j,v=Math.round(8*Math.sin(127*k)+5*Math.sin(43*k));
    rect(i*10+.6,312+j*10+.6,8.8,8.8,k%179===68?'#e3d6bf':'rgb('+(179+v)+' '+(146+v)+' '+(105+v)+')');
  }
  rect(244,312,156,200,'#c0c6c9');
  g.fillStyle='#a13834';g.font='bold 31px sans-serif';
  g.fillText('消 火 栓',322,377);g.fillText('灭 火 器',322,485);
  g.font='bold 18px sans-serif';g.fillText('119',322,405);
  rect(402,390,110,122,'#d8d3bb');
  for(let i=0;i<86;i++){
    const x=403+Math.floor(99*Math.abs(Math.sin(11*i))),y=394+i%3*41+Math.floor(21*Math.sin(i)**2);
    rect(x,y,2+i%9,1+i%7,i%4?'#764834':'#a68662');
  }
}

function column(W,z){
  const x=4.307,r=.312;
  // The raised tile rim encloses the lower cap.
  W.cyl('plain',x,.852,z,r,2.426,pearl,40,r,2);
  W.cyl('plain',x,.838,z,r+.009,.02,'#dfccb4',40);
  // One pair of tiles per facet. The back half is embedded in the wall.
  for(let i=-6;i<6;i++){
    const a=yaw+(i+.5)*pi/10;
    W.panel('lockerSheet',x+r*Math.sin(a),0,z+r*Math.cos(a),2*r*Math.tan(pi/20),.839,a,pearl,
      crop(120+i*20,313,20,198));
  }
}

function lockers(W){
  const {box,panel}=W;
  const m=(...p)=>box('metal',...p);
  const f=(z,y,w,h,c,d=.002)=>panel('plain',3.907-d,y,z,w,h,yaw,c);
  const enamel='#dad5be',shadow='#645d50',pitch=.316;
  for(let k=0;k<4;k++){
    const z=14.36+(k*3+1.5)*pitch;
    m(4.149,.019,z,.446,1.865,.921,shadow);
    m(4.147,0,z,.47,.076,.943,enamel);
    panel('lockerSheet',3.91,.021,z,.937,.041,yaw,pearl,crop(405,392+k%3*41,104,34));
    // The shallow hood rises towards the wall. Fill its exposed end
    // triangles with the same sheet-metal finish.
    m(4.144,1.912,z,.501,.054,.944,'#c4bea7',0,0,.34);
    for(const s of [-1,1]){
      const b=W.buf('metal'),start=b.nv,col=W.lin(enamel);
      for(const [u,v] of [[3.911,1.849],[4.376,1.849],[4.376,2.019]])
        b.v(u,v,z+.47*s,0,0,s,0,0,...col);
      b.tri(start,start+(s>0?1:2),start+(s>0?2:1));
      m(4.144,.066,z+.465*s,.46,1.788,.012,enamel);
    }
    for(let j=0;j<3;j++){
      const u=z+(j-1)*pitch,i=k*3+j;
      m(3.922,.079,u,.03,1.77,.308,i%5?'#e6e0c9':'#dfdac3');
      panel('lockerSheet',3.905,1.749,u,.083,.035,yaw,pearl,crop(422,32*i,72,32));
      // Folded vent slits, recessed finger pull and locking plate.
      for(let q=0;q<4;q++){
        f(u,.152+q*.018,.072,.005,'#a59f89');
        f(u,.157+q*.018,.076,.005,pearl);
      }
      const l=u-.091;
      f(l,.997,.051,.123,pearl);
      f(l,.999,.035,.116,'#85806e',.004);
      f(l+.006,1.002,.021,.107,'#b5b39d',.006);
      f(l+.01,.869,.107,.109,shadow);
      f(l+.007,.869,.102,.104,'#c7c1a9',.004);
      m(3.887,.922,l,.039,.019,.028,steel);
      m(3.864,.921,l,.01,.019,.019,shadow);
      if(i%4===2||!i){
        for(const s of [-1,1])m(3.863,.894,l+s*.012,.006,.037,.005,steel);
        m(3.863,.929,l,.006,.005,.028,steel);
        m(3.862,.868,l,.019,.035,.041,i%3?'#cca047':steel);
        f(l,.879,.006,.007,ink,.056);
      }
      // 14:57, the enamel chip on 540 angles up from the left seam.
      if(i===6){
        const b=W.buf('plain'),v=b.nv,c=W.lin('#563f32');
        for(const [a,h] of [[-.14,1.25],[-.119,1.26],[-.115,1.296],[-.137,1.272]])
          b.v(3.905,h,u+a,-1,0,0,0,0,...c);
        b.tri(v,v+1,v+2,v,v+2,v+3);
      }
      if(i===2||i===11){
        f(u+.137,.46+.07*i,.009,.019,shadow);
        f(u+.13,.458+.07*i,.009,.008,'#825443');
      }
    }
  }
}

function seating(W){
  const {box,beam,V}=W;
  const rod=(a,b,w=.022,c=steel)=>beam('metal',V(...a),V(...b),w,w,c);
  // A grey cantilever school chair beside a blue upholstered visitor chair.
  for(const [i,z] of [12.46,13.269].entries()){
    const c=i?'#293669':'#bcbdb7';
    box('plain',3.981,.404,z,.413,i?.065:.034,.425,c);
    box('plain',4.179,.557,z,.042,.226,.444,c,0,0,-.13);
    for(const s of [-1,1]){
      const u=z+s*.178;
      if(i)for(const a of [-1,1])rod([3.98+a*.24,.015,u+s*.05],[3.98+a*.113,.413,u]);
      else{
        rod([3.959,.024,u],[3.959,.411,u],.04);
        rod([3.753,.023,u],[4.176,.023,u],.042);
        for(const a of [-1,1])box('plain',3.963+a*.2,.004,u,.04,.044,.048,ink);
        for(let j=0;j<4;j++)box('plain',3.936,.157+.038*j,u,.006,.013,.012,ink);
      }
      rod([3.821,.387,u],[4.164,.387,u]);
      rod([4.158,.382,u],[4.219,.759,u]);
      if(!i)for(const y of [.595,.716])box('metal',4.144+.13*(y-.595),y,u,.009,.014,.014,ink);
    }
    const t=z-.008;
    box('plain',4.378,1.116,t,.049,.826,.551,pearl);
    W.panel('lockerSheet',4.35,1.124,t,.541,.813,yaw,pearl,crop(i*202+2,2,194,304));
  }
  // Recessed, illuminated direction marker between the chairs.
  box('plain',4.338,.477,12.856,.045,.132,.319,ink);
  const green='#4ced8b';
  box('glow',4.312,.539,12.802,.009,.014,.124,green);
  for(const s of [-1,1])box('glow',4.312,.539+.019*s,12.759,.009,.014,.063,green,0,-s*.75);
  for(const dz of [-.029,.029])box('glow',4.313,.51,12.951+dz,.009,.068,.012,green);
  box('glow',4.313,.572,12.951,.009,.012,.067,green);
  // The montage also shows a red-brown slatted bench opposite a cupboard.
  for(let i=0;i<6;i++)box('plain',3.891+i*.074,.407,19.355,.067,.045,1.713,i%2?'#9b4830':'#ac5b35');
  for(const u of [18.733,19.977]){
    rod([3.873,.386,u],[4.293,.386,u],.044,ink);
    for(const x of [3.919,4.215])rod([x,.014,u],[x,.386,u],.044,ink);
  }
}

// The nine-way montage at 09:59 cuts between these fittings. Leave
// the cupboard accessible at the end of the bench next to the column.
function benchEnd(W){
  const {box,beam,V,cyl}=W,z=20.759;
  const m=(...p)=>box('metal',...p);
  const red='#a1392b',frame='#757a82';
  cyl('metal',4.267,0,20.34,.06,3.279,red,16);
  for(const y of [.094,.753,1.508,2.576])cyl('metal',4.267,y,20.34,.073,.054,red,16);
  m(4.267,.841,20.395,.101,.101,.131,red);
  m(4.315,.132,z,.173,1.415,.608,frame);
  for(const s of [-1,1])m(4.23,.149,z+s*.146,.021,1.38,.285,steel);
  for(const [y,h,v,d] of [[.158,.485,439,71],[.667,.855,313,120]]){
    W.panel('lockerSheet',4.216,y,z,.566,h,yaw,pearl,crop(246,v,151,d));
    m(4.201,y+h*.46,z+.264,.038,.084,.018,frame);
  }
  m(4.367,1.86,z,.072,.135,.143,red);
  W.box('glow',4.327,1.892,z,.012,.058,.077,'#eb6150');
  // Colour study over the bench, made from concentric rings of paper.
  const b=W.buf('plain'),tones=['#a52d3c','#facd2b','#42838d','#40599b','#ea7045','#69284f'].map(W.lin);
  for(let j=0;j<6;j++)for(let i=0;i<7*(j+1);i++){
    const k=b.nv,a=2*pi/(7*(j+1)),t=i*a+j*.628;
    for(const [r,u] of [[j,t],[j+1,t],[j+1,t+a],[j,t+a]])
      b.v(4.338-.002*j,1.632+.067*r*Math.sin(u),19.37+.067*r*Math.cos(u),-1,0,0,0,0,...tones[(i*5+j*3)%6]);
    b.tri(k,k+1,k+2);
    if(j)b.tri(k,k+2,k+3);
  }
  // Small unmarked rucksack on the slats, with a front pocket,
  // contrasting zip, grab loop and a folded shoulder strap.
  const u=19.884,dark='#304052';
  box('plain',4.094,.452,u,.194,.317,.302,dark);
  for(let i=0;i<6;i++)box('plain',4.094,.769+i*.016,u,.19-i*.008,.016,.298-i*i*.006,dark);
  box('plain',3.959,.478,u,.082,.164,.264,'#647783');
  m(3.915,.601,u,.011,.012,.257,steel);
  m(3.91,.568,u+.091,.011,.039,.012,steel);
  for(let i=0;i<9;i++){
    const p=t=>V(4.092,.846+.061*Math.sin(t),u+.065*Math.cos(t));
    beam('plain',p(i*pi/9),p((i+1)*pi/9),.021,.013,ink);
  }
  beam('plain',V(4.131,.784,u-.126),V(4.167,.466,u-.292),.043,.016,dark);
  box('plain',4.013,.454,u-.292,.33,.014,.044,ink);
}

// The view across the plants at 14:40 shows glossy broad leaves,
// a dark flared pot and the same bands of high glazing.
function shrub({cyl,beam,V,lin,buf}){
  const x=.642,z=11.51;
  cyl('plain',x,0,z,.128,.297,'#783934',16,.19);
  cyl('plain',x,.282,z,.205,.043,'#935448',16);
  cyl('plain',x,.326,z,.181,.004,'#513b2b',16);
  cyl('plain',x,.33,z,.027,.715,'#664d34',9,.014);
  const leaves=buf('plain'),tones=['#286344','#2c6236','#46823c','#689445'].map(lin);
  for(let i=0;i<28;i++){
    const a=i*2.4,r=.213-.123*(i/28)**3,h=.723+i*.016;
    const end=V(x+r*Math.cos(a),h,z+r*Math.sin(a));
    beam('plain',V(x,h-.2,z),end,.014,.014,'#625d32');
    for(let j=0;j<8;j++){
      const t=a+j*2.4,s=Math.sin(t),c=Math.cos(t);
      const p=(u,v,w)=>[end.x+u*c-w*s,end.y+v,end.z+u*s+w*c];
      const rise=.113*Math.cos(j*1.7+i);
      for(const k of [-1,1]){
        const start=leaves.nv;
        for(const pt of [p(0,0,0),p(.094,.5*rise+.018,.042),p(.166,rise,0),p(.09,.5*rise+.029,-.043)])
          leaves.v(...pt,.6*c*k,.8*k,.6*s*k,0,0,...tones[(j+i)%4]);
        leaves.tri(start,start+1,start+2,start,start+2,start+3);
      }
    }
  }
}

export function lockerBay(W){
  W.art('lockerSheet',512,512,prints);
  column(W,13.927);column(W,21.425);
  for(const [z,w,n] of [[12.832,1.554,3],[17.359,5.966,10]]){
    W.box('metal',4.379,2.491,z,.059,.489,w,steel);
    W.box('plain',4.348,2.517,z,.01,.434,w-.052,'#859a9b');
    for(let i=1;i<n;i++)W.box('metal',4.331,2.511,z+w*(i/n-.5),.037,.451,.033,'#cad0c8');
  }
  lockers(W);seating(W);benchEnd(W);shrub(W);
}
