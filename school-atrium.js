// The Lower Elementary courtyard and open corridors above it. Coordinates
// are relative to the centre of the 20.8 x 24 m yard in academy-site.js.
// The rounded classroom bays follow footprint 767, facing north.
import {DoubleSide,MeshLambertMaterial,RepeatWrapping} from './lib/three.module.min.js';

export const atriumViews=[
  [-9.064,5.443,-7.12,121,-6,46],
  [4.27,1.23,3.23,325,9,58],
  [6.52,1.351,6.41,57,2,48],
  [-9.72,8.626,-7.941,170,-8,63],
  [-3.19,1.56,7.242,14,7,60],
  [.17,1.387,-15.819,184,-1,59],
  [1.39,1.53,-7.964,347,8,55]
];

const pi=Math.PI,fh=3.6,roof=3*fh,white='#f4f3ee',rail='#c5cfd2';
const pearl='#fffaf2',turquoise='#42aabc',shade='#c0c5bf',ink='#294245';
const arc=[ [10.4,12],[7.3,10.4],[4.2,9.4],[-.2,8.9],[-4.4,9.4],[-7.4,10.4],[-10.4,12] ];
const rnd=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const coords=[[0,0],[1,0],[1,1],[0,1]];

function tiles(W){
  const n=W.compact?1024:1536,rand=rnd(767);
  W.art('court',n,n,(g,w,h)=>{
    g.scale(w/20.8,h/24);g.translate(10.4,12);
    g.fillStyle='#a1988b';g.fillRect(-10.4,-12,20.8,24);
    // Warm pink fields over the grid of much smaller off-white squares.
    for(let i=-65;i<65;i++)for(let j=-75;j<75;j++){
      const salmon=(Math.floor((i+69)/15)+Math.floor((j+75)/15))%3===1;
      const d=Math.floor(rand()*16);
      g.fillStyle=salmon?'rgb('+(203+d)+' '+(170+d)+' '+(153+d)+')':
        'rgb('+(208+d)+' '+(201+d)+' '+(183+d)+')';
      g.fillRect(.16*i,.16*j,.148,.148);
    }
    // Faded ground games. Individual letters and numbers in the old
    // picture are indistinct, so use simple painted squares and arrows.
    for(let row=-1;row<=1;row++){
      const x=row*4.56;
      for(let j=0;j<3;j++){
        const y=-6.1+j*3.9;
        for(let i=0;i<7;i++){
          g.strokeStyle=j===0?'#498bb976':j===1?'#c1a03492':'#be5b4a95';
          g.lineWidth=.046;
          g.strokeRect(x-.31,y+i*.52,.62,.452);
          if(i%2){
            g.beginPath();g.arc(x,y+i*.52+.21,.105,0,2*pi);g.stroke();
          }
        }
        g.strokeStyle='#ac504eac';g.beginPath();
        g.moveTo(x+1.251,y+.127);g.lineTo(x+1.251,y+1.56);
        g.lineTo(x+.927,y+1.146);g.moveTo(x+1.251,y+1.56);
        g.lineTo(x+1.563,y+1.146);g.stroke();
      }
    }
    for(let i=0;i<6300;i++){
      g.fillStyle=i%2?'#beaf9f67':'#e2decd46';
      g.fillRect(rand()*20.8-10.4,rand()*24-12,.124,.031);
    }
    // The sunny patch narrows against the curved building. Bake it to
    // the same surface so the coloured markings stay under the shadow.
    g.fillStyle='#3c464e37';g.beginPath();g.moveTo(-10.42,3.34);
    g.lineTo(6.37,8.98);g.lineTo(8.16,1.36);g.lineTo(10.42,.78);
    g.lineTo(10.42,12.04);g.lineTo(-10.42,12.04);g.closePath();g.fill();
    for(const [x,z,X,Z] of [[-10.4,0,-4,0],[10.4,0,7,0],[0,-12,0,-7.4],[0,9.7,0,7.3]]){
      const a=g.createLinearGradient(x,z,X,Z);
      for(const [t,c] of [[0,'#1c303c99'],[.408,'#1c2b323f'],[1,'#32465600']])a.addColorStop(t,c);
      g.fillStyle=a;g.fillRect(-10.4,-12,20.8,24);
    }
    for(const s of [-1,1])for(const t of [-7.58,0,7.58])for(const k of [-1,1]){
      const x=s*8.831,z=t+k*2.57;
      const a=g.createRadialGradient(x,z,.147,x,z,.928);
      a.addColorStop(0,'#172a3e9b');a.addColorStop(1,'#22304200');
      g.fillStyle=a;g.fillRect(x-1,z-1,2,2);
    }
    g.fillStyle='#74604b';g.fillRect(-10.4,-10.276,21,.046);
    for(const x of [-8.69,8.69])g.fillRect(x,-12,.071,24);
  });
  W.plane('court',0,0,0,20.8,24);
}

