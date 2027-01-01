// 4F Showcase. The numbered activities come from the March 2026 programme.
// The desk fittings combine photographs from different years. See docs/school-tech-rooms.md.
import {CatmullRomCurve3} from './lib/three.module.min.js';
import {width,depth,doorZ} from './international-plan.js';
import {roomShell,ink,steel,pearl,trim,pi,paint} from './school-fittings.js';
import {blueCurtain} from './school-secondary.js';
import {lessonDoor} from './school-lessons.js';
import {computerLesson,foldingConsole} from './school-computers.js';

const navy='#193551',chalk='#fffdf3',red='#db4d4a',blue='#277fc1',teal='#107a77';
const brass='#967b4b',honey='#d79e59',graphite='#27303b',alloy='#bbc4c2',gold='#ffcb52';
const height=3.29;
const uv=(x,y,w,h,H=1024)=>[[x,y+h],[x+w,y+h],[x+w,y],[x,y]].map(([u,v])=>[u/1024,1-v/H]);

function drawing(g){
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const text=(x,y,t,n,c,w=680)=>{
    g.textAlign='center';g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.fillText(t,x,y,w);
  };
  const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const stroke=(points,c,w=3)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  };
  return {fill,text,disk,stroke};
}

// 407 · the earlier school photographs show the framed board, cream
// T-foot chairs, dark rubber caps, yellow slips and numbered monitor backs.
function stationery(g){
  const {fill,text}=drawing(g);
  fill(0,384,342,128,graphite);
  for(let i=0;i<15;i++)for(let j=0;j<5;j++){
    if(j===4&&i>3&&i<10)continue;
    fill(7+i*22,396+j*22,j===4&&i===3?149:17,17,'#565c64');
    fill(11+i*22,400+j*22,4,3,alloy);
  }
  for(let i=0;i<18;i++){
    const x=347+(i%9)*62,y=387+Math.floor(i/9)*62;
    fill(x,y,60,60,chalk);text(x+30,y+44,String(i+1),41,graphite);
  }
  fill(910,386,110,123,gold);
  for(let i=0;i<8;i++)fill(917,399+13*i,87-i%3*7,5,i===0?navy:teal);
}
function chair(b,shadow,x,z){
  shadow(x,z,.402,.41,.33);
  for(const s of [-1,1]){
    const u=x+.178*s;
    b(u,.015,z,.034,.038,.437,alloy);
    for(const t of [-1,1])b(u,.002,z+.204*t,.044,.057,.051,ink);
    b(u,.041,z,.033,.397,.033,alloy);
    b(u,.387,z+.189,.027,.351,.027,alloy,0,.09);
  }
  b(x,.416,z,.418,.025,.41,'#cda969');
  b(x,.438,z,.418,.011,.41,trim);
  b(x,.604,z+.186,.432,.213,.031,trim,0,.09);
  for(const s of [-1,1])b(x+s*.151,.767,z+.163,.019,.017,.015,steel);
}
function computerRoom(W,b,shadow){
  computerLesson(W,b,{height,depth,stationery});
  b(0,1.044,.068,5.217,1.49,.119,brass);
  b(0,1.097,.137,5.115,1.393,.038,'#e9efe9');
  b(0,1.036,.167,5.17,.047,.122,brass);
  for(const s of [-1,1]){
    b(s*1.315,1.051,.159,.055,1.476,.041,brass);
    for(let k=0;k<7;k++)b(s*(2.41-.048*k),2.403-k%3*.047,.177,.042,.042,.014,paint[k]);
  }
  b(0,1.38,depth-.07,5.282,1.112,.097,steel);
  b(0,1.416,depth-.153,5.201,1.034,.084,'#dfeae8');
  for(const s of [-1,1]){
    const x=3.663*s;
    b(x,0,9.413,1.278,2.21,.523,'#939c9b');
    for(let j=0;j<4;j++){
      b(x,.117+j*.47,9.147,1.241,.039,.437,trim);
      for(let k=0;k<4;k++){
        const X=x+(k-1.5)*.293;
        b(X,.156+j*.47,9.147,.283,.388,.393,pearl);
        b(X,.389+j*.47,8.946,.153,.056,.012,(k+j)%4?alloy:blue);
      }
    }
    shadow(x,9.321,1.245,.683);
  }
  for(let row=0;row<3;row++)for(let col=0;col<6;col++){
    const x=(col-2.5)*.914+(col<3?-.55:.55),z=2.751+2.119*row;
    const i=row*6+col,old=row===2;
    const p=(a,y,d,...rest)=>b(x+a,y,z+d,...rest);
    shadow(x,z,.868,.676);
    p(0,.681,0,.907,.052,.753,old?'#dde0db':honey);
    p(0,.204,-.299,.878,.473,.053,trim);
    for(const s of [-1,1])p(s*.419,.014,0,.049,.673,.704,trim);
    p(.305,.1,0,.16,.579,.517,alloy);
    p(.305,.171,.263,.14,.468,.019,ink);
    p(.305,.571,.279,.098,.021,.01,alloy);
    if(old){
      p(0,.733,-.12,.267,.021,.177,graphite);
      p(0,.75,-.195,.081,.336,.06,graphite);
      p(0,.881,-.141,.524,.312,.067,graphite);
      W.panel(i%2?'logic':'maze',x,.903,z-.105,.486,.268);
      W.panel('labRules',x+.132,.946,z-.177,.14,.14,pi,chalk,uv(348+i%9*62,450,58,58,512));
      W.cyl('plain',x+.186,.733,z-.33,.027,.006,ink,10);
      tube(W,[[x+.09,.928,z-.181],[x+.121,.787,z-.214],[x+.181,.744,z-.283],[x+.186,.738,z-.33]],.004,ink,5);
      for(let j=-5;j<=5;j++)p(j*.027,1.16,-.177,.019,.006,.009,ink);
      p(-.312,.734,.062,.206,.008,.256,gold);
      W.plane('labRules',x-.312,.744,z+.062,.201,.247,chalk,uv(911,387,106,119,512));
    }else{
      foldingConsole(W,b,x,z-.125,i%3?'maze':'logic');
      p(0,.811,-.227,.514,.231,.023,honey,0,-.192);
    }
    p(-.024,.736,.204,.381,.019,.137,ink);
    W.plane('labRules',x-.024,.757,z+.204,.37,.132,chalk,uv(0,386,342,124,512));
    p(.262,.737,.209,.063,.026,.104,graphite);
    p(.262,.763,.181,.008,.009,.022,alloy);
    W.beam('plain',W.V(x+.262,.752,z+.157),W.V(x+.339,.74,z-.131),.006,.006,ink);
    chair(b,shadow,x,z+.69+.063*Math.sin(i*37));
  }
}

