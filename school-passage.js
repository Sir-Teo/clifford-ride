// The classroom and the lower yard share a sight line. The passage between
// them is an interpretation of the space under the inner light well.
// Local +z goes south. The long sides carry the Reading Month exhibition.
export const passageX=307.65,passageZ=-115.5;
export const passageRooms=[
  [['clinic',-112.77],['music',-99.57]],
  [['library',-105.1],['garden',-97.3]]
].flatMap((bays,k)=>bays.map(([id,z])=>({
  id,x:passageX+(k?1:-1)*2.195,z,h:(k?1:-1)*Math.PI/2,inside:true
})));

// Clear half widths. The lining joins each room shell 316 mm beyond
// the inside face. Leave space for the cabinet behind the fair table.
export const passageWidth={library:.88,music:.83,clinic:.85,garden:.88};
export const sill=2.656,fairZ=-110.26;

const cream='#f0ebde',tile='#96c6bd',bronze='#a46a41',sea='#22736e',ivory='#fffdf3';
export function makePassage({box,panel,plane,art,compact,mats}){
  mats.hallPanes=mats.glow.clone();
  // Obscured glass: after dark it glows with the library and music room.
  mats.hallPanes.userData.cloth=true;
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
      if(i===0){
        // Seven blue cards with alternating red and coral figures.
        for(const [j,d] of [...'1350687'].entries()){
          const x=40+j*62,y=159+8*Math.cos(j*1.82);
          rect(x,y,60,94,j%2?'#8db8e9':'#537cd8');
          label(d,x+30,y+70,64,j%2?'#f07b74':'#b62320');
        }
        label('阅读分钟   ·   MINUTES',256,311,26,'#29484a');
      }else if(i===5){
        disc(80,172,34,'#f7bd50');disc(441,278,24,'#ef9949');
        label('1,100,000',256,243,76,main);
        label('GOAL  ·  分钟',256,296,26,'#29484a');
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
    // Twelve original covers in the strip above the hanging signs.
    for(let i=0;i<12;i++){
      const x=i*64,c=palette[i%6];
      rect(x,768,64,80,c);
      disc(x+40,808,20,i%2?'#f9b548':'#7dcaae');
      disc(x+37,813,13,palette[(i+2)%6]);
      rect(x+5,774,54,8,ivory);rect(x+10,835,44,6,'#f6d498');
      rect(x+2,769,3,78,'#503b3288');
    }
    for(const [i,s] of ['中庭   •   Courtyard    ↑','教室   •   Classroom    ↑','阅读月   •   Reading Month'].entries())
      label(s,256+512*i,912,i===2?31:38,ivory);
  });
  const uv=(i,sign=false)=>{
    const x=i%3/3,y=sign?0:1-(1+Math.floor(i/3))*.375,H=sign?.166:.375;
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
    let start=0;
    function wall(end){
      const half=(end+start)*.5,L=end-start;
      b(x+.078*s,0,half,.156,3.25,L,cream);
      b(x,0,half,.064,1.01,L,tile);
      b(x,.91,half,.095,.1,L,sea);
      b(x,.002,half,.097,.148,L,'#557878');
    }
    for(const d of passageRooms){
      const gap=passageWidth[d.id];
      if(!gap||Math.sign(d.x-passageX)!==s)continue;
      const z=d.z-passageZ,y=d.id==='clinic'?2.41:2.46;
      wall(z-gap);start=z+gap;
      b(x+.078*s,y,z,.156,3.25-y,gap*2,cream);
      b(x+.115*s,0,z,.47,.009,gap*2,'#b5ada0');
      // Burgundy-painted reveals, exposed hinges, teal leaves and
      // brushed kick strips in the CA film, 00:19–21.
      const frame='#743337';
      b(x+.08*s,y-.06,z,.26,.07,gap*2+.13,frame);
      for(const j of [-1,1]){
        const t=z+gap*j;
        b(x+.08*s,0,t,.27,y,.082,frame);
        b(x-.115*s,0,t+j*gap*.5,.069,y-.081,gap-.012,'#1a8987');
        box('metal',x-.154*s,.014,t+j*gap*.5,.015,.16,gap-.012,'#acb5b5');
        box('hallPanes',x-.154*s,1.13,t+j*gap*.5,.021,.81,.347,'#b8d7d9');
        box('metal',x-.173*s,.97,t+j*(gap-.135),.067,.08,.069,'#cbc1a8');
        for(const h of [.17,1.91])box('metal',x-.091*s,h,t,.091,.118,.057,'#a19b8f');
      }
    }
    wall(L);
    const displays=s<0?[[5.82,0],[12.26,2],[18.78,4]]:[[14,3]];
    for(const [z,i] of displays){
      b(x-s*.055,1.12,z,.106,1.46,2.02,bronze);
      panel('reading',x-s*.118,1.16,z,1.93,1.38,angle,ivory,uv(i));
      for(const f of [-1,1])b(x-s*.046,0,z+1.09*f,.165,3.24,.12,cream);
      // Recessed clerestory with narrow steel mullions.
      box('hallPanes',x-s*.009,2.73,z,.045,.39,2.78,'#d4eeed');
      for(let j=-3;j<=3;j++)b(x-s*.038,2.72,z+j*.46,.045,.41,.038,'#829992');
    }
    for(const [z,span] of [[.085,.65],[L-.16,.75]]){
      b((side+span+.044)*s/2,0,z,side-span-.044,3.23,.17,cream);
      b((span+.039)*s,.002,z,.078,2.59,.28,sea);
    }
    for(const z of [.085,L-.16])b(0,2.54,z,1.54,.7,.17,cream);
  }
  // With the gallery and gym beyond the two steps, their old door
  // recesses become display panels on the route to the yard.
  for(const [s,z,i] of [[-1,8.4,3],[1,1.66,2]]){
    b(s*2.28,1.12,z,.106,1.465,2.042,bronze);
    panel('reading',s*2.213,1.16,z,1.933,1.38,-s*Math.PI/2,ivory,uv(i));
  }
  bookFair(box,panel,plane,uv,side,fairZ-passageZ);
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
    for(const s of [-1,1])panel('reading',0,2.403,z+s*.04,1.78,.392,s===1?0:Math.PI,ivory,uv(i===2?2:s===1?1:0,true));
  }
}