function art(W){
  const rand=rnd(111);
  W.art('sash',128,192,(g,w,h)=>{
    const t=g.createLinearGradient(0,0,0,h);
    t.addColorStop(0,'#4a6266');t.addColorStop(.354,'#708689');
    t.addColorStop(.372,'#425c61');t.addColorStop(1,'#243f45');
    g.fillStyle=t;g.fillRect(0,0,w,h);
    for(let i=0;i<22;i++){
      g.fillStyle=i%2?'#20373d40':'#ffffff0c';
      g.fillRect(rand()*128,0,3+rand()*6,192);
    }
    g.fillStyle='#e1f2ef12';g.beginPath();g.moveTo(0,0);g.lineTo(117,0);
    g.lineTo(45,192);g.lineTo(0,192);g.fill();
  });
  W.art('blocks',256,256,(g,w,h)=>{
    // Pebbled glass blocks, with a dark distorted centre and double rim.
    g.fillStyle='#bacfc5';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*64,y=j*64;
      const t=g.createLinearGradient(x,y,x+58,y+58);
      for(const [f,c] of [[0,'#f2eee3'],[.31,'#aac2b9'],[.66,'#659792'],[1,'#c6cec1']])t.addColorStop(f,c);
      g.fillStyle=t;g.fillRect(x+2,y+2,60,60);
      g.lineWidth=3;g.strokeStyle='#75a39d';g.strokeRect(x+3,y+3,58,58);
      g.lineWidth=2;g.strokeStyle='#e3ede0';g.strokeRect(x+8,y+8,48,48);
      for(let r=0;r<62;r++){
        g.fillStyle=r%3?'#faf8e633':'#173b3938';
        g.beginPath();g.arc(x+12+rand()*40,y+12+rand()*39,1+rand()*5,0,pi*2);g.fill();
      }
    }
  });
  W.mats.blocks.map.wrapS=W.mats.blocks.map.wrapT=RepeatWrapping;
  W.art('prints',768,512,g=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()};
    const poly=(c,...q)=>{
      g.beginPath();for(let j=0;j<q.length;j+=2)g.lineTo(q[j],q[j+1]);g.closePath();g.fillStyle=c;g.fill();
    };
    // Original artwork on the column posters, eight different designs.
    const names=['春日','夏荷','秋林','冬晴','阅读','探索','友谊','梦想'];
    const en=['SPRING','SUMMER','AUTUMN','WINTER','READ','EXPLORE','FRIENDS','DREAM'];
    const palette=['#cf5d72','#4d937a','#ba692e','#486d92','#b45054','#43558d','#4a938e','#5d7cc3'];
    for(let i=0;i<8;i++){
      g.save();g.translate((i%4)*192,Math.floor(i/4)*256);
      const c=palette[i],d=palette[(i+2)%8];
      rect(0,0,192,256,'#fff9e5');rect(7,8,178,240,c);rect(11,12,170,232,'#fffcf1');
      g.fillStyle=c;g.textAlign='center';g.font='bold 30px sans-serif';g.fillText(names[i],96,52);
      g.font='bold 12px sans-serif';g.fillText(en[i],96,71);
      dot(96,146,64,'#d7e2de');
      dot(121,122,27,'#f9d075');
      if(i<4){
        poly('#3e5b5a',61,189,95,127,101,128,74,203);
        for(let j=0;j<46;j++){
          const x=96+(rand()-.5)*91;
          dot(x,141+(rand()-.5)*54+(96-x)*.264,2+rand()*10,j%2?c:'#f4d9b0');
        }
        for(let j=0;j<13;j++)dot(37+rand()*118,181+rand()*21,1+rand()*4,c);
      }else{
        poly(d,37,151,95,166,155,145,138,176,95,195,56,182);
        poly(c,38,138,89,128,96,163,132,142,163,141,125,168,85,172);
        poly('#fff9e6',48,132,78,141,95,161,126,133,149,133,95,169);
        for(let j=0;j<18;j++)dot(24+rand()*142,81+rand()*43,1+rand()*4,c);
      }
      for(let j=0;j<3;j++)rect(65-j*7,217+j*6,62+j*14,1.62,d);
      g.restore();
    }
  });
  W.art('lawns',512,320,g=>{
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,pi*2);g.fillStyle=c;g.fill()};
    rect(0,0,512,320,'#c4e4ef');
    rect(0,103,512,112,'#e8e7e0');rect(173,77,166,105,'#f4f2e9');
    rect(168,74,176,6,'#e3ded5');
    for(let i=0;i<21;i++)for(let j=0;j<3;j++){
      if(i>7&&i<13)continue;
      rect(i*25+5,114+j*28,16,17,'#859699');
    }
    rect(200,122,112,71,ink);dot(256,122,56,ink);
    rect(199,69,114,16,'#f1efe9');rect(214,135,86,57,'#6c8583');
    rect(0,193,512,127,'#cabbaa');
    for(let i=0;i<85;i++){
      const x=rand()*512;
      if(x>168&&x<344)continue;
      dot(x,123+rand()*76,rand()*19+8,i%2?'#638352':'#81a464');
    }
    g.fillStyle='#729057';g.beginPath();g.ellipse(256,237,230,26,0,0,pi*2);g.fill();
    for(let j=0;j<12;j++)rect(0,269+j*4,512,.7,'#998c73');
  },true);
}