// 405 and 408 · the teaching screen, desk sheets, four posters and
// work mat all share a single atlas in each classroom.
const card=i=>uv(2+i*256,422,251,325);
const heading=uv(3,762,1018,75);
const display=uv(2,2,775,415);
const mat=uv(2,847,1018,174);
function labArt(g,bio){
  const {fill,text,stroke,disk}=drawing(g);
  const titles=bio?['Chambers','Vessels','Valves','Pulse']:['Circuits','Drive','Assembly','3D design'];
  const colours=bio?[red,blue,'#6e4e9a',teal]:[teal,blue,'#8b5380','#c25832'];
  const line=(x,y,w,h,c)=>stroke([[x,y],[x+w,y+h]],c,6);
  function wave(x,y,w,h,c){
    const trace=[[0,0],[.1,0],[.145,-.11],[.19,0],[.3,0],[.35,.08],[.39,-.72],[.46,.23],[.5,0],[.61,0],[.705,-.17],[.8,0],[1,0]];
    stroke(trace.map(([u,v])=>[x+u*w,y+v*h]),c,5);
  }
  function icon(x,y,i,k){
    g.save();g.translate(x,y);g.scale(k,k);
    if(bio){
      if(i===0){
        for(const s of [-1,1]){
          const c=s<0?blue:red;
          for(const t of [-1,1]){
            const v=t<0?-33:26,u=37*s+t*5;
            g.fillStyle=c;g.beginPath();g.ellipse(u,v,33,t<0?24:32,.062,0,2*pi);g.fill();
            text(u,v+7,(s<0?'R':'L')+(t<0?'A':'V'),19,chalk);
          }
        }
      }else if(i===1){
        for(const s of [-1,1]){
          line(41*s,-54,0,111,s<0?blue:red);
          line(41*s,-17,28*s,-27,s<0?blue:red);
          line(41*s,-17,-24*s,-23,s<0?blue:red);
          stroke([[s*41-9,8+13*s],[s*41,8],[s*41+9,8+13*s]],chalk,3);
        }
      }else if(i===2){
        disk(0,0,61,navy);disk(0,0,51,'#e8c38e');
        for(let j=0;j<3;j++){
          stroke([[0,0],[8,-21],[6,-37],[0,-51]],navy,5);g.rotate(2*pi/3);
        }
      }else wave(-89,27,178,101,red);
    }else{
      if(i===0){
        stroke([[-61,10],[-61,41],[62,41],[62,-41],[-61,-41],[-61,-10]],navy,5);
        for(const s of [-1,1])line(s===1?-82:-73,s*10,s===1?42:23,0,navy);
        disk(0,-40,21,navy);disk(0,-40,16,gold);text(0,-35,'M',15,ink);
      }else if(i===1){
        fill(-50,-34,100,77,teal);
        for(const s of [-1,1]){
          fill(57*s-11,-37,22,80,ink);disk(28*s,-35,16,ink);disk(28*s,-36,10,alloy);
        }
        text(0,29,'↑',54,chalk);
      }else if(i===2){
        for(const [u,v,w,h] of [[-49,-58,98,21],[-71,-9,142,28],[-53,34,106,22]]){
          fill(u,v,w,h,blue);
          for(let j=0;j<5;j++)disk(u+w*(.1+.2*j),v+h/2,5,navy);
        }
      }else{
        g.fillStyle=honey;g.beginPath();
        for(const [a,b] of [[0,-63],[60,-31],[60,31],[0,63],[-60,31],[-60,-31]])g.lineTo(a,b);
        g.fill();
        stroke([[-60,-31],[0,1],[60,-31]],chalk,4);line(0,1,0,62,chalk);
      }
    }
    g.restore();
  }
  fill(0,0,1024,1024,chalk);
  fill(0,0,780,420,navy);
  text(390,63,bio?'How does the heart work?':'From model to machine',42,chalk);
  for(let i=0;i<4;i++){
    const x=i*256,c=colours[i];
    fill(x,420,254,332,'#f2f5ed');
    fill(x,420,254,62,c);
    text(x+127,464,titles[i],31,chalk);
    icon(x+127,568,i,1.04);
    for(let j=0;j<4;j++)fill(x+26,656+j*19,203-(j*19+i*37)%52,5,j===0?c:steel);
    if(!bio){
      const u=104+i*189;
      fill(u-79,101,158,157,chalk);
      icon(u,176,i,.82);
      text(u,304,titles[i],26,chalk);
      for(let j=0;j<6;j++)fill(u-57,331+j*10,105-j%4*10,4,colours[(i+1)%4]);
    }
  }
  if(bio){
    for(const s of [-1,1]){
      const x=390+244*s,c=s<0?'#74c8ff':'#ff9383';
      text(x,170,s<0?'Right side':'Left side',33,c);
      text(x,221,s<0?'to the lungs':'to the body',26,chalk);
    }
    icon(390,201,0,1.48);
    for(let i=0;i<5;i++)wave(54+i*134,362,134,68,'#82e8bd');
  }
  // Small plaques facing the approach to each model.
  for(let i=0;i<4;i++){
    const y=103*i+4;
    fill(785,y,235,96,colours[i]);
    text(902,y+34,bio?['Chambers','Static charge','Valves','Pulse'][i]:titles[i],24,chalk,216);
    text(902,y+74,(bio?['心腔','静电','瓣膜','脉搏']:['电路','驱动','组装','三维设计'])[i],26,chalk);
  }
  fill(0,756,1024,86,bio?teal:navy);
  text(512,818,bio?'CIRCULATION    •    心脏与循环':'ROBOTICS    •    机器人与编程',54,chalk,986);
  fill(0,845,1024,179,bio?'#ecf4ec':'#d8e3e6');
  if(bio){
    for(let i=0;i<51;i++)fill(i*20,845,1,179,'#d7a5a4');
    for(let i=0;i<9;i++)fill(0,845+i*20,1024,1,'#d7a5a4');
    for(let i=0;i<4;i++)wave(255*i,962,255,128,red);
  }else{
    stroke([[3,951],[122,951],[180,890],[374,890],[433,977],[619,977],[690,905],[905,905],[945,951],[1020,951]],ink,13);
    for(let i=0;i<4;i++)for(let j=0;j<8;j++)if((i+j)%2)fill(50+i*18,856+j*20,18,20,ink);
  }
}

