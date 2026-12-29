// Short covered links between the modelled rooms. Measurements are in
// metres, facing east along the garden hall and south towards the gym.
const white='#f9f6ec',wall='#ebe8dd',trim='#c2b9a9',teal='#198581',rail='#828983';

function wayfinding(W,a,b,football=false){
  const n=W.compact?384:512;
  W.art('way',n,football?n:n/2,(g,w,h)=>{
    g.scale(w/512,w/512);
    const label=(text,y,px,c=white)=>{
      g.fillStyle=c;g.font='bold '+px+'px sans-serif';g.textAlign='center';
      g.fillText(text,256,y,480);
    };
    g.fillStyle='#116662';g.fillRect(0,0,512,512);
    for(const [i,[zh,en]] of [a,b].entries()){
      label(zh,128*i+59,54);label(en,128*i+106,38);
      g.fillStyle='#eeca82';g.fillRect(0,128*i+122,512,6);
    }
    if(!football)return;
    // Original poster for the seventh school football league.
    g.fillStyle='#f1db97';g.fillRect(0,256,512,256);
    label('足球梦 · 少年行',319,52,'#194837');
    label('第七届校园足球联赛',361,31,'#b04d35');
    g.fillStyle='#599869';g.fillRect(0,383,512,129);
    g.strokeStyle='#fdf6cc';g.lineWidth=4;
    for(const c of [0,512])g.strokeRect(c-57,410,114,71);
    g.beginPath();g.arc(256,445,53,0,Math.PI*2);g.fillStyle=white;g.fill();
    for(let i=0;i<6;i++){
      const a=i*Math.PI*.4,x=i?43*Math.cos(a):0,y=i?43*Math.sin(a):0;
      g.beginPath();
      for(let j=0;j<5;j++)g.lineTo(256+x+15*Math.cos(a+j*1.257),445+y+15*Math.sin(a+j*1.257));
      g.fillStyle='#264238';g.fill();
    }
  },true);
  return (i,x,y,z,w,h,a)=>{
    const bottom=[.5,0,0][i]*(football?.5:1)+(football&&i<2?.5:0),top=bottom+(football&&i<2?.25:.5);
    W.panel('way',x,y,z,w,h,a,white,[[0,bottom],[1,bottom],[1,top],[0,top]]);
  };
}

export function gymLink(W){
  const b=(...a)=>W.box('plain',...a),L=6.45;
  const sign=wayfinding(W,['体育馆','Gymnasium'],['中庭','Courtyard'],true);
  b(0,-.081,L/2,2.04,.114,L+.08,'#d0bda4');
  b(0,2.98,L/2,2.2,.139,L-.012,white);
  for(let i=1;i<11;i++)b(0,.033,i*L/11,2,.002,.012,trim);
  for(const s of [-1,1]){
    b(1.064*s,0,L/2,.13,3.05,L-.012,wall);
    b(.98*s,.025,L/2,.067,.148,L,trim);
    b(.99*s,.166,L/2,.044,.032,L,teal);
    b(.978*s,1.125,3.15,.058,1.008,1.951,'#855c42');
    sign(2,.938*s,1.16,3.15,1.87,.934,-s*Math.PI/2);
    // The pair stands open towards the court.
    b(.961*s,0,L-.486,.061,2.366,.916,teal);
    W.box('metal',.923*s,.023,L-.486,.018,.158,.916,rail);
    b(.922*s,1.129,L-.488,.021,.906,.292,'#719196');
    b(.893*s,.95,L-.802,.066,.12,.059,trim);
  }
  b(0,2.396,L-.071,2.036,.616,.14,white);
  sign(0,0,2.45,L-.147,1.87,.474,Math.PI);
  b(0,2.5,.616,2,.53,.147,white);
  sign(1,0,2.54,.698,1.689,.413,0);
  for(const z of [1.667,4.78])W.box('glow',0,2.927,z,1.2,.059,.247,'#fff4d7');
}

export function gardenLink(W){
  const b=(...a)=>W.box('plain',...a),L=16.194;
  const sign=wayfinding(W,['庭院花园  →','Courtyard garden'],['阅读月长廊','Reading Month']);
  b(L/2+.54,-.123,0,L+1.17,.126,2.13,'#e0d9ca');
  b(L,.002,1.769,2.145,.006,1.478,'#dbd1bf');
  b((L+1)/2,3.14,.7,L+1.26,.141,3.487,white);
  for(let i=1;i<=28;i++)b(i*.612,.004,0,.011,.002,2.105,'#b8ad9d');
  for(const s of [-1,1]){
    const end=s>0?L-.964:L+1.1;
    b(end/2,0,1.087*s,end,3.171,.132,wall);
    b(end/2,.003,.999*s,end,.173,.063,trim);
    b(end/2,.005,.387*s,end,.002,.012,'#b1a79a');
    b(.117,0,.956*s,.253,2.485,.174,white);
    b(L+.947*s,.003,1.784,.131,3.14,1.4,'#e0e0d8');
    b((end+1.08)/2,.88,.995*s,end-1.08,.078,.097,white);
  }
  // The low camera in the CA film at 01:23 catches the high window
  // divisions, square piers, round light and slim slit in the teal door.
  for(let i=0;i<5;i++){
    const x=2.51+2.706*i;
    for(const s of [-1,1]){
      const z=.972*s;
      b(x,.918,z,2.648,1.788,.048,rail);
      for(let j=-1;j<2;j++){
        W.box('glow',x+j*.842,.973,z-.028*s,.798,1.066,.017,s>0?'#b6d8dc':'#879ea5');
        W.box('glow',x+j*.842,2.094,z-.028*s,.798,.549,.017,s>0?'#cee5e8':'#a1b6b8');
      }
      b(x-1.353,0,.976*s,.193,3.14,.202,white);
    }
    b(x-1.353,2.938,0,.231,.211,2.094,wall);
    W.cyl('metal',x,3.04,0,.176,.103,rail,10);
    W.cyl('glow',x,2.973,0,.128,.069,'#fffbe3',10,.166);
  }
  b(.092,2.437,0,.24,.713,2.09,wall);
  sign(1,.225,2.507,0,1.732,.447,Math.PI/2);
  b(L+1.071,0,0,.17,3.148,2.031,white);
  b(L+ .974,.011,0,.07,2.457,1.252,'#693835');
  b(L+ .918,.012,0,.048,2.38,1.137,teal);
  b(L+ .879,1.092,-.085,.04,1.053,.207,'#243e41');
  b(L+ .86,.007,0,.041,.163,1.137,rail);
  b(L+.827,1,.39,.158,.046,.19,rail);
  sign(0,L+.971,2.57,0,1.736,.426,-Math.PI/2);
  b(L,2.46,2.387,1.864,.743,.13,white);
}
