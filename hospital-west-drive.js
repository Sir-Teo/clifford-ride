// 4 November 2019. The short access beside No. 1 uses two curved
// shades. The gate beside the low service building has just one shade.
import {clinicSite} from './estate-annexes.js';
import {facade} from './hospital-west.js';

const white='#edeadf',stone='#d8ccb5',ink='#2f3638',iron='#535557';
const ruby='#9a2520',light='#f7eee1';
const north={x:-456.6,z:-736.95,from:-745.5,to:-729.3,half:7.18};
const south={x:-464.4,z:-678.65,from:-455.9,to:-473.1,half:6.1};
const wall=x=>-760.6+(x+429.5)*(-51.1/10.8);

// 613 straightens immediately beyond the two islands. Fit five bays to
// the diagonal, leaving their near edge flush with the drive.
const len=Math.hypot(7.4,23.8),a=7.4/len,b=23.8/len;
const bayPoint=(s,d)=>[-456.6+s*a-d*b,-745.6-s*b-d*a];
function inBays(x,z,padding=0){
  if(x< -466||x> -449||z< -768||z> -744)return false;
  const dx=x+456.6,dz=z+745.6,s=a*dx-b*dz,d=-b*dx-a*dz;
  return s>1.7-padding&&s<16.7+padding&&d>2.649-padding&&d<8.82+padding;
}
function parking(W,items){
  const shade=W.buf('kerb',-460,-754),line=W.buf('white',-460,-754);
  const tile=(A,B,d,e,paint)=>{
    const p=(s,t)=>{
      const [x,z]=bayPoint(s,t);
      return [x,W.ground(x,z)+(paint?.124:.104),z];
    };
    const q=[p(A,d),p(A,e),p(B,e),p(B,d)];
    (paint?line:shade).quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),
      W.lin(paint?'#fff8e3':'#aaa493'));
  };
  for(let j=0;j<5;j++){
    const A=1.7+j*3;
    for(let k=0;k<5;k++){
      const d=2.65+k*1.234;
      for(let i=0;i<3;i++)tile(A+i,A+i+1,d,d+1.234,false);
      tile(A,A+.09,d,d+1.234,true);
      if(j===4)tile(A+2.91,A+3,d,d+1.234,true);
    }
    tile(A,A+3,8.56,8.65,true);
    if(j===2)continue;
    const [x,z]=bayPoint(A+1.487,5.818+.133*Math.cos(j));
    items.push({x,z,k:4,s:Math.atan2(b,a)+(j===3?Math.PI:0),parkModel:[0,5,0,2,4][j]});
  }
}

export function westAccessBlocked(x,z,k){
  if(k<3&&x>=-474.7&&x<=-453&&z>=-705&&z<=-685)return true;
  if(k!==3&&inBays(x,z,1.22))return true;
  if(x< -473.6||x> -430||z< -750.4||z> -670.65||k===3)return false;
  if(z< -720.48)return x> -465.6&&(z> -748.88||k<3);
  if(z< -696)return k===4&&x< -455;
  return x< -453.1;
}

export function westAccessLift(x,z){
  if(x>=-472.4&&x<=-453.46&&z>=-704&&z<=-683.13){
    if(z>=-685.07&&x>=south.from)return cornerLift(x);
    if(z>=-685.07&&z<=-684.75)return .213;
    if(z<=-696.7||x>=-455.46)return .126;
  }
  if(inBays(x,z))return .104;
  if(z>=north.from&&z<=north.to){
    const u=Math.abs(x-north.x);
    if(u>=2.65&&u<=north.half)return u>north.half-1.62?.213:.114;
  }
  if(z>=-742.4&&z<=-729.49&&x>=-449.46&&x<=-431.8&&z<=wall(x)+.8)return .188;
  if(x>=south.to&&x<=south.from){
    const u=Math.abs(z-south.z);
    if(u>=2.65&&u<=south.half)return u>south.half-1.62?.213:.114;
  }
  return 0;
}
export function westAccessKerb(i,x,z){
  return i===613&&(z>=north.from&&z<=north.to||inBays(x,z,.19))||
    i===609&&x>=south.to&&x<=south.from;
}