function labWalls(W,b,shadow,bio){
  W.art('lab',1024,1024,g=>labArt(g,bio));
  // Paired white sliding boards, brass top channel, magnetic counters
  // and recessed display from the 2023 science demonstration.
  b(0,.834,.069,6.18,1.789,.127,brass);
  b(0,.886,.146,6.082,1.676,.033,ink);
  b(0,.799,.173,6.189,.06,.174,brass);
  b(0,.934,.183,2.819,1.548,.064,graphite);
  W.panel('lab',0,.974,.219,2.733,1.47,0,chalk,display);
  for(const s of [-1,1]){
    b(s*2.27,.904,.181,1.506,1.624,.064,chalk);
    b(s*3.12,2.629,.105,.228,.414,.18,ink);
    b(s*3.12,2.664,.204,.186,.334,.026,graphite);
    for(let i=0;i<9;i++)b((1.64+i%4*.049)*s,2.418-.05*Math.floor(i/4),.218,.038,.038,.012,paint[(i+4)%8]);
    for(let i=0;i<3;i++){
      const x=(2.234+i*.168)*s;
      b(x,.859,.218,.139,.019,.021,paint[i*2]);
    }
    W.panel('lab',2.194*s,1.317,.219,.594,.778,0,pearl,card(s<0?1:2));
  }
  b(0,2.715,.046,4.955,.399,.075,ink);
  W.panel('lab',0,2.733,.086,4.891,.366,0,chalk,heading);
  for(const z of [1.135,8.58])blueCurtain(W,4.431,z,1.397,'#2a6498');
  b(4.433,3.127,4.875,.044,.043,9.349,steel);
  b(-4.711,.855,5.915,.134,1.977,5.725,honey);
  b(-4.634,.899,5.915,.036,1.889,5.634,bio?navy:teal);
  for(let i=0;i<4;i++){
    const z=5.915+(1.5-i)*1.37;
    W.panel('lab',-4.606,1.066,z,1.142,1.521,pi/2,chalk,card(i));
    b(-4.592,2.502,z,.018,.042,.046,gold);
  }
  // Blue base cabinets, low continuous worktop and paper tubs.
  const colour=bio?'#3173a3':'#819b9c';
  b(0,.044,9.539,8.818,.747,.359,ink);
  b(0,.791,9.49,8.966,.075,.495,'#404951');
  shadow(0,9.49,8.935,.445);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.73;
    b(x,.067,9.359,.714,.699,.056,colour);
    b(x,.618,9.309,.154,.029,.066,steel);
    if(i%3===0&&(bio||Math.abs(x)>2)){
      b(x,.866,9.493,.572,.255,.382,'#d1dee2');
      b(x,1.12,9.493,.592,.035,.409,pearl);
      b(x,1.052,9.287,.129,.093,.031,'#d34524');
    }
  }
  for(const x of [-3.308,3.308]){
    b(x,1.295,9.671,1.903,1.469,.111,'#c8c9c1');
    for(let j=0;j<4;j++)b(x,1.296+j*.49,9.538,1.93,.037,.403,trim);
    for(let j=-1;j<=1;j++)b(x+j*.941,1.291,9.549,.041,1.526,.387,pearl);
    for(let i=0;i<3;i++)for(let k=0;k<8;k++){
      if((i+3*k)%7===2)continue;
      const u=x+(k-3.5)*.227,y=1.336+i*.49;
      b(u,y,9.471,.185,.243+.102*Math.cos(k*7+i),.236,paint[(k+2*i+(x>0?3:0))%8]);
      b(u,y+.063,9.347,.14,.056,.014,pearl);
    }
  }
  for(let i=0;i<4;i++)W.panel('lab',(i-1.5)*1.073,1.49,9.681,.918,1.181,pi,pearl,card(3-i));
  if(!bio)codingBenches(W,b);
}