function edge(W,x,z,yaw){
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  const p=(u,y,v)=>[x+nz*u+nx*v,y,z-nx*u+nz*v];
  const b=(u,y,v,w,h,d,c=white,m='plain')=>W.box(m,...p(u,y,v),w,h,d,c,yaw);
  const panel=(u,y,v,w,h,c,m='plain',uv=coords)=>
    W.panel(m,...p(u,y,v),w,h,yaw,c,uv);
  const poster=(u,y,v,w,h,id)=>{
    const k=id%8,t=k%4*.25,a=1-.5*Math.floor(k/4);
    b(u,y-.068,v,w+.107,h+.136,.069,'#8f5a60');
    panel(u,y,v+.039,w,h,pearl,'prints',[[t+.002,a-.497],[t+.248,a-.497],[t+.248,a-.003],[t+.002,a-.003]]);
  };
  const pane=(u,y,v,w,h,n=6,decor=false)=>{
    panel(u,y-.044,v,w+.11,h+.107,'#d3d4ca');
    panel(u,y,v+.013,w,h,'#fcffff','sash');
    if(decor){
      const colors=['#dbe796','#92c9bc','#f0d9a1','#82b6d6'];
      for(let i=0;i<n;i++){
        const X=u+w*((i+.5)/n-.5);
        panel(X,y+.054,v+.017,w/n-.06,.514,colors[decor%4]);
        const a=((i+decor)%8)/8;
        panel(X,y+.136,v+.019,.267,.373,'#ffffff','studentWork',
          [[a+.003,0],[a+.122,0],[a+.122,1],[a+.003,1]]);
      }
    }
    for(let i=0;i<=n;i++)b(u+w*(i/n-.5),y,v+.044,.039,h,.056,rail,'metal');
    for(const t of [0,.34,.727,1])b(u,y+t*h-.027,v+.061,w+.061,.049,.061,rail,'metal');
    b(u,y-.116,v+.062,w+.16,.076,.188,shade);
  };
  const door=(u,y)=>{
    b(u,y,.062,1.247,2.754,.119,'#344548');
    b(u,y+.021,.127,1.117,2.271,.057,'#336c6d');
    b(u,y+.932,.166,.316,1.14,.026,'#263f43');
    b(u,y+2.31,.155,1.136,.353,.041,'#51676c');
    b(u,y+2.249,.176,1.14,.051,.062,rail);
    b(u+.429,y+.913,.204,.041,.194,.045,rail,'metal');
    b(u+.374,y+1.045,.235,.144,.031,.053,rail,'metal');
    b(u-.755,y+1.791,.054,.265,.132,.056,'#334e53');
    panel(u-.755,y+1.838,.086,.135,.014,pearl);
  };
  const glass=(u,y,v,w,h)=>{
    b(u,y-.061,v-.048,w+.06,h+.11,.117,shade);
    panel(u,y,v+.022,w,h,'#fbffff','blocks',[[0,0],[w/.798,0],[w/.798,h/.798],[0,h/.798]]);
  };
  return {b,panel,poster,pane,door,glass,p};
}