// Local gate axis +z points west at the service entrance. Rotate the
// drawings, collision extents and spot heights together around the post.
function turn(W){
  const at=(u,y,v)=>[south.x-v,y,south.z+u],normal=([x,y,z])=>[-z,y,x];
  return {
    ...W,ground:(u,v)=>W.ground(south.x-v,south.z+u),
    box:(m,u,y,v,w,h,d,c,a=0,...rest)=>W.box(m,...at(u,y,v),w,h,d,c,a-Math.PI/2,...rest),
    cyl:(m,u,y,v,...rest)=>W.cyl(m,...at(u,y,v),...rest),
    solid:(u,v,w,d)=>W.solid(south.x-v,south.z+u,d,w),
    buf(m,u,v){
      const b=W.buf(m,south.x-v,south.z+u);
      return {quad:(a,c,d,e,n,...rest)=>b.quad(at(...a),at(...c),at(...d),at(...e),normal(n),...rest)};
    }
  };
}

function shrub(W,x,z,w,d){
  const N=Math.ceil(Math.max(w,d)/1.25);
  W.solid(x,z,w,d);
  for(let i=0;i<N;i++){
    const a=(i+.5)/N-.5,X=x+(w>d?w*a:0),Z=z+(w>d?0:d*a);
    const b=w>d?w/N:w,e=w>d?d:d/N,y=W.ground(X,Z);
    W.box('kerb',X,y-.18,Z,b,.465,e,stone);
    W.box('hedge',X,y+.234,Z,b-.04,.71+.062*Math.sin(i*.977),e-.04,
      i%3?[.59,.75,.37]:[.54,.67,.31]);
  }
}

function clearance(W){
  // The 4 m plate is on the western support of the single cover.
  const x=south.x-4.72,z=south.z-3.55,y=W.ground(x,z)+2.993;
  const post=W.buf('white',x,z),c=W.lin(white);
  for(let i=0;i<16;i++){
    const p=(k,r)=>[x-.074,y+r*Math.cos(k*Math.PI/8),z+r*Math.sin(k*Math.PI/8)];
    post.quad(p(i,.047),p(i,.395),p(i+1,.395),p(i+1,.047),[-1,0,0],[[0,0],[1,0],[1,1],[0,1]],c);
  }
  W.box('white',x-.074,y-.087,z,.015,.174,.127,white);
  W.sign('4 m',x-.084,y,z,-Math.PI/2,.651,.374,{fg:'#322d26',fill:.941});
  for(const s of [-1,1])W.box('metal',x-.089,y+s*.242,z,.017,.062,.161,ink);
}

// In the 2019 sweep the north side has two entrances. The white
// return walls have two shallow arches each, not another set of doors.
// See docs/hospital-fever.md.
function clinicSides(W,x,z,w,d,top){
  for(const s of [-1,1]){
    const X=x+s*w/2;
    const side=facade(W,[X,z+s*d/2],[X,z-s*d/2]);
    const g=W.ground(X,z);
    for(let i=0;i<2;i++){
      const u=(i+.5)*d/2,r=d/4-.18;
      const spring=top-1.73;
      // Inset plaster with a narrow reveal over the dark green lights.
      for(let j=0;j<10;j++){
        const head=k=>[u+r*Math.cos(Math.PI*(1-k/10)),spring+1.34*Math.sin(Math.PI*k/10)];
        const [a,h]=head(j),[b,H]=head(j+1);
        side.strip([[a,h-.09],[b,H-.09],[b,H],[a,h]],.028,'#b9baae');
        side.strip([[a,h],[b,H],[b,top-.11],[a,top-.11]],.04,'#efece4');
      }
      for(const v of [-1.62,0,1.62]){
        const p=u+v;
        side.panel(p-.51,p+.51,g+.21,spring-.04,.035,ink,'metal');
        side.panel(p-.445,p+.445,g+.28,spring-.101,.046,'#628377','clinicLink');
        side.panel(p-.49,p+.49,spring-.62,spring-.57,.061,iron,'metal');
      }
    }
    for(const u of [.09,d/2,d-.09])side.block(u,g-.4,.056,.206,top-g+.3,.137,white);
  }
}