// 408 · original sketches of a rover path and a digital component. Match
// the block on the printer bed to the part on the drawing grid.
function codingBenches(W,b){
  W.art('coding',1024,320,g=>{
    const {fill,disk,stroke,text}=drawing(g);
    fill(0,0,1024,320,'#eaf2f7');
    fill(0,0,1024,48,navy);
    text(256,34,'Rover project',24,chalk);
    text(768,34,'Block design',24,chalk);
    fill(0,48,169,272,'#c4d4e2');
    for(let j=0;j<6;j++){
      const c=[teal,blue,'#c35b37'][j%3];
      fill(12,61+j*42,144,35,c);
      text(84,85+j*42,['Start','Forward','Left 45°','Forward','Right 45°','Stop'][j],18,chalk);
    }
    stroke([[225,262],[225,184],[319,92],[435,92]],navy,8);
    for(const [x,y] of [[225,262],[225,184],[319,92],[435,92]]){
      disk(x,y,12,navy);disk(x,y,8,red);
    }
    fill(336,196,108,51,blue);
    for(const i of [-1,1])for(const j of [-1,1])fill(390+36*i-12,222+25*j-8,24,16,ink);
    fill(513,49,511,271,'#bbe1e8');
    g.save();g.beginPath();g.rect(513,49,511,271);g.clip();
    for(let i=-7;i<=7;i++)for(let j=0;j<2;j++){
      const x=768+74*i;
      stroke([[x,58],[x+(j?1:-1)*466,304]],'#67a4bd',2);
    }
    g.restore();
    const polygon=(c,...points)=>{
      g.fillStyle=c;g.beginPath();
      for(const [x,y] of points)g.lineTo(x,y);
      g.fill();
    };
    polygon('#d7782f',[637,136],[805,166],[805,268],[637,237]);
    polygon('#9d431a',[805,166],[887,109],[887,208],[805,268]);
    polygon('#fab85f',[637,136],[718,78],[887,109],[805,166]);
    for(const i of [-1,1]){
      const x=760+i*46,y=123+i*8;
      fill(x-25,y-25,50,26,'#df832f');
      for(const t of [0,-25]){
        g.fillStyle=t?'#ffd487':'#df832f';
        g.beginPath();g.ellipse(x,y+t,25,10,0,0,2*pi);g.fill();
      }
    }
  },true);
  for(const s of [-1,1]){
    const x=s*1.085;
    b(x,.866,9.547,.405,.027,.244,ink);
    b(x,.885,9.563,.074,.293,.053,graphite);
    b(x,.985,9.501,.749,.467,.051,graphite);
    W.panel('coding',x,1.006,9.473,.698,.42,pi,chalk,uv(s>0?515:2,2,507,315,320));
    b(x,.867,9.342,.49,.02,.153,ink);
    b(x-.354,.867,9.337,.055,.026,.083,graphite);
    // Only the top of each recessed key is visible from walking height.
    for(let i=0;i<5;i++)for(let j=-7;j<=7;j++){
      if(!i&&j&&Math.abs(j)<4)continue;
      W.plane('plain',x+.031*j,.889,9.289+i*.026,i||j ? .026 : .212,.021,steel);
    }
  }
}

