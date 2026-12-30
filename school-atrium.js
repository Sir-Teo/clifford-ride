// The Lower Elementary courtyard and open corridors above it. Coordinates
// are relative to the centre of the 20.8 x 24 m yard in academy-site.js.
// The rounded classroom bays follow footprint 767, facing north.
import {DoubleSide,MeshLambertMaterial,RepeatWrapping} from './lib/three.module.min.js';

import {anniversary,anniversaryFloor,anniversaryPrints} from './school-anniversary.js';

export const atriumViews=[
  [-9.064,5.443,-7.12,121,-6,46],
  [4.27,1.23,3.23,325,9,58],
  [6.52,1.351,6.41,57,2,48],
  [-9.72,8.626,-7.941,170,-8,63],
  [-3.19,1.56,7.242,14,7,60],
  [2.45,1.387,-10.33,0,3,64],
  [4.469,1.53,-5.136,344,6,55],
  [-7.1,1.54,0,90,8,69]
];

const pi=Math.PI,fh=3.6,roof=3*fh,white='#f4f3ee',rail='#c5cfd2';
const pearl='#fffaf2',turquoise='#42aabc',shade='#c0c5bf',ink='#294245';
const arc=[ [10.4,12],[7.3,10.4],[4.2,9.4],[-.2,8.9],[-4.4,9.4],[-7.4,10.4],[-10.4,12] ];
// The rectangular tile mesh also reaches underneath the curved bays.
function bowDepth(x){
  for(let i=1;i<arc.length;i++){
    const [u,v]=arc[i-1],[a,b]=arc[i];
    if(x>=a)return v+(x-u)*(b-v)/(a-u);
  }
  return -Infinity;
}
export function behindBow(x,z){
  return z>=8.63&&z>bowDepth(x)-.23;
}
const rnd=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const coords=[[0,0],[1,0],[1,1],[0,1]];
const signUV=i=>coords.map(([u,v])=>[u,(4-i+.01+v*.98)/5]);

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
    anniversaryFloor(g);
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
    anniversaryPrints(g);
    g.scale(1,.75);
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
}