function walkway(W,wall,len,north=false){
  const {b,panel,pane,door,glass,poster,p}=wall;
  const east=p(0,0,0)[0]>0;
  if(!north)b(0,-.082,-.138,len,roof+.885,.277,'#e3e4df');
  else{
    b(6.2,-.08,-.143,8.4,roof+.861,.287,'#e1e4e2');
    b(-5.385,-.08,-.143,6.77,roof+.861,.287,'#e1e4e2');
    b(-10.245,-.08,-.143,.31,roof+.861,.287,'#e1e4e2');
    b(0,3.215,-.149,4.2,roof-2.46,.299,'#dce0dd');
  }
  b(0,roof-.252,.899,len,.29,1.88,'#d8dbd9');
  b(0,roof+.013,1.56,len,.347,.24,'#edece5');
  b(0,roof+.361,1.615,len,.068,.281,white);
  b(0,.002,.836,len,.056,1.697,'#d6ceb9');
  for(let i=-4;i<=4;i++)b(i*len/9,roof+.034,.924,.121,.164,2.24,shade);
  for(const y of [0,fh,2*fh]){
    const l=len/2,t=y+(y?.011:.062),D=y?1.569:1.695;
    const u=-l+(!north&&east?1.696:0),v=l-(!north&&!east?1.696:0);
    const q=(v-u)/1.18;
    W.buf('galleryTile').quad(p(u,t,0),p(v,t,0),p(v,t,D),p(u,t,D),[0,1,0],
      [[0,1],[q,1],[q,0],[0,0]],W.lin(white));
    if(!north)b(0,y+.049,.031,len,.097,.067,shade);
    else if(y)b(.815,y+.049,.031,len-1.63,.097,.067,shade);
    if(y){
      b(0,y-.219,.899,len,.226,1.769,'#d3d5cf');
      // Return at the corners of the void. Each side gallery continues
      // behind the north railing to the stair landing.
      const m=north?0:east?.8075:-.8075,w=len-(north?3.23:1.615);
      b(m,y-.245,1.619,w,1.137,.175,turquoise);
      b(m,y+.878,1.615,w,.038,.193,'#8cc4c0');
      for(const h of [1.032,1.214])b(m,y+h,1.607,w,.042,.048,rail,'metal');
      for(let k=-10;k<=10;k++)b(m+k*w/21,y+.91,1.61,.043,.311,.043,rail,'metal');
      for(let k=-15;k<=15;k++)panel(m+k*w/31,y-.218,1.709,.011,1.11,'#3a9eac');
    }
    // Trough lights under the galleries. Narrow shadow below each slab.
    b(0,y+fh-.356,.043,len,.143,.082,'#bdc5c1');
    for(let i=-2;i<=2;i++){
      const u=i*len/5;
      b(u,y+fh-.329,.846,1.293,.095,.163,shade);
      b(u,y+fh-.348,.846,1.218,.021,.099,'#f1f8f6','glow');
    }
    if(north){
      if(y)pane(0,y+.91,.084,3.37,1.875,5);
      for(const s of [-1,1]){
        glass(4.09*s,y+.237,1.619,3.29,3.071);
        pane(s<0?-7.291:7.42,y+.883,.073,s<0?2.556:2.865,1.926,5,y?0:s+2);
        if(s>0)door(9.43,y);
        else{
          b(-9.43,y+2.54,-.143,1.32,1.06,.287,'#e1e4e2');
          b(-9.43,y+2.475,.012,1.451,.091,.125,'#266268');
          for(const u of [-10.09,-8.77])b(u,y,.004,.073,2.5,.134,'#266268');
          panel(-9.43,y+2.607,.023,.92,.29,white,'stairSigns',[[0,.751],[1,.751],[1,.999],[0,.999]]);
        }
      }
    }else{
      for(let j=-1;j<=1;j++){
        const u=j*7.58;
        pane(u,y+.881,.074,4.36,1.912,6,y?0:2+j);
        door(u-3.33,y);
        for(let k=0;k<3;k++)panel(u+2.795,y+1.22+k*.301,.061,.354,.239,shade);
      }
    }
  }
  const pier=(u,k)=>{
    b(u,0,1.536,.923,roof+.563,.631,white);
    b(u,.002,1.531,.955,.173,.694,'#c6b6aa');
    b(u,roof+.534,1.547,.981,.114,.676,shade);
    b(u,2*fh+.917,1.92,.147,2.603,.183,white);
    if(k>=0)poster(u,.576,1.861,.738,1.34,k);
  };
  if(north){
    for(const s of [-1,1]){
      pier(s*2.003,-1);pier(s*5.873,-1);
      b(s*3.951,.142,1.627,3.23,.137,.109,white);
    }
  }else{
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
      const u=i*7.58+s*2.57;
      if(Math.abs(u)>9.038)continue;
      pier(u,s<0?i+2:-1);
    }
    pier(8.556,4);pier(-8.615,5);
  }
}

