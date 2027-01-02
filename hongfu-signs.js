// Direction plates of 鸿福路: the height frame before the underpass, the
// long plate on the footbridge and the boards on the forecourt. Read from
// the street views named in docs/street-view-hongfu.md.
const half=Math.PI/2,square=[[0,0],[0,1],[1,1],[1,0]];
const sans='"Noto Sans SC","PingFang SC",sans-serif',pale='#eef0ee',blue='#22439b',ink='#1b1d20';

function pointer(g,x,y,s,turn){
  g.beginPath();
  g.fillStyle=g.strokeStyle=pale;
  if(turn){
    g.moveTo(x-.16*s,y+.5*s);g.lineTo(x-.16*s,y-.2*s);g.lineTo(x+.3*s,y-.2*s);
    g.lineWidth=.13*s;g.stroke();
    g.beginPath();g.moveTo(x+.25*s,y-.42*s);g.lineTo(x+.62*s,y-.2*s);g.lineTo(x+.25*s,y+.02*s);
  }else{
    g.rect(x-.07*s,y-.1*s,.14*s,.6*s);
    g.moveTo(x-.24*s,y-.02*s);g.lineTo(x,y-.5*s);g.lineTo(x+.24*s,y-.02*s);
  }
  g.fill();
}
const plate=(W,H,draw)=>(g,w,h)=>{
  g.save();g.scale(w/W,h/H);
  g.fillStyle=blue;g.fillRect(0,0,W,H);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=pale;
  draw(g,(s,x,y,k,f=sans)=>{g.font='600 '+k+'px '+f;g.fillText(s,x,y)});
  g.restore();
};
const laneBoard=plate(1830,225,(g,t)=>{
  for(const [x,a,b] of [[485,'祈福隧道','CLIFFORD  TUNNEL'],[1120,'市广路','SHIGUANG  RD'],[1555,'祈福新邨','CLIFFORD ESTATES']]){
    t(a,x,96,54);t(b,x,145,27,'Arial,sans-serif');
  }
  for(const [x,y,turn] of [[192,105],[757,97],[1275,97],[1715,110,1]])pointer(g,x,y,118,turn);
  for(const [x,y,w,h] of [[928,36,9,138],[947,36,9,138],[480,166,9,34],[1380,82,7,38],[1380,145,7,48]])g.fillRect(x,y,w,h);
});
const routeBoard=plate(494,240,(g,t)=>{
  g.strokeStyle=pale;g.lineWidth=4;g.strokeRect(6,6,482,228);
  g.fillRect(6,98,482,4);
  g.fillStyle='#1f6b4b';g.fillRect(14,15,214,76);g.fillRect(312,15,158,76);
  g.fillStyle='#d8a43a';g.fillRect(16,18,50,17);
  g.fillStyle=pale;
  t('S5',40,62,29);t('广明高速',146,42,35);t('Guangming  Expwy',146,76,13);
  t('新光快速',391,42,35);t('Xinguang  Expwy',391,76,13);
  t('金山大道',106,143,35);t('Jinshan   Ave.',106,178,17);
  t('番禺大道',391,143,35);t('Panyu   Ave.',391,178,17);
  pointer(g,246,160,62);t('祈福隧道',246,216,19);
});
function roundSign(kind){
  return (g,w,h)=>{
    g.save();g.scale(w/100,h/100);
    const ring=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()};
    const line=(c,width,...p)=>{g.strokeStyle=c;g.lineWidth=width;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};
    const text=(s,k)=>{g.font='bold '+k+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,50,53)};
    if(kind==='back')ring(50,50,48,'#d5d4cf');
    else if(kind==='fork'){
      ring(50,50,48,'#27499d');line(pale,9,[50,20],[50,54],[28,76]);line(pale,9,[50,54],[72,76]);
    }else{
      ring(50,50,49,'#eceae4');ring(50,50,47,'#b3262c');
      if(kind==='stop'){
        ring(50,50,37,'#27408c');line('#b3262c',8,[24,24],[76,76]);line('#b3262c',8,[76,24],[24,76]);
      }else{
        ring(50,50,38,'#eceae4');g.fillStyle=ink;
        if(kind==='30')text('30',46);
        else if(kind==='height'){text('3.5m',27);g.fillRect(42,17,16,7);g.fillRect(42,76,16,7)}
        else{
          for(const x of kind==='moto'?[34,66]:[30,52]){g.beginPath();g.arc(x,61,9,0,7);g.strokeStyle=ink;g.lineWidth=4;g.stroke()}
          line(ink,4,[34,58],[45,44],[58,48],[62,58]);
          if(kind==='foot'){ring(66,29,5,ink);line(ink,4,[66,35],[65,50],[72,64]);line(ink,4,[65,50],[58,63])}
          else ring(50,33,6,ink);
          line('#b3262c',7,[23,24],[77,76]);
        }
      }
    }
    g.restore();
  };
}
function headlamps(g,w,h){
  g.save();g.scale(w/90,h/110);
  for(const [a,b,c] of [[2,76,'#15171a'],[10,71,'#dc9a22']]){g.beginPath();g.moveTo(45,a);g.lineTo(45+b*.56,b);g.lineTo(45-b*.56,b);g.closePath();g.fillStyle=c;g.fill()}
  g.strokeStyle='#15171a';g.lineWidth=4;g.beginPath();g.arc(47,52,10,0,7);g.stroke();
  g.fillStyle='#e9e7df';g.fillRect(3,82,84,26);
  g.fillStyle=ink;g.font='600 19px '+sans;g.textAlign='center';g.textBaseline='middle';g.fillText('请开车灯',45,96);
  g.restore();
}
function slow(g,w,h){
  g.fillStyle='#d99a22';g.fillRect(0,0,w,h);g.fillStyle=ink;
  g.font='600 '+h*.42+'px '+sans;g.textAlign='center';g.textBaseline='middle';
  g.fillText('前方隧道',w/2,h*.3,w*.9);g.fillText('慢',w/2,h*.74);
}
function parkingBoard(g,w,h){
  g.save();g.scale(w/100,h/130);g.fillStyle='#232a52';g.fillRect(0,0,100,130);
  g.fillStyle='#f0efe9';g.font='bold 74px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('P',38,42);g.fillRect(56,46,32,13);g.fillRect(62,36,20,12);g.fillRect(10,80,80,2);
  for(let i=0;i<4;i++){g.beginPath();[[16,92],[22,92],[32,103],[22,114],[16,114],[26,103]].forEach(([x,y],k)=>k?g.lineTo(x+i*18,y):g.moveTo(x+i*18,y));g.fill()}
  g.restore();
}