function edge(W,x,z,yaw){
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  const p=(u,y,v)=>[x+nz*u+nx*v,y,z-nx*u+nz*v];
  const b=(u,y,v,w,h,d,c=white,m='plain')=>W.box(m,...p(u,y,v),w,h,d,c,yaw);
  const panel=(u,y,v,w,h,c,m='plain',uv=coords)=>
    W.panel(m,...p(u,y,v),w,h,yaw,c,uv);
  const poster=(u,y,v,w,h,id)=>{
    const k=id%8,t=k%4*.25,a=1-.375*Math.floor(k/4);
    b(u,y-.068,v,w+.107,h+.136,.069,'#8f5a60');
    panel(u,y,v+.039,w,h,pearl,'prints',[[t+.002,a-.372],[t+.248,a-.372],[t+.248,a-.003],[t+.002,a-.003]]);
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
    // Mullions end inside the sill and header.
    for(let i=0;i<=n;i++){
      const x=u+w*(i/n-.5);
      W.beam('metal',W.V(...p(x,y,v+.044)),W.V(...p(x,y+h,v+.044)),.039,.056,rail,true);
    }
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
    // Street and courtyard share the Reading Month passage at x=2.45.
    b(6.825,-.08,-.143,7.15,roof+.861,.287,'#e1e4e2');
    b(-3.56,-.08,-.143,10.42,roof+.861,.287,'#e1e4e2');
    b(-10.245,-.08,-.143,.31,roof+.861,.287,'#e1e4e2');
    b(2.45,3.215,-.149,1.6,roof-2.46,.299,'#dce0dd');
  }
  b(0,roof-.252,.899,len,.29,1.88,'#d8dbd9');
  b(0,roof+.013,1.56,len,.347,.24,'#edece5');
  b(0,roof+.361,1.615,len,.068,.281,white);
  b(0,.002,.836,len,.046,1.697,'#d6ceb9');
  for(let i=-4;i<=4;i++)b(i*len/9,roof+.034,.924,.121,.164,2.24,shade);
  for(const y of [0,fh,2*fh]){
    const l=len/2,t=y+(y?.011:.052),D=y?1.569:1.695;
    const u=-l+(!north&&east?1.696:0),v=l-(!north&&!east?1.696:0);
    const q=(v-u)/1.18;
    W.buf('galleryTile').quad(p(u,t,0),p(v,t,0),p(v,t,D),p(u,t,D),[0,1,0],
      [[0,1],[q,1],[q,.207],[0,.207]],W.lin(white));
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
      if(y)pane(2.45,y+.91,.084,3.37,1.875,5);
      // Two adjacent banks share a pier. The glass stands outboard
      // of the upper rails, leaving the gallery clear behind it.
      for(const x of [-4.133,-.653]){
        glass(x,y+.237,1.757,2.56,3.071);
        if(y)b(x,y-.296,1.756,2.58,.536,.065,turquoise);
      }
      for(const s of [-1,1]){
        pane(s<0?-7.291:7.42,y+.883,.073,s<0?2.556:2.865,1.926,5,y?0:s+2);
        if(s>0)door(9.43,y);
        else{
          b(-9.43,y+2.54,-.143,1.32,1.06,.287,'#e1e4e2');
          b(-9.43,y+2.475,.012,1.451,.091,.125,'#266268');
          for(const u of [-10.09,-8.77])b(u,y,.004,.073,2.5,.134,'#266268');
          panel(-9.43,y+2.607,.023,.92,.29,white,'stairSigns',signUV(0));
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
    for(const x of [-5.873,-2.393,1.087,3.83,5.873])pier(x,x===3.83?4:-1);
    for(const x of [-4.133,-.653])b(x,.052,1.657,2.57,.188,.203,white);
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
function galleryStairs({box,beam,panel,plane,V}){
  const b=(...p)=>box('plain',...p);
  b(-10.35,-.153,-16.18,3.05,.145,5.29,'#969e9c');
  b(-10.35,0,-18.87,3.15,roof,.13,pearl);
  b(-10.35,roof-.16,-15.47,3.13,.161,6.85,white);
  // Close the west return where the landing extends past the gallery.
  b(-11.165,0,-12.077,1.558,roof,.154,'#e1e4e2');
  for(const d of [-1,1]){
    const x=-10.35+d*1.56;
    b(x,-.12,-15.51,.138,roof+.12,6.839,'#dbe2dc');
    b(x-d*.08,.048,-15.51,.046,.101,6.811,shade);
  }
  for(let i=0;i<3;i++){
    const y=i*fh;
    b(-10.35,y-.146,-12.78,3.048,.161,1.56,'#d6cbb7');
    b(-10.35,y+3.26,-12.78,.84,.052,.28,shade);
    box('glow',-10.35,y+3.245,-12.78,.792,.034,.247,'#fff5d7');
    panel('stairSigns',-11.09,y+1.148,-12.162,1.18,.371,pi,white,signUV(i+1));
    if(i===2)break;
    b(-10.35,y+1.653,-18,3.058,.164,1.62,'#d6cbb7');
    box('glow',-10.35,y+2.651,-18.773,2.47,1.783,.061,'#e4f5f4');
    for(let k=-2;k<=2;k++)b(-10.35+k*.608,y+2.633,-18.723,.041,1.813,.044,rail);
    for(const h of [2.614,3.127,4.441])b(-10.35,y+h,-18.721,2.508,.051,.056,rail);
    for(const d of [-1,1]){
      const x=-10.35+.75*d;
      for(let j=0;j<11;j++){
        const z=-13.725-.33*j,t=y+1.8*(d<0?(j+1)/11:2-j/11);
        b(x,t-.241,z,1.492,.256,.33,'#b6aaa1');
        b(x,t-.012,z,1.493,.031,.337,'#d5cdbc');
        const lo=d<0?.081:.195,hi=.276-lo;
        plane('galleryTile',x,t+.021,z,1.49,.329,white,[[0,lo],[1,lo],[1,hi],[0,hi]]);
        if(j%2===0)b(x-d*.69,t,z,.042,.914,.04,rail);
        if(j%5===0)b(x+d*.741,t+.881,z,.12,.044,.043,rail);
      }
      plane('galleryTile',x,y+1.819,-17.25,1.19,.066,white,[[0,.006],[1,.006],[1,.05],[0,.05]]);
      const Y=y+(d<0?0:3.6);
      for(const s of [-1,1])beam('metal',V(x+.692*s,Y+.996,-13.56),
        V(x+.692*s,y+2.796,-17.19),.047,.054,turquoise);
    }
  }
  for(const [x,y] of [[-9.6,0],[-11.10,7.2]]){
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
    if(i===3){
      // Square the inside of the reveal with the gym link. Above the
      // lintel, the windows still follow the measured bowed frontage.
      const {b:wall,panel}=edge(W,2,9.15,pi);
      b(0,3.31,-.29,w+.231,roof-2.741,.586,'#e3e3e0');
      const teal='#266268';
      for(const s of [-1,1]){
        wall(s*1.624,-.073,-.197,1.066,3.383,.786,'#e3e3e0');
        wall(s*1.0455,0,-.17,.091,2.5,.802,teal);
      }
      wall(0,2.5,-.17,2.182,.096,.802,teal);
      wall(0,2.596,-.197,2.182,.714,.786,'#e3e3e0');
      panel(0,2.718,.204,1.43,.447,white,'stairSigns',signUV(4));
    }else{
      b(0,-.073,-.29,w+.231,roof+.642,.586,'#e3e3e0');
      b(0,.01,.341,w+.023,.076,.794,'#cfbfad');
      pane(0,.849,.043,w-.97,1.943,4);
    }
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

function walkwayFinish(W){
  W.art('galleryTile',160,320,(g,w)=>{
    const r=rnd(543),h=256;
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
    // Inset tread grooves and diagonal stripes at the turn, as seen
    // on the International stairs in the graduation film.
    g.fillStyle='#dcd4c5';g.fillRect(0,256,w,64);
    g.fillStyle='#93877a';
    for(let i=1;i<5;i++)g.fillRect(32*i,256,1,46);
    for(let i=0;i<3;i++)g.fillRect(0,288+i*2,w,1);
    g.fillStyle='#e5ae48';g.fillRect(0,302,w,18);
    g.fillStyle='#34383a';
    for(let i=-1;i<10;i++){
      const x=i*16;
      g.beginPath();g.moveTo(x,320);g.lineTo(x+8,320);
      g.lineTo(x+24,302);g.lineTo(x+16,302);g.closePath();g.fill();
    }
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
  for(const s of [-1,1])for(const [X,Z,y] of [[s<0?2.418:3.853,-9.687,0],[9.774,s*1.948,.052],[9.718,s*6.072,.052]]){
    const x=s*X,z=Z;
    W.cyl('plain',x,y,z,.184,.316,'#826c58',10,.243,0);
    W.cyl('plain',x,y+.303,z,.249,.044,'#967a63',10,.249,2);
    W.cyl('plain',x,y+.346,z,.232,.013,'#625745',10,.232,2);
    for(let k=0;k<48;k++){
      const a=2.399*k,dx=Math.cos(a),dz=Math.sin(a);
      const h=.284+.558*r(),w=.255+.212*r(),d=.043+.031*r();
      const p=(t,u)=>{
        const v=d*Math.sin(pi*t)*u;
        return [x+dx*w*t-dz*v,y+.361+h*Math.sin(t*1.9)-.088*t,z+dz*w*t+dx*v];
      };
      for(let i=0;i<3;i++){
        const t=i/3,T=t+1/3;
        leaf.quad(p(t,-1),p(t,1),p(T,1),p(T,-1),[-dx*.61,.79,-dz*.61],coords,cols[k%5],undefined,[.56+t*.4,.67+t*.32,1,1]);
      }
    }
  }
}

export function makeAtrium(W){
  tiles(W);
  art(W);
  walkwayFinish(W);
  W.art('stairSigns',240,380,g=>{
    g.fillStyle='#155659';g.fillRect(0,0,240,380);
    g.textAlign='center';g.fillStyle='#fff5e3';g.font='bold 35px sans-serif';
    for(const [i,label] of ['楼梯  Stairs','1F   庭院','2F   连廊','3F   连廊','体育馆  Gym'].entries())g.fillText(label,120,51+i*76);
  },true);
  galleryStairs(W);
  for(const s of [-1,1])walkway(W,edge(W,s*10.4,0,-s*pi/2),24);
  walkway(W,edge(W,0,-12,0),20.8,true);
  bow(W);
  flowers(W);
  anniversary(W,bowDepth);
}