// The north-west door opens into an inferred return stair behind the
// gallery. The two landings are clear across their full width so the
// player can turn without backing into the centre rail.
function galleryStairs({box,beam,panel,V}){
  const b=(...p)=>box('plain',...p);
  b(-8.68,-.153,-16.18,3.05,.145,5.29,'#969e9c');
  b(-8.68,0,-18.87,3.15,roof,.13,pearl);
  b(-8.68,roof-.16,-15.47,3.13,.161,6.85,white);
  for(const d of [-1,1]){
    const x=-8.68+d*1.56;
    b(x,-.12,-15.51,.138,roof+.12,6.839,'#dbe2dc');
    b(x-d*.08,.048,-15.51,.046,.101,6.811,shade);
  }
  for(let i=0;i<3;i++){
    const y=i*fh,v=(2-i)*.25;
    b(-8.68,y-.146,-12.78,3.048,.161,1.56,'#d6cbb7');
    b(-8.68,y+3.26,-12.78,.84,.052,.28,shade);
    box('glow',-8.68,y+3.245,-12.78,.792,.034,.247,'#fff5d7');
    panel('stairSigns',-7.88,y+1.148,-12.302,1.18,.371,pi,white,
      [[0,v+.001],[1,v+.001],[1,v+.249],[0,v+.249]]);
    if(i===2)break;
    b(-8.68,y+1.653,-18,3.058,.164,1.62,'#d6cbb7');
    box('glow',-8.68,y+2.651,-18.773,2.47,1.783,.061,'#e4f5f4');
    for(let k=-2;k<=2;k++)b(-8.68+k*.608,y+2.633,-18.723,.041,1.813,.044,rail);
    for(const h of [2.614,3.127,4.441])b(-8.68,y+h,-18.721,2.508,.051,.056,rail);
    for(const d of [-1,1]){
      const x=-8.68+.75*d;
      for(let j=0;j<11;j++){
        const z=-13.725-.33*j,t=y+1.8*(d<0?(j+1)/11:2-j/11);
        b(x,t-.241,z,1.492,.256,.33,'#b6aaa1');
        b(x,t-.012,z,1.493,.031,.337,'#d5cdbc');
        b(x,t+.017,z-d*.131,1.487,.005,.038,'#a87942');
        if(j%2===0)b(x-d*.69,t,z,.042,.951,.04,rail);
      }
      const Y=y+(d<0?0:3.6);
      for(const s of [-1,1])beam('metal',V(x+.692*s,Y+.996,-13.56),
        V(x+.692*s,y+2.796,-17.19),.047,.054,turquoise);
    }
  }
  for(const [x,y] of [[-7.93,0],[-9.43,7.2]]){
    b(x,y,-13.542,1.479,.887,.098,turquoise);
    b(x,y+.878,-13.542,1.493,.072,.124,rail);
  }
}