function bench(W,b,shadow,x,z,i,bio){
  shadow(x,z,2.287,1.162);
  b(x,.704,z,2.379,.073,1.229,bio?'#41414a':i===0?'#d5dfd2':honey);
  b(x,.621,z,2.309,.083,1.158,alloy);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      b(x+s*1.077,.025,z+t*.497,.068,.608,.07,steel);
      b(x+s*1.077,.001,z+t*.497,.077,.062,.074,ink);
    }
    b(x+1.077*s,.13,z,.05,.046,1.025,steel);
    W.plane('lab',x+s*.993,.78,z+.357,.309,.411,pearl,card(i));
    b(x+s*.795,.778,z+.365,.013,.013,.184,paint[(i+3)%8],s*.151);
  }
  // The stands offset to the right leave room for components on the left.
  b(x+.963,.778,z-.474,.336,.029,.133,ink);
  b(x+.963,.807,z-.474,.318,.144,.021,navy);
  for(const s of [-1,1])W.panel('lab',x+.963,.814,z-.474+s*.012,.302,.129,s<0?pi:0,chalk,uv(787,i*103+6,230,92));
  chair(b,shadow,x-.557,z+.893);
  chair(b,shadow,x+.541,z+.844);
}

// Smooth elliptical sections for moulded classroom models. The two
// hemispheres share the equator and there is a single vertex at each pole.
function oval(W,x,y,z,rx,ry,rz,col,tilt=0,taper=0,material='plain'){
  const buf=W.buf(material),colour=W.lin(col),n=20,m=12;
  let last;
  for(let j=0;j<=m;j++){
    const t=pi*(j/m-.5),v=Math.sin(t),w=Math.cos(t),d=w*(1+taper*v);
    const ring=[];
    for(let i=0;i<(j===0||j===m?1:n);i++){
      const u=Math.cos(i*2*pi/n),q=Math.sin(i*2*pi/n);
      const slope=v*(1+taper*v)-taper*w*w;
      const normal=W.V(u*w/rx,slope/ry-u*w*tilt/rx,q*w/rz).normalize();
      // A soft horizontal reflection and the classroom window bank are
      // painted into the steel dome. It shares the existing metal batch.
      let tint=colour;
      if(material==='metal'){
        const gloss=Math.abs(u)>.4&&v>0&&v<.69&&i%3!==0?1.6:v<0?.56:v<.25?.28:1.1;
        tint=colour.map(a=>a*gloss);
      }
      ring.push(buf.v(x+u*rx*d+v*ry*tilt,y+ry*v,z+q*rz*d,...normal.toArray(),0,0,...tint));
    }
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n;
      if(j>1)buf.tri(last[i],last[k],ring[i%ring.length]);
      if(j<m)buf.tri(last[k%last.length],ring[k],ring[i]);
    }
    last=ring;
  }
}

// A continuous ring strip follows the bends in the vessel. Transport a
// perpendicular across the joins so adjacent sections meet at each bend.
function tube(W,points,r,c,n=10,cap=ink){
  const buf=W.buf('plain'),col=W.lin(c);
  const nodes=points.map(p=>W.V(...p));
  let normal=W.V(0,0,1),last;
  for(let i=0;i<nodes.length;i++){
    const p=nodes[i],axis=nodes[Math.min(i+1,nodes.length-1)].clone().sub(nodes[Math.max(i-1,0)]).normalize();
    if(Math.abs(axis.dot(normal))>.998)normal=W.V(1,0,0);
    const tangent=axis.clone().cross(normal).normalize();
    normal=tangent.clone().cross(axis);
    const ring=[];
    for(let j=0;j<n;j++){
      const a=2*pi*j/n,u=normal.clone().multiplyScalar(Math.cos(a)).addScaledVector(tangent,Math.sin(a));
      ring.push(buf.v(...p.clone().addScaledVector(u,r).toArray(),...u.toArray(),0,0,...col));
    }
    if(last)for(let j=0;j<n;j++){
      const k=(j+1)%n;
      buf.tri(last[j],last[k],ring[j],last[k],ring[j],ring[k]);
    }
    if(i===0||i===nodes.length-1){
      const face=axis.multiplyScalar(i?1:-1).toArray(),colour=W.lin(cap);
      const k=buf.v(...p.toArray(),...face,0,0,...colour);
      for(let j=0;j<n;j++){
        const a=2*pi*j/n;
        const rim=p.clone().addScaledVector(normal,r*Math.cos(a)).addScaledVector(tangent,r*Math.sin(a));
        buf.v(...rim.toArray(),...face,0,0,...colour);
      }
      for(let j=0;j<n;j++)buf.tri(k,k+1+j,k+1+(j+1)%n);
    }
    last=ring;
  }
}

