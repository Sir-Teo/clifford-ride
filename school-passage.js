// The classroom and the lower yard share a sight line. The passage between
// them is an interpretation of the space under the inner light well.
// Local +z goes south. The long sides carry the Reading Month exhibition.
export const passageX=307.65,passageZ=-115.5;
export const passageRooms=[
  ['library','music','gym'],['atrium','clinic','garden']
].flatMap((ids,k)=>ids.map((id,i)=>({
  id,x:passageX+(k?1:-1)*2.195,z:passageZ+2.73+i*6.6,h:(k?1:-1)*Math.PI/2,inside:true
})));

const cream='#f0ebde',tile='#96c6bd',bronze='#a46a41',sea='#22736e',ivory='#fffdf3';
export function makePassage({box,panel,plane,art,compact,mats}){
  mats.hallPanes=mats.glow.clone();
  const b=(...a)=>box('plain',...a);
  const side=2.34,L=20.1,half=L/2;
  art('reading',compact?768:1536,compact?512:1024,(g,w,h)=>{
    g.scale(w/1536,h/1024);
    const rect=(x,y,w,d,c)=>{g.fillStyle=c;g.fillRect(x,y,w,d)};
    const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
    const label=(s,x,y,size,c)=>{
      g.fillStyle=c;g.font='bold '+size+'px sans-serif';g.textAlign='center';g.fillText(s,x,y);
    };
    const palette=['#d5613b','#117571','#597898','#a63b58','#639050','#75507c'];
    const events=[['英语阅读月','Reading Month'],['放下手中事  一起读书','Drop Everything and Read'],
      ['结伴阅读','Reading Buddies'],['校园书展','Book Fair'],['故事角色装扮','Character Day'],['阅读挑战','Reading Challenge']];
    for(const [i,[zh,en]] of events.entries()){
      g.save();g.translate(i%3*512,Math.floor(i/3)*384);
      const main=palette[i];
      rect(0,0,512,384,main);rect(10,10,492,364,'#fff5db');
      label(zh,256,66,39,main);label(en,256,110,28,'#263951');
      if(i===0||i===5){
        disc(80,172,34,'#f7bd50');disc(441,278,24,'#ef9949');
        label(i?'1,100,000':'1,350,687',256,243,76,main);
        label(i?'GOAL  ·  分钟':'MINUTES  ·  分钟',256,296,26,'#29484a');
      }else{
        // Bound volumes, jackets and shelf labels. The titles and
        // illustrations in this gallery are original.
        for(let j=0;j<11;j++){
          const height=98+Math.sin(5*j+i)*38;
          const c=palette[(j+i)%6],x=68+j*34;
          rect(x,312-height,31,height,c);
          rect(x+4,322-height,23,4,'#ffdb80');rect(x+7,278,17,18,cream);
          rect(x+6,302,19,3,cream);
        }
        rect(46,312,420,12,bronze);
        for(let j=0;j<7;j++)disc(77+j*60,141+Math.cos(j+i)*9,5+j%3*3,palette[(i+j)%6]);
      }
      g.restore();
    }
    rect(0,768,1536,256,sea);
    for(const [i,s] of ['中庭   •   Courtyard    ↑','教室   •   Classroom    ↑','阅读月   •   Reading Month'].entries())
      label(s,256+512*i,912,i===2?31:38,ivory);
  },true);
  const uv=(i,sign=false)=>{
    const x=i%3/3,y=sign?0:1-(1+Math.floor(i/3))*.375,H=sign?.25:.375;
    return [[x,y],[x+1/3,y],[x+1/3,y+H],[x,y+H]];
  };
  art('terrazzo',compact?192:384,compact?960:1920,(g,w,h)=>{
    g.scale(w/384,h/1920);
    const grad=g.createLinearGradient(0,0,384,0);
    for(const [t,c] of [[0,'#928679'],[.12,'#d5cbbb'],[.59,'#eee6d8'],[1,'#a19481']])grad.addColorStop(t,c);
    g.fillStyle=grad;g.fillRect(0,0,384,1920);
    for(let i=0;i<16000;i++){
      g.fillStyle=i%2?'#5e43301e':'#ffffff44';
      g.fillRect(384*(.5+.5*Math.sin(i*197)),1920*(i*3767%16001)/16001,1+i%3,1+i%2);
    }
    g.fillStyle='#684e344c';
    for(let j=0;j<32;j++)g.fillRect(0,j*60,384,1);
    for(let i=1;i<7;i++)g.fillRect(i*384/7,0,1,1920);
    for(const x of [56,324]){g.fillStyle=sea;g.fillRect(x,0,4,1920)}
  });
  plane('terrazzo',0,.003,half,2*side,L);
  b(0,-.22,half,side*2,.219,L,'#bfb3a7');
  b(0,3.23,half,2*side,.13,L,cream);
  for(const s of [-1,1]){
    const x=side*s,angle=-s*Math.PI/2;
    b(x+.078*s,0,half,.156,3.25,L,cream);
    b(x,0,half,.064,1.01,L,tile);
    b(x,.91,half,.095,.1,L,sea);
    b(x,.002,half,.097,.148,L,'#557878');
    for(let i=0;i<3;i++){
      const z=i*6.6+5.24;
      b(x-s*.055,1.12,z,.106,1.46,2.06,bronze);
      panel('reading',x-s*.118,1.16,z,1.96,1.38,angle,ivory,uv(2*i+(s>0?1:0)));
      for(const f of [-1,1])b(x-s*.046,0,z+1.55*f,.165,3.24,.14,cream);
      // Recessed clerestory with narrow steel mullions.
      box('hallPanes',x-s*.009,2.73,z,.045,.39,2.78,'#d4eeed');
      for(let j=-3;j<=3;j++)b(x-s*.038,2.72,z+j*.46,.045,.41,.038,'#829992');
    }
    for(const [z,span] of [[.085,.65],[L-.16,.75]]){
      b((side+span)*s/2,0,z,side-span,3.23,.17,cream);
      b((span+.039)*s,.002,z,.078,2.59,.28,sea);
    }
    for(const z of [.085,L-.16])b(0,2.54,z,1.54,.7,.17,cream);
  }
  // Two shallow treads down to the play yard.
  for(let i=0;i<2;i++){
    b(0,-.32,L+.14+i*.28,1.74,.32-i*.137,.28,'#cdc5b3');
    b(0,-.016-i*.137,L+.268+i*.28,1.74,.019,.035,'#f0e6c5');
  }
  // Overhead wayfinding is legible from both directions.
  for(let i=0;i<6;i++){
    const z=1.61+i*3.29;
    b(0,3.07,z,4.7,.16,.2,cream);
    b(0,3.012,z,1.61,.064,.28,'#97a7a3');
    for(const s of [-1,1])box('glow',0,2.992,z+.065*s,1.53,.035,.081,'#fffff2');
    if(i%2)continue;
    for(const x of [-.72,.72])box('metal',x,2.84,z,.012,.17,.012,'#4a4d4f');
    b(0,2.36,z,1.8,.49,.073,sea);
    for(const s of [-1,1])panel('reading',0,2.372,z+s*.04,1.78,.466,s===1?0:Math.PI,ivory,uv(i===2?2:s===1?1:0,true));
  }
}