function bow(W){
  // The curved school face in the right-hand corner of the photo.
  // Close the rear faces to avoid slots between the projecting bays.
  for(let i=1;i<arc.length;i++){
    const [x,z]=arc[i-1],[X,Z]=arc[i];
    const w=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x);
    const {pane,b,poster}=edge(W,(X+x)/2,(Z+z)/2,yaw);
    b(0,-.073,-.29,w+.231,roof+.642,.586,'#e3e3e0');
    b(0,.01,.341,w+.023,.076,.794,'#cfbfad');
    pane(0,.849,.043,w-.97,1.943,4);
    b(0,fh-.251,.41,w+.062,fh+.264,.822,turquoise);
    pane(0,fh+.795,.842,w-.987,1.96,4);
    b(0,fh*2-.017,.451,w+.061,.151,.976,white);
    pane(0,fh*2+.875,.043,w-.82,2.066,4);
    b(0,2*fh+.134,.84,w+.042,.073,.064,rail,'metal');
    b(0,roof-.196,.48,w+.122,.529,1.125,white);
    b(0,roof+.31,.582,w+.039,.073,1.04,shade);
    for(const s of [-1,1]){
      const u=s*(w/2-.212);
      b(u,.018,.492,.473,2*fh+.143,.979,white);
      b(u,2*fh,.206,.389,fh+.208,.443,white);
      if(s===1&&i%2)poster(u-.196,.711,1.015,.567,1.194,4+i);
    }
  }
}

function hall(W){
  const {box,panel}=W;
  // The entrance view through the paired columns towards the round lawn.
  box('plain',0,-.119,-15.51,4.202,.136,7.021,'#c4bcae');
  box('plain',0,3.131,-15.45,4.239,.186,7.23,shade);
  panel('lawns',0,.02,-18.866,4.12,3.126);
  for(const s of [-1,1]){
    box('plain',2.045*s,-.095,-15.5,.13,3.326,7.017,'#dedcd4');
    box('plain',1.92*s,0,-15.5,.147,.159,7.05,'#b8aa9e');
    for(let i=0;i<3;i++){
      const z=-12.96-i*2.253;
      W.cyl('plain',1.722*s,.015,z,.192,3.162,'#e4e1d7',14);
      W.cyl('plain',1.722*s,.015,z,.236,.184,shade,14);
      edge(W,1.972*s,z-.814,-s*pi/2).poster(0,.676,.057,.748,1.284,i+(s>0?4:1));
    }
  }
  W.buf('galleryTile').quad([-1.986,.021,-12],[-1.986,.021,-18.837],[1.986,.021,-18.837],[1.986,.021,-12],
    [0,1,0],[[0,0],[4.34,0],[4.34,1],[0,1]],W.lin('#dbdcdc'));
  box('plain',0,3.056,-15.49,1.37,.073,.164,white);
  box('glow',0,3.028,-15.49,1.31,.031,.124,'#fff8dc');
  for(let i=-2;i<=2;i++)box('metal',i*.943,.015,-18.813,.067,3.179,.066,rail);
  for(const y of [.032,2.597,3.074])box('metal',0,y,-18.794,4.16,.051,.073,rail);
}