// 405 · a non-graphic set of teaching aids. The colour convention is
// echoed by the diagrams above the worktops and on individual sheets.
function heart(W,b,x,z,sign){
  const y=1.233;
  const body=(a,h,d,...args)=>oval(W,x+a*sign,y+h,z+d*sign,...args);
  const pipe=(r,c,path)=>tube(W,path.map(([a,h,d])=>[x+a*sign,y+h,z+d*sign]),r,c);
  W.cyl('plain',x,.778,z,.252,.051,trim,24,.226);
  W.cyl('metal',x,.829,z,.027,.329,steel);
  W.cyl('metal',x,.829,z,.086,.045,steel,12,.035);
  const coral='#d94240',indigo='#3c6fba';
  body(.087,-.064,-.012,.158,.257,.163,coral,-.42*sign,.43);
  body(-.065,-.022,.044,.174,.2,.149,indigo,-.51*sign,.36);
  body(-.146,.108,-.031,.127,.114,.131,'#599bdd');
  body(.112,.109,-.064,.119,.121,.119,'#f16a5c');
  // Crown, arch and the three short branch tubes.
  pipe(.053,coral,[[-.038,.064,-.028],[-.059,.247,.006],[-.051,.3,.006],[-.024,.332,.001],
    [.016,.347,-.009],[.068,.339,-.024],[.107,.307,-.057],[.118,.242,-.112],[.087,.118,-.166]]);
  for(let i=-1;i<=1;i++)pipe(.019,coral,[[.018+.05*i,.341-.014*i*i,-.009],[.021+.074*i,.428-.019*i*i,-.005]]);
  pipe(.04,indigo,[[-.173,-.118,-.052],[-.202,.047,-.037],[-.17,.159,-.048],[-.17,.293,-.046]]);
  pipe(.044,blue,[[-.055,.05,.107],[.001,.198,.113],[.032,.228,.107],[.103,.26,.084],[.219,.272,.04]]);
  pipe(.012,gold,[[.058,.115,.132],[.094,.025,.166],[.127,-.045,.153],[.125,-.123,.137],[.128,-.191,.114]]);
  for(const s of [-1,1]){
    pipe(.023,coral,[[s*.098,.112,-.102],[s*.206,.126,-.119],[s*.281,.149,-.116]]);
    pipe(.008,gold,[[.092,.026,.164],[.082+.065*s,-.022,.176-.02*s],[.108+.091*s,-.061,.154-.037*s]]);
  }
  W.plane('lab',x,.78,z-.462,1.302,.233,chalk,mat);
}
function valves(W,b,x,z){
  for(let i=0;i<2;i++){
    const X=x+(i-.5)*.869;
    W.cyl('plain',X,.779,z,.356,.045,alloy,32);
    W.cyl('plain',X,.824,z,.323,.155,i?red:blue,32);
    W.cyl('plain',X,.98,z,.297,.016,ink,32);
    // Three crescent-shaped leaflets meet in the closed valve, with
    // the open one showing the same leaflets sitting back at the rim.
    for(let k=0;k<3;k++){
      const f=W.buf('plain'),colour=W.lin('#ffdda5');
      const point=(j,t)=>{
        const a=(k*2-1+2*j/12)*pi/3;
        const bow=Math.sin(j*pi/12);
        const r=.289-bow*t*(i?.115:.284);
        return [X+r*Math.sin(a),.998+bow*(.029+.066*t),z+r*Math.cos(a)];
      };
      for(let j=0;j<12;j++){
        const v=[point(j,0),point(j,1),point(j+1,1),point(j+1,0)];
        const normal=W.V(...v[2]).sub(W.V(...v[0])).cross(W.V(...v[3]).sub(W.V(...v[1]))).normalize();
        if(normal.y<0)normal.negate();
        const tex=[[0,0],[0,1],[1,1],[1,0]];
        f.quad(...v,normal.toArray(),tex,colour);
        f.quad(...v,normal.negate().toArray(),tex,W.lin('#ba8957'));
      }
      tube(W,Array.from({length:13},(_,j)=>point(j,1)),.006,honey,6,honey);
    }
  }
  b(x,.78,z-.468,1.584,.018,.158,navy);
  W.plane('lab',x,.8,z-.468,1.535,.137,chalk,[heading[2],heading[3],heading[0],heading[1]]);
}
function electrostatic(W,b,x,z){
  // Stand, equatorial seam, steel dome, vented controller and cable as
  // seen by the windows in Showcase photograph 6.
  b(x,.779,z,.488,.111,.373,'#204d75');
  W.cyl('metal',x,.89,z,.076,.566,alloy,20);
  oval(W,x,1.567,z,.219,.208,.219,'#c5d0d8',0,0,'metal');
  W.cyl('metal',x,1.56,z,.221,.011,steel,24);
  b(x-.442,.779,z,.374,.254,.383,'#a8a592');
  b(x-.442,1.033,z,.169,.026,.027,ink);
  for(let i=0;i<15;i++)b(x-.579+i*.016,.865,z+.195,.008,.08,.012,graphite);
  tube(W,[[x-.312,.902,z+.193],[x-.312,.906,z+.229],[x-.21,.89,z+.265],[x-.169,.868,z+.19]],.008,ink,6);
  W.plane('lab',x,.78,z-.43,1.572,.252,chalk,mat);
}