const cornerLift=x=>.126+.087*Math.max(0,1-(x-south.from)/1.66);
function clinicWalk(W){
  const tile=W.buf('pave',-464,-700);
  function path(x,z,X,Z,n,m,lift=()=>.126){
    const point=(i,j)=>{
      const u=x+(X-x)*i/n,v=z+(Z-z)*j/m;
      return [u,W.ground(u,v)+lift(u),v];
    };
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      tile.quad(...p,[0,1,0],p.map(([a,,b])=>[a*.49,b*.49]),W.lin((i+j)%2?'#c4bdb1':'#ded8ca'));
    }
  }
  path(-472.4,-704,-453.46,-696.7,16,6);
  path(-455.46,-696.7,-453.46,-685.07,2,10);
  // Bridge the half-metre offset between the side walk and the
  // higher footway through the gate on 609.
  path(-455.9,-685.07,-453.46,-683.13,3,2,cornerLift);
  path(-472.4,-685.07,-455.9,-684.75,12,1,()=>.213);
  // The dark planting is between the tiled approach and drive 613.
  const x=-463.6,z=-703.46;
  W.solid(x,z,12,.84);
  for(let i=0;i<10;i++){
    const u=x+1.2*(i-4.5),g=W.ground(u,z);
    W.box('kerb',u,g-.06,z,1.2,.48,.84,white);
    W.box('hedge',u,g+.39,z,1.215,.51+.04*(i%3),.813,[.78,.28,.38]);
  }
}

function service(W){
  const [x,z,w,d]=clinicSite,y=W.ground(x,z),top=y+5.15;
  W.solid(x,z,w,d);
  W.box('plain',x,y-1.51,z,w,6.66,d,white);
  W.box('kerb',x,top-.134,z,w+.35,.257,d+.34,stone);
  W.box('plain',x,top+.112,z,w+.12,.392,d+.115,white);
  W.box('kerb',x,top+.501,z,w+.41,.119,d+.401,stone);
  clinicSides(W,x,z,w,d,top);
  const front=facade(W,[x-w/2,z+d/2],[x+w/2,z+d/2]);
  const rear=facade(W,[x+w/2,z-d/2],[x-w/2,z-d/2]);
  for(const f of [front,rear]){
    const {L,block,panel}=f;
    for(const u of [.17,L-.17,L*.253,L*.747])block(u,y-1.295,.058,.313,6.362,.235,'#dfdccc');
    for(const u of [.13*L,.87*L]){
      panel(u-.38,u+.38,y+2.36,y+3.16,.059,ink,'metal');
      for(const a of [-.16,.16])panel(u+a-.145,u+a+.145,y+2.41,y+3.1,.076,'#567463','clinicLink');
      if(f===front)for(let i=0;i<4;i++)block(u+(u<L/2?1.36:-1.36),y+3.62+i*.083,.063,1.03,.041,.067,iron,'metal');
    }
    for(const offset of f===front?[0]:[-2.83,2.83]){
      const u=L/2+offset,[X,,Z]=f.at(u,0,0),g=W.ground(X,Z)+(f===front?.18:.126);
      block(u,g-.22,.07,1.75,3.47,.22,white);
      panel(u-.742,u+.742,g-.11,g+3.09,.198,'#4c7760','clinicLink');
      for(const a of [-.716,0,.716])block(u+a,g-.08,.229,.058,a?3.2:2.59,.081,light);
      for(const a of [2.51,3.09])block(u,g+a,.234,1.501,.076,.067,light);
      for(const a of [-.091,.091])block(u+a,g+1.04,.288,.03,.434,.042,iron,'metal');
      if(f===front)block(u,g+3.28,.592,2.57,.156,1.378,white);
      else block(u,g+3.28,.058,.87,.202,.133,'#356964');
    }
  }
  for(const s of [-1,1])shrub(W,x+s*4.99,-685.059,5.88,.51);
  // The upper sign and the canopy are centred between the doors.
  const m=w/2;
  rear.block(m,top+.508,.025,10.73,.61,.23,white);
  rear.block(m,top+1.118,.045,10.87,.112,.30,stone);
  rear.block(m,top+.04,.231,3.88,1.052,.202,'#205390','metal');
  W.sign(['发 热 门 诊','FEVER CLINIC'],...rear.at(m,top+.571,.34),Math.PI,3.64,.955,
    {fg:'#fffdf1',glow:.36,fill:.86});
  rear.block(m,top-.853,1.38,10.45,.051,2.68,'#c2d9d4','clinicLink');
  for(let i=-5;i<=5;i++)rear.block(m+i*1.02,top-1.004,1.40,.084,.15,2.81,light,'metal');
  for(const a of [.29,2.65])rear.block(m,top-.96,a,10.41,.088,.072,iron,'metal');
  clinicWalk(W);
}