// Frame over the two lanes: dark beam with faded stripes, height bar
// below it, and the route board standing on the beam.
export function underpassFrame(env){
  const {box,ground,solid,sign,buf}=env,X=364.5,y=ground(X,-602)+.165;
  const face=(draw,h,z,w,H,x=X-.2,pixelsPerMetre=110)=>sign('',x,y+h,z,-half,w,H,{streetPlate:true,glow:.06,draw,pixelsPerMetre});
  const N=-605.35,S=-597.75,mid=(N+S)/2;
  for(const z of [N-.28,N+.22])box('metal',X,y-.1,z,.3,5,.26,'#8a8b86');
  for(const h of [1.1,2.4])box('metal',X,y+h,N,.12,.12,.5,'#a3a49e');
  box('plain',X,y-.15,S,.62,1.45,.62,'#c9c5ba');box('metal',X,y+1.2,S,.34,4.9,.34,'#77776f');box('metal',X,y+6.02,S,.5,.25,.5,'#7a4436');
  box('metal',X,y+4.35,mid,.3,.36,S-N,'#26292b');
  for(let i=0;i<11;i++)box('metal',X-.16,y+4.36,N+.4+i*.68,.02,.34,.2,'#5b4d2c');
  const bars=9,w=(S-N-.5)/bars;
  for(let i=0;i<bars;i++)box('metal',X-.02,y+3.5,N+.3+w*(i+.5),.16,.2,w,i%2?'#26292b':'#c98a2c');
  for(const s of [-2.35,-1.2,0,1.2,2.35])box('metal',X,y+4.7,mid+s-.15,.07,1.1,.07,'#6c6f6d');
  box('metal',X+.06,y+5.15,mid-.15,.08,2.44,4.98,'#3b4142');
  face(routeBoard,6.37,mid-.15,4.94,2.4,X);
  // Green arrows over both lanes.
  for(const s of [-1.75,1.3]){
    box('metal',X-.05,y+4.95,mid+s,.12,.44,.44,'#15191b');
    const B=buf('white',X,mid+s),p=(u,v)=>[X-.12,y+5.17+v,mid+s+u],g=[.06,.9,.5],n=[-1,0,0];
    B.quad(p(-.03,-.02),p(-.03,.16),p(.03,.16),p(.03,-.02),n,square,g);
    B.quad(p(-.13,0),p(0,0),p(0,0),p(0,-.16),n,square,g);B.quad(p(.13,0),p(0,-.16),p(0,0),p(0,0),n,square,g);
  }
  face(headlamps,5.55,N,.95,1.15);
  face(roundSign('stop'),5.1,S-2.05,.72,.72);face(roundSign('30'),5.1,S-1.25,.72,.72);
  face(slow,4.62,S,.6,.42);
  for(const [k,h] of [['height',3.7],['moto',2.9],['foot',2.1]])face(roundSign(k),h,S,.74,.74);
  box('metal',X-.1,y+3.95,S-2.2,.07,.4,.07,'#d8d7d1');box('white',X-.1,y+3.8,S-2.2,.2,.18,.2,'#e6e5df');
  solid(X,N,.34,.8);solid(X,S,.64,.64);
}