// The school reading report shows books laid flat in front of framed
// awards and a dark red cabinet. Use the existing poster atlas for faces.
function bookFair(box,panel,plane,uv,x,z){
  const b=(...args)=>box('plain',...args),wood='#913f2d';
  b(x-.14,.004,z,.265,1.07,2.48,wood);
  b(x-.055,1.027,z,.09,1.25,2.48,'#d3cbbc');
  for(const v of [-1.22,-.4,.4,1.22])b(x-.156,1.01,z+v,.282,1.27,.063,wood);
  for(const h of [1,1.598,2.22])b(x-.173,h,z,.306,.069,2.52,wood);
  // The end stile curves into the top rail.
  for(let i=0;i<5;i++){
    const a=(i+.5)*Math.PI/10;
    b(x-.322,2.14-.79*Math.cos(a),z-1.22+.79*Math.sin(a),.047,.081,.262,wood,0,-a);
  }
  for(const j of [-1,0,1]){
    const t=z+j*.807,h=j?.39:.491;
    b(x-.236,1.069,t,.042,h,.637,'#543529');
    b(x-.259,1.09,t,.014,h-.043,.592,j===0?'#faead2':'#f7cd75');
    b(x-.271,1.07+h*.68,t,.018,.046,.3,'#a7693d');
    for(const d of [-1,1]){
      const v=t+d*.163;
      b(x-.214,1.665,v,.141,.063,.186,'#463532');
      b(x-.215,1.718,v,.057,.204,.049,'#c59341');
      b(x-.215,1.91,v,.123,.072,.109,'#e0a449');
      b(x-.215,1.982,v,.153,.099,.181,j===d?'#cfcebf':'#f7cd69');
    }
  }
  for(const j of [-1,1])for(const k of [-1,1])
    box('metal',x-.58+j*.19,0,z+k*1.147,.043,.702,.043,'#383f46');
  b(x-.58,.702,z,.61,.046,2.66,'#ded7c2');
  for(let i=0;i<10;i++)for(const j of [-1,1]){
    const t=z+(i-4.5)*.259,a=x-.58+j*.14;
    const y=.746+(i%3)*.014,u=((i*5+j+1)%12)/24;
    b(a,.747,t,.237,y-.724,.199,'#f8f3de');
    plane('reading',a,y+.024,t,.245,.205,ivory,[[u,.247],[u,.176],[u+.04,.176],[u+.04,.247]]);
  }
  for(const [i,d] of [[1,-.626],[5,.626]]){
    b(x-.076,2.285,z+d,.106,.884,1.241,bronze);
    panel('reading',x-.14,2.313,z+d,1.176,.827,-Math.PI/2,ivory,uv(i));
  }
}