// 408 · an electronics kit on the left desk. A gridded base, a small
// red fan and loose leads are visible in the 2026 programme photograph.
function snapKit(W,b,x,z){
  const {cyl,plane}=W;
  // The programme shows clear square plinths catching the window light.
  // Approximate them with pale pads and uncapped undersides, no alpha pass.
  b(x,.778,z,.731,.018,.508,'#adbdd4');
  const bars=[[-2.5,1,4,1,blue],[2,1,5,1,red],[-4,-.5,1,2,teal],[4,-.5,1,2,teal],
    [-2.5,-2,4,1,blue],[2,-2,5,1,red]];
  for(const [a,d,w,h,c] of bars)b(x+a*.064,.804,z+d*.064,.064*w-.019,.018,.064*h-.019,c);
  for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){
    const u=x+i*.064,v=z+j*.064;
    const linked=bars.some(([a,d,w,h])=>Math.abs(i-a)<w/2&&Math.abs(j-d)<h/2);
    if(!linked)plane('plain',u,.797,v,.037,.037,'#dceaf2');
    cyl('metal',u,.796,v,.015,linked ? .035 : .009,linked?steel:alloy,6,.01,2);
  }
  cyl('metal',x+.129,.822,z-.128,.047,.051,alloy,14,.044,2);
  cyl('plain',x+.129,.873,z-.128,.021,.039,red,10);
  for(let j=0;j<3;j++){
    const a=2*pi*j/3;
    b(x+.129+.057*Math.sin(a),.894,z-.128+.057*Math.cos(a),.04,.008,.105,red,a,0,.24);
  }
  const rim=Array.from({length:25},(_,j)=>[x+.129+.109*Math.sin(j*pi/12),.897,z-.128+.109*Math.cos(j*pi/12)]);
  tube(W,rim,.004,red,6,red);
  b(x-.154,.822,z-.081,.154,.034,.11,graphite);
  // A pair of slack leads drapes over the near edge in the March 2026
  // photo. The bends and terminal positions are illustrative.
  for(const s of [-1,1]){
    cyl('metal',x-.108,.856,z-.081+s*.029,.011,.009,alloy,8,.009,2);
    const path=[[-.108,.864,-.081+s*.029],[-.147,.894,.034],[-.153,.852,.177],
      [-.126,.816,.25],[-.071,.789,.337+s*.037],[.01,.788,.36+s*.04],
      [.068,.811,.263],[.045,.858,.156],[.007,.891,.11],[-.028,.877,.134],
      [-.019,.846,.199],[.044,.839,.174],[.109,.854,.063],[.129,.841,-.108]];
    const cable=new CatmullRomCurve3(path.map(([u,y,v],i)=>W.V(x+u+s*.023*Math.sin(i*.63),y,z+v)));
    tube(W,cable.getPoints(39).map(p=>p.toArray()),.003,ink,5);
  }
  // Recess the parts and carry the white lip round all four sides.
  b(x-.742,.777,z-.153,.555,.13,.419,trim);
  b(x-.742,.907,z-.153,.519,.005,.384,alloy);
  for(let j=0;j<6;j++){
    const u=x-.9+.159*(j%3),v=z-.236+.164*Math.floor(j/3);
    b(u,.912,v,.126,.036,.073,paint[j]);
    for(const s of [-1,1])cyl('metal',u+.041*s,.948,v,.017,.011,steel,8,.014,2);
  }
  for(const u of [-1.008,-.821,-.662,-.476])b(x+u,.907,z-.153,.018,.075,.409,pearl);
  for(const d of [-.352,-.154,.046])b(x-.742,.907,z+d,.549,.075,.018,pearl);
  plane('lab',x+.653,.78,z-.17,.363,.463,pearl,card(0));
}
function rover(W,b,x,z){
  W.plane('lab',x,.781,z-.139,2.046,.469,chalk,mat);
  for(const s of [-1,1]){
    const X=x+s*.469,Z=z-.081;
    const p=(a,y,d,...args)=>b(X+a,.782+y,Z+d,...args);
    p(0,.067,0,.382,.063,.205,blue);
    p(-s*.056,.13,0,.216,.018,.179,teal);
    p(-s*.076,.148,0,.094,.039,.107,navy);
    // Faceted wheels, hub caps, blue gearboxes and two circular
    // transducers facing the direction of travel on the test mat.
    for(const t of [-1,1]){
      for(const a of [-.129,.129]){
        const axle=(start,end,r,c,n)=>tube(W,[[X+a,.848,Z+t*start],[X+a,.848,Z+t*end]],r,c,n,c);
        axle(.097,.147,.067,graphite,18);
        axle(.147,.154,.043,gold,14);
        axle(.154,.159,.015,ink,10);
        for(let j=0;j<10;j++){
          const u=2*pi*j/10;
          p(a+.064*Math.sin(u),.061+.064*Math.cos(u),.124*t,.023,.009,.054,ink,0,0,-u);
        }
      }
      p(.154*s,.129,.049*t,.027,.129,.026,alloy);
      tube(W,[[X+.161*s,1,Z+.049*t],[X+.218*s,1,Z+.049*t]],.031,steel,12);
      tube(W,[[X+.217*s,1,Z+.049*t],[X+.223*s,1,Z+.049*t]],.022,navy,12);
    }
    p(.156*s,.173,0,.02,.093,.191,teal);
    p(-.151*s,.135,0,.042,.061,.127,'#ed9a40');
    tube(W,[[X-.051*s,.964,Z],[X+.02*s,1.022,Z+.021],[X+.087*s,1.075,Z],[X+.146*s,1.006,Z]],.006,red,6);
  }
}
function printer(W,b,x,z){
  b(x,.779,z,.664,.139,.689,graphite);
  for(const s of [-1,1]){
    b(x+.292*s,.918,z,.046,.693,.061,ink);
    b(x+.292*s,.924,z+.037,.025,.675,.013,steel);
    b(x+.157*s,.925,z,.029,.026,.611,steel);
    b(x,.953,z+.144*s,.458,.044,.039,ink);
  }
  b(x,1.583,z,.652,.059,.07,graphite);
  b(x,.996,z,.445,.019,.441,'#4592b8');
  b(x,1.277,z+.054,.581,.051,.051,graphite);
  b(x,1.278,z+.085,.581,.016,.016,steel);
  b(x,1.204,z+.073,.121,.138,.097,ink);
  b(x,1.213,z+.13,.079,.107,.017,'#d46a30');
  for(let i=0;i<6;i++)b(x,1.223+i*.014,z+.139,.067,.007,.005,graphite);
  W.cyl('metal',x,1.176,z+.097,.008,.028,brass,8,.021);
  // Matching printed blocks and the sample on the bed.
  for(const [X,Y,Z] of [[x,1.015,z+.079],[x-.684,.779,z-.204],[x-.54,.779,z+.077]]){
    b(X,Y,Z,.149,.121,.11,'#d87936');
    for(let j=0;j<7;j++)b(X,Y+.012*j,Z+.056,.149,.003,.003,'#f5a14d');
    for(const s of [-1,1])W.cyl('plain',X+.041*s,Y+.121,Z,.021,.022,'#ec9042',10);
  }
  const u=x+.462;
  W.cyl('plain',u,.78,z-.253,.158,.224,'#e77a27',20);
  for(const y of [.779,1.004])W.cyl('plain',u,y,z-.253,.172,.028,graphite,20);
  W.cyl('metal',u,1.033,z-.253,.041,.008,steel);
  tube(W,[[u,1.038,z-.253],[u,1.475,z-.225],[u-.065,1.735,z],[x+.179,1.787,z+.12],[x,1.74,z+.121],[x,1.337,z+.115]],.004,'#ed8632',6);
  W.panel('lab',x,.812,z+.347,.167,.075,0,chalk,uv(787,315,230,92));
}
function arm(W,b,x,z){
  // A rotating pedestal and two linked jaws hold one of the ten cubes.
  const part=(u,y,v,w,h,d,c)=>b(x+u,y,z+v,w,h,d,c);
  const armColour='#e3923e';
  W.cyl('metal',x-.256,.778,z,.25,.085,graphite,18,.217);
  W.cyl('plain',x-.256,.864,z,.165,.147,armColour,16,.115);
  for(const s of [-1,1]){
    const bar=(a,y,u,h,c)=>W.beam('plain',W.V(x+a,y,z+.09*s),W.V(x+u,h,z+.09*s),.099,.051,c);
    bar(-.256,1.008,-.46,1.442,armColour);
    bar(-.46,1.442,.146,1.324,armColour);
    bar(.146,1.324,.338,1.123,graphite);
    for(const [u,y] of [[-.256,1.007],[-.46,1.442],[.146,1.324],[.338,1.123]]){
      part(u,y-.057,.09*s,.114,.114,.097,navy);
      part(u,y-.036,.139*s,.072,.072,.011,alloy);
    }
    part(.338,.959,.063*s,.071,.139,.022,steel);
    part(.338,.958,.043*s,.071,.029,.047,graphite);
  }
  part(.338,.977,0,.065,.067,.065,red);
  for(let i=0;i<10;i++)part(.311+(i%5)*.104,.778,-.324+.095*Math.floor(i/5),.08,.08,.08,paint[(i+2)%8]);
  tube(W,[[x-.344,.923,z],[x-.56,1.221,z-.064],[x-.553,1.526,z-.036],[x-.403,1.593,z+.012],
    [x+.156,1.416,z],[x+.343,1.148,z]],.011,graphite,6);
}

export function makeTechRoom(W,id){
  const {block:b,shadow}=roomShell(W,width,depth,height,{doorway:{z:doorZ,width:1.3,height:2.4}});
  lessonDoor(W,depth);
  if(id==='computing')return computerRoom(W,b,shadow);
  const bio=id==='heart';
  labWalls(W,b,shadow,bio);
  const projects=bio?[heart,electrostatic,valves,heart]:[snapKit,rover,arm,printer];
  for(const [i,project] of projects.entries()){
    const x=i%2?1.97:-1.97,z=i<2?3.176:6.587;
    bench(W,b,shadow,x,z,i,bio);
    project(W,b,x,z,i<2?-1:1);
  }
}