export function routeSigns(env){
  const {box,cyl,ground,solid,sign}=env,o={streetPlate:true,glow:.06};
  // Long plate of the footbridge, 18.3 by 2.25 m, with eight small
  // floodlights on arms. The deck level follows wonderland-bridges.js.
  const b=Math.max(...[-632,-608,-584].map(z=>ground(353,z)))+6.18;
  box('metal',350.52,b-1.16,-595.25,.14,2.32,18.4,'#4b5154');
  sign('',350.42,b,-595.25,-half,18.3,2.25,{...o,draw:laneBoard,pixelsPerMetre:55});
  for(let i=0;i<8;i++){
    const z=-603.4+i*2.33;
    box('metal',350.1,b+1.28,z,.9,.035,.035,'#55595a');box('metal',349.66,b+1.2,z,.18,.16,.2,'#b9b9b4');
  }
  // Round plate at the head of the inner railing.
  {
    const x=332.6,z=-596.55,y=ground(x,z)+.165;
    cyl('metal',x,y-.05,z,.04,2.9,'#c9cac5',7);
    for(const s of [1,-1])sign('',x+.03*s,y+2.5,z,s*half,.72,.72,{...o,draw:roundSign(s>0?'back':'fork')});
    solid(x,z,.15,.15);
  }
  // Steel crowd rail by the lamp with a warning against stopping.
  {
    const x=285.75,z=-606.45,y=ground(x,z)+.25,c='#8f918e';
    for(const s of [-.78,.78]){box('metal',x+s,y,z,.045,1.08,.045,c);box('metal',x+s,y,z,.045,.05,.6,c)}
    for(const h of [.14,1.05])box('metal',x,y+h,z,1.6,.045,.045,c);
    for(let i=1;i<8;i++)box('metal',x-.78+i*.195,y+.14,z,.022,.92,.022,c);
    for(const s of [0,1])sign('',x-.05,y+.66,z+(s?.04:-.04),s?0:Math.PI,.84,.6,{...o,draw(g,w,h){
      g.fillStyle='#232a52';g.fillRect(0,0,w,h);g.fillStyle='#eceef2';g.textAlign='center';g.textBaseline='middle';
      g.font='600 '+h*.25+'px '+sans;g.fillText('违停报警',w/2,h*.38);g.fillText('后果自负',w/2,h*.7);
    }});
    solid(x,z,1.6,.3);
  }
  // Navy board of the car park on the forecourt.
  for(const [x,z,w,h,draw] of [[311.6,-611.6,1.15,1.5,parkingBoard]]){
    const y=ground(x,z)+.2;
    sign('',x,y+.95,z+.05,0,w,h,{...o,draw});
    box('metal',x,y+.18,z,w+.06,h+.04,.06,'#232a52');
    for(const s of [-1,1])box('metal',x+s*w/2,y-.1,z,.05,1.25,.05,'#3c4043');
    solid(x,z,w,.2);
  }
}