function emergency(W,t){
  const f=facade(W,t.p[14],t.p[15]);
  const {at,block,panel,yaw}=f,centre=24.87,depth=10.44;
  const [x,,z]=at(centre,0,.1),y=W.ground(x,z)+.194;
  const glass='clinicLink',h=y+4.71;
  block(centre,y-.38,.188,10.55,5.57,.412,white);
  panel(centre-3.87,centre+3.87,y-.17,y+3.65,.412,'#b4c7c5',glass);
  for(let i=-3;i<=3;i++)block(centre+i*1.27,y-.194,.489,.069,3.85,.104,iron,'metal');
  for(const v of [1.16,1.32,2.85])block(centre,y+v,.508,7.72,.069,.076,white);
  for(const s of [-1,1]){
    const u=centre+s*4.27,[X,,Z]=at(u,0,depth-1.33);
    const a=W.ground(X,Z)+.188;
    W.cyl('plain',X,a-.33,Z,.388,h-a+.366,stone,16);
    W.cyl('kerb',X,a-.246,Z,.464,.542,'#ae9981',16);
    W.cyl('plain',X,h-.459,Z,.423,.461,white,16,.62);
    W.solid(X,Z,.814,.814);
    block(u,h-.28,depth*.5,.31,.287,depth,white);
  }
  block(centre,h,depth*.5,10.48,.48,depth,stone);
  block(centre,h+.426,depth*.5,10.79,.144,depth+.287,white);
  for(let j=1;j<=6;j++){
    block(centre,h-.114,j*1.455,8.48,.118,.119,'#bcaf99');
    if(j%2)for(const s of [-1,1])block(centre+s*2.39,h-.081,j*1.455+.28,.783,.089,.262,light,'clinicLight');
  }
  block(centre,h-.838,depth,10.75,1.381,.319,ruby);
  const draw=(g,w,H)=>{
    g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+H*.548+'px sans-serif';g.fillText('急救中心    胸痛中心',w*.5,H*.355);
    g.font=H*.205+'px sans-serif';g.fillText('EMERGENCY CENTER      CHEST PAIN CENTER',w*.5,H*.803,w*.96);
  };
  W.sign('',...at(centre,h-.143,depth+.172),yaw,10.55,1.372,{bg:ruby,draw,glow:.734});
  const pave=W.buf('pave',x,z);
  for(let i=0;i<16;i++)for(let j=0;j<11;j++){
    const p=(a,b)=>{
      const X=-449.46+17.66*a/16,Z=-742.4+12.91*b/11;
      return [X,W.ground(X,Z)+.188,Z];
    };
    const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
    const ao=q.map(([X,,Z])=>1-.31*Math.min(1,Math.max(0,(X+446)/6)));
    pave.quad(...q,[0,1,0],q.map(([X,,Z])=>[X*.51,Z*.51]),W.lin(j%2?'#baa08a':'#ac927c'),undefined,ao);
  }
  for(const [u,v,w,d] of [[-445.89,-743.88,6.94,2.86],[-445.69,-727.51,7.52,3.9],
    [-438.31,-743.48,7.95,2.06],[-440.02,-728.25,3.7,2.39],[-449.33,-724.427,5.82,1.395]])shrub(W,u,v,w,d);
  for(const [a,b] of [[-447.92,-730.37],[-447.92,-741.61]]){
    const g=W.ground(a,b);
    W.box('metal',a,g-.08,b,.077,2.794,.077,iron);
    W.box('white',a,g+1.89,b,.077,.839,.734,'#11699f');
    W.sign('P',a-.046,g+2.302,b,-Math.PI/2,.656,.756,{fg:'white',fill:.846});
  }
}

export function westDrives(W,base,{control,drive,leaves}){
  const [a,b]=[base.p[14],base.p[15]];
  if(!a||!b||a[0]!==-429.5||a[1]!==-760.6||b[0]!==-440.3||b[1]!==-709.5)return [];
  const rotated=turn(W);
  drive(W,{...north,covered:true});
  drive(rotated,{x:0,z:0,from:south.x-south.from,to:south.x-south.to,half:south.half,covered:true});
  for(const s of [-1,1]){
    control(W,north.x,north.z,s,true,true);
    control(rotated,0,0,s,s===-1,true);
    leaves(rotated,0,6.63,s,5.824);
  }
  clearance(W);
  service(W);
  emergency(W,base);
  const items=[{x:-447.3,z:-745.89,k:0,s:1.014,crown:0},{x:-446.4,z:-727.28,k:0,s:1.052,crown:0}];
  parking(W,items);
  return items;
}