function walkwayFinish(W){
  W.art('galleryTile',160,256,(g,w,h)=>{
    const r=rnd(543);
    g.fillStyle='#b5ada5';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<6;j++){
      const l=Math.floor(r()*9);
      g.fillStyle='rgb('+(201+l)+' '+(196+l)+' '+(184+l)+')';
      g.fillRect(i*w/4+.75,j*h/6+.75,w/4-1,h/6-1);
    }
    const t=g.createLinearGradient(0,0,0,h);
    for(const [a,c] of [[0,'#1a303b72'],[.099,'#1a303b32'],[.53,'#1a303b12'],[.88,'#2d374218'],[1,'#222e3c77']])
      t.addColorStop(a,c);
    g.fillStyle=t;g.fillRect(0,0,w,h);
    g.fillStyle='#7a7776';g.fillRect(0,235,w,3);
  });
  W.mats.galleryTile.map.wrapS=RepeatWrapping;
  W.art('studentWork',512,128,g=>{
    const r=rnd(432);
    for(let i=0;i<8;i++){
      const x=64*i;
      g.fillStyle=['#f9f0d8','#e8f2f3','#f2f3dd'][i%3];g.fillRect(x,0,64,128);
      const col=['#df7669','#80a15b','#5185a3','#c88f45'][i%4];
      g.fillStyle=col;g.fillRect(x+9,8,46,4);
      for(let j=0;j<11;j++){
        g.fillStyle=j%3?col:'#f0c870';g.beginPath();
        g.arc(x+16+32*r(),36+26*r(),3+9*r(),0,pi*2);g.fill();
      }
      g.fillStyle='#709060';g.fillRect(x+31,61,2,18);
      g.fillStyle='#818a91';
      for(let j=0;j<4;j++)g.fillRect(x+10,85+j*8,27+14*r(),1.4);
    }
  });
}

function flowers(W){
  W.mats.plant=new MeshLambertMaterial({vertexColors:true,side:DoubleSide});
  const r=rnd(341),leaf=W.buf('plant');
  const cols=['#5c8455','#3e6b49','#759951','#58824f','#689457'].map(W.lin);
  for(const s of [-1,1])for(const [X,Z,y] of [[2.418,-9.687,0],[9.774,s*1.948,.057],[9.718,s*6.072,.057]]){
    const x=s*X,z=Z;
    W.cyl('plain',x,y,z,.184,.316,'#826c58',10,.243);
    W.cyl('plain',x,y+.303,z,.249,.044,'#967a63',10);
    W.cyl('plain',x,y+.349,z,.232,.013,'#625745',10);
    for(let k=0;k<48;k++){
      const a=2.399*k,dx=Math.cos(a),dz=Math.sin(a);
      const h=.284+.558*r(),w=.255+.212*r(),d=.043+.031*r();
      const p=(t,u)=>{
        const v=d*Math.sin(pi*t)*u;
        return [x+dx*w*t-dz*v,y+.361+h*Math.sin(t*1.9)-.088*t,z+dz*w*t+dx*v];
      };
      for(let i=0;i<4;i++){
        const t=.25*i,T=t+.25;
        leaf.quad(p(t,-1),p(t,1),p(T,1),p(T,-1),[-dx*.61,.79,-dz*.61],coords,cols[k%5],undefined,[.56+t*.4,.67+t*.32,1,1]);
      }
    }
  }
}

export function makeAtrium(W){
  tiles(W);
  art(W);
  walkwayFinish(W);
  W.art('stairSigns',240,304,g=>{
    g.fillStyle='#155659';g.fillRect(0,0,240,304);
    g.textAlign='center';g.fillStyle='#fff5e3';g.font='bold 35px sans-serif';
    for(const [i,label] of ['楼梯  Stairs','1F   庭院','2F   连廊','3F   连廊'].entries())g.fillText(label,120,51+i*76);
  },true);
  galleryStairs(W);
  for(const s of [-1,1])walkway(W,edge(W,s*10.4,0,-s*pi/2),24);
  walkway(W,edge(W,0,-12,0),20.8,true);
  bow(W);
  hall(W);
  flowers(W);
}
