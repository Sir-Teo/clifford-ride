// The south entrance to No. 2 and the stepped dining hall.
// Local u increases to the viewer's right, d points out of each wall.
// The hospital model in architecture.js checks the four original rings.
import {hallPorch,herbalDoor,hallBed,hallRails} from './hospital-herbal.js';
export function hospitalCourtPart(index,part){
  if(index===918&&part?.height===24.5)return 'hall';
  if(part?.base===918&&part.height===19.8)return 'east';
  if(part?.base===919&&Math.abs(part.height-6*98.9/25)<1e-5)return 'court';
}

const cream='#f7f1e4',white='#fffbef',stone='#dacdb8',led='#fce8c0',
  shadow='#30444a',teal='#125753',titanium='#a49d8f',bronze='#796c5c';
const portal=[[-267.2,-640.8],[-216.7,-641.1]];
const dining=[[-437.5,-616],[-391.6,-615.8]];
function axis([a,b]){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const c=(b[0]-a[0])/L,s=(b[1]-a[1])/L;
  return {x,z,L,c,s,angle:Math.atan2(-s,c),
    local:(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s],
    world:(u,d)=>[x+c*u-s*d,z+s*u+c*d]};
}
const east=axis(portal),west=axis(dining);
const clamp=t=>Math.max(0,Math.min(1,t));
const head=g=>g(east.x,east.z)+.39;
function ramp(g,u,d,G){
  // The crossfall across the 26 m portico is 1.5 m. Blend just the
  // sliding doors' level threshold back into the sloping pavement.
  const t=clamp((7.8-Math.abs(u))/3.1)*clamp((8.8-d)/7.9);
  return .075+t*Math.max(0,head(g)-G-.075);
}
function apronWidth(d){
  if(d<=7.5)return 13.25;
  return 13.25+clamp((d-7.5)/9.8)**2*5.25;
}
// The south canopy continues into the shorter cover on the east wall.
// Match the paving grid along the edge of the existing entrance apron.
const turn=22.93,outer=29.56,canopyDepth=7*16.3/19,returnEnd=-13.6;
function westPaved(u,d){
  return d>=0&&d<=18.48&&u>=-21.4&&u<=19.6||
    u>=9.5&&u<=outer&&d<=canopyDepth&&d>=(u<turn?0:returnEnd);
}
export function southCourtLift(x,z,ground){
  if(z< -641.5||z> -597)return 0;
  if(x> -261&&x< -223){
    const [u,d]=east.local(x,z);
    if(d>=0&&d<=22.2&&Math.abs(u)<=apronWidth(d))return ramp(ground,u,d,ground(x,z));
  }
  if(x> -437&&x< -384){
    const [u,d]=west.local(x,z);
    if(westPaved(u,d))return .075;
  }
  return 0;
}

export function southCourtBlocked({x,z,k}){
  if(z< -644||z> -594||k===3)return false;
  if(x> -265&&x< -219){
    const [u,d]=east.local(x,z);
    if(k===4)return d>21&&d<25&&Math.abs(u)<5;
    const pad=k===2?.68:2.3;
    return d> -pad&&d<23.2+pad&&Math.abs(u)<apronWidth(d)+pad;
  }
  if(x> -438&&x< -381&&k<3){
    const [u,d]=west.local(x,z);
    return westPaved(u,d)||(d> -2&&d<18.75&&u> -22.61&&u<20.6)||
      (u>2&&u<30&&d> -19.8&&d<7.2);
  }
  return false;
}

function face(W,frame,base){
  const {L,x,z,c,s,angle,world}=frame;
  const P=(u,y,d)=>[x+c*u-s*d,base+y,z+s*u+c*d];
  const grade=(u,d=0)=>W.ground(...world(u,d))-base;
  const block=(u,y,d,w,h,t,col=cream,m='plain')=>W.box(m,...P(u,y,d),w,h,t,col,angle);
  const solid=(u,d,w,t)=>W.solid(...world(u,d),w,t,angle);
  const lamp=(u,y,d,w,h,t)=>block(u,y,d,w,h,t,led,W.mats?.clinicLight?'clinicLight':'white');
  function pane(l,r,y,Y,d,col,m='plain',uv,seed,H=Y){
    W.buf(m,x,z).quad(P(l,y,d),P(r,y,d),P(r,H,d),P(l,Y,d),[-s,0,c],
      uv||[[0,0],[(r-l)/3,0],[(r-l)/3,(H-y)/3],[0,(Y-y)/3]],W.lin(col),seed);
  }
  function cap(u,y,d,w,t,col=cream){
    block(u,y,d,w,.12,t,stone);
    block(u,y+.12,d+.04,w+.14,.29,t+.12,col);
    block(u,y+.41,d+.08,w+.27,.1,t+.2,white);
  }
  // The glass is part of the existing hospital atlas so that the room
  // depth and night lighting still vary between individual openings.
  function light(u,y,w,h,j){
    pane(u-w/2-.085,u+w/2+.085,y-.095,y+h+.08,.066,shadow);
    pane(u-w/2,u+w/2,y,y+h,.097,'#bed2d3','hosp',
      [[.018,.826],[.111,.826],[.111,.947],[.018,.947]],(j*9157+9811)&65535);
    block(u,y-.14,.148,w+.28,.12,.31,stone);
  }
  function corner(u,top){
    const y=grade(u)-.7;
    block(u,y,.132,.72,top-y,.39,cream);
    block(u,y,.25,.77,1.32,.26,stone);
  }
  return {W,L,x,z,P,angle,base,world,grade,block,solid,lamp,pane,cap,light,corner};
}

function paving(F,westSide=false){
  const {W,x,z,P,base}=F,b=W.buf('pave',x,z);
  const n=westSide?18:34,depth=westSide?16.3:22.2,rows=Math.ceil(depth/.9);
  for(let j=0;j<rows;j++){
    const a=j*depth/rows,B=(j+1)*depth/rows;
    const point=(i,d)=>{
      const u=(2*i/n-1)*(westSide?9.5:apronWidth(d));
      const [X,,Z]=P(u,0,d),g=W.ground(X,Z);
      return P(u,g-base+(westSide?.075:ramp(W.ground,u,d,g)),d);
    };
    for(let i=0;i<n;i++){
      const p=[point(i,a),point(i,B),point(i+1,B),point(i+1,a)];
      const edge=i===0||i===n-1||j===rows-1||j===1;
      const band=i===n/2-5||i===n/2+4;
      b.quad(...p,[0,1,0],p.map(([X,,Z])=>[X/3,Z/3]),
        W.lin(edge?'#b9ab95':band?'#d2c1a3':'#f7ead3'));
    }
  }
  if(!westSide)return;
  function strip(l,r,a,end,cols,rows,corner){
    const point=(i,j)=>{
      const u=l+(r-l)*i/cols,d=a+(end-a)*j/rows;
      return P(u,F.grade(u,d)+.075,d);
    };
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const p=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      const edge=corner?i===cols-1||j===rows-1:a<0?i===0||i===cols-1||j===0:j===rows-1;
      b.quad(...p,[0,1,0],p.map(([X,,Z])=>[X/3,Z/3]),
        W.lin(edge?'#b9ab95':'#eadfc8'));
    }
  }
  strip(-21.4,19.6,16.3,18.48,39,3,false);
  strip(-21.4,-9.5,0,16.3,11,19,false);
  strip(9.5,19.6,canopyDepth,16.3,10,12,false);
  strip(9.5,turn,0,canopyDepth,14,7,false);
  strip(turn,outer,0,canopyDepth,7,7,true);
  strip(turn,outer,returnEnd,0,7,15,false);
}

function arch(F,w,bottom,peak,rise,n,m){
  const {W,x,z,P,pane,block}=F;
  const glass=W.mats?.lobbyGlass?'lobbyGlass':'foyer';
  const arc=u=>peak-rise*(2*u/w)**2;
  const [dx,,dz]=P(0,0,1),normal=[dx-x,0,dz-z];
  const strip=(l,r,lo,hi,d,c)=>W.buf('plain',x,z).quad(
    P(l,arc(l)+lo,d),P(r,arc(r)+lo,d),P(r,arc(r)+hi,d),P(l,arc(l)+hi,d),
    normal,[[0,0],[1,0],[1,1],[0,1]],W.lin(c));
  // A continuous reflected sky passes beneath the bronze transoms. The
  // central arch is shallower than the smaller one on the dining hall.
  for(let j=0;j<n;j++){
    const l=w*(j/n-.5),r=w*((j+1)/n-.5),top=arc(l),Y=arc(r);
    const uv=[[l,bottom],[r,bottom],[r,Y],[l,top]].map(([u,y])=>[u/w+.5,(y-bottom)/(peak-bottom)]);
    const major=n===12?j%4===0:j%3===0;
    const tint=n===12?['#d0dce1','#e2edf1','#d9e5ee','#ebf0f0'][j%4]:major?'#babfc1':'#d1d9dd';
    pane(l,r,bottom,top,.151,tint,glass,uv,undefined,Y);
    for(let k=0;k<2;k++){
      const a=l+(r-l)*k/2,b=a+(r-l)/2;
      strip(a,b,-.07,.11,.258,shadow);
      strip(a,b,.11,.28,.31,stone);
      strip(a,b,.28,.62,.41,white);
    }
    block(l,bottom,.214,major?.156:.079,top-bottom,.128,shadow,'metal');
    if(major&&n===12)block(l,bottom,.317,.107,top-bottom,.083,titanium,'metal');
  }
  block(w/2,bottom,.214,.156,arc(w/2)-bottom,.128,shadow,'metal');
  for(let j=1;j<m;j++){
    const y=bottom+(peak-rise-bottom)*j/m;
    block(0,y,.231,w,.115,.142,shadow,'metal');
    if(j%2===0)block(0,y-.03,.32,w,.044,.061,titanium,'metal');
  }
  for(const s of [-1,1]){
    const u=s*(w/2+.32);
    block(u,bottom-.09,.21,.46,peak-rise-bottom+.61, .47,stone);
    block(u+.33*s,bottom-.09,.28,.27,peak-rise-bottom+.7,.62,white);
  }
}

// One continuous interior behind all ten panes. The sliding leaves,
// mullions and safety strips remain in front of this layer in 3D.
function entranceGlass({mats,cv,tx,night}){
  if(!mats?.foyer||!cv||!tx||!night)return mats?.lobbyGlass?'lobbyGlass':'foyer';
  if(mats.clinicDoors)return 'clinicDoors';
  const [c,g]=cv(512,256);
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const wash=g.createLinearGradient(0,0,0,256);
  for(const [stop,color] of [[0,'#5d655e'],[.28,'#a29e89'],[.34,'#666960'],
    [.75,'#283b39'],[.77,'#797866'],[1,'#353e3e']])wash.addColorStop(stop,color);
  fill(0,0,512,256,wash);
  // The long ceiling beams lead to a darker pair of inner doors.
  for(let i=-3;i<=3;i++){
    const x=256+86*i;
    g.beginPath();g.moveTo(x,0);g.lineTo(x+6,0);
    g.lineTo(260+i*55,82);g.lineTo(256+i*55,82);
    g.fillStyle='#61665c';g.fill();
    if(!i)continue;
    const u=x-43*Math.sign(i);
    for(const y of [21,59]){
      const mid=256+(u-256)*(1-y/226);
      fill(mid-18,y-1,36,6,'#d6ccaa');fill(mid-16,y,32,3,'#fff6da');
    }
  }
  fill(0,78,512,8,'#b8ae96');
  fill(155,87,202,110,'#2c3f41');fill(181,107,150,90,'#697977');
  for(let i=0;i<4;i++)fill(184+i*37,109,33,86,i===1?'#4e6968':'#385155');
  fill(185,132,142,3,'#84978d');fill(184,159,142,4,'#879c95');
  for(const x of [71,139,354,422]){
    fill(x,77,20,125,'#a7a087');fill(x+15,77,5,125,'#74746b');
    fill(x,203,20,45,'rgba(208,186,140,.12)');
  }
  for(const x of [7,390]){
    fill(x,139,115,54,'#313f3e');fill(x,142,115,5,'#aaa388');
    fill(x,150,115,37,'#675f51');fill(x+43,120,30,18,'#1c3033');
  }
  for(const y of [206,224,247])fill(0,y,512,1,'#50584e');
  const m=mats.clinicDoors=mats.foyer.clone();
  m.emissiveMap=tx(c);m.emissive.set('#fff9ef');
  m.emissiveIntensity=.115;
  night.push([m,.85,.115]);
  return 'clinicDoors';
}

function doors(F,w,h,threshold){
  const {W,block,pane,lamp,solid}=F,glass=entranceGlass(W);
  const cols=w>10?10:6;
  // The fixed sidelights need a deeper plinth at the low end of the slope.
  block(0,threshold-1.28,.185,w+.44,h+1.33,.47,shadow);
  block(0,threshold-1.32,.442,w+.3,1.29,.081,stone);
  for(let i=0;i<cols;i++){
    const a=w*(i/cols-.5),b=w*((i+1)/cols-.5);
    const door=Math.abs(i-cols/2+.5)<2;
    const l=i/cols,r=(i+1)/cols;
    pane(a,b,threshold,threshold+h,.46,door?'#dde5e0':'#95aaac',glass,
      [[l,0],[r,0],[r,1],[l,1]]);
    block(a,threshold-.2,.51,.081,h+.2,.12,titanium,'metal');
    block((a+b)/2,threshold+.98,.49,b-a-.075,.093,.034,door?'#b6e8e1':stone);
    if(door){
      // Four sliding leaves. Separate the track, stainless shoe, safety
      // band and sensor head so they read while waiting under the porch.
      block((a+b)/2,threshold+.055,.551,b-a-.088,.15,.09,titanium,'metal');
      block((a+b)/2,threshold+1.142,.498,b-a-.082,.044,.041,'#c4f6ed');
      block((a+b)/2,threshold+2.59,.57,b-a-.083,.119,.116,stone,'metal');
      for(const u of [a+.059,b-.059])block(u,threshold+.19,.55,.052,2.4,.12,bronze,'metal');
    }
  }
  block(w/2,threshold-.2,.51,.081,h+.2,.12,titanium,'metal');
  block(0,threshold+2.71,.53,w,.24,.18,bronze,'metal');
  for(const s of [-1,1]){
    const u=s*w/cols;
    block(u,threshold+2.75,.666,.53,.145,.182,'#263536','metal');
    lamp(u,threshold+2.795,.761,.16,.045,.036);
  }
  block(0,threshold+3.7,.495,w,.083,.12,titanium,'metal');
  block(0,threshold-.055,.55,w,.12,.18,bronze,'metal');
  lamp(0,threshold+h-.13,.55,w,.09,.11);
  solid(0,.35,w+.46,.56);
}

function porteCochere(F){
  const {block,solid,grade,lamp}=F;
  const h=5.52;
  // A real open comb. The roof framing leaves five long north-south
  // slots with recessed glazing under the lip, visible from the court.
  const centres=[-8.6,-4.3,0,4.3,8.6],half=.545;
  let left=-13.12;
  for(const u of centres){
    const r=u-half;
    block((left+r)/2,h,3.77,r-left,.47,5.66);
    block(u,h+.14,3.77,half*2,.093,5.66,'#324c51','metal');
    for(const s of [-1,1])block(u+s*.508,h+.23,3.77,.067,.16,5.66,bronze,'metal');
    for(const d of [2.36,3.77,5.18])block(u,h+.236,d,1.03,.066,.075,titanium,'metal');
    left=u+half;
  }
  block((left+13.12)/2,h,3.77,13.12-left,.47,5.66);
  for(const d of [.47,7.07])block(0,h,d,26.24,.47,.94);
  block(0,h-.33,7.19,26.29,.43,.63,stone);
  block(0,h+.12,7.45,26.46,.39,.32,white);
  block(0,h+.5,7.43,26.58,.12,.5,cream);
  block(0,h-.18,7.52,26.27,.08,.065,bronze,'metal');
  for(const u of [-10.75,-6.45,-2.15,2.15,6.45,10.75]){
    block(u,h-.145,3.56,.36,.17,6.84,stone);
    lamp(u,h-.193,3.48,.15,.073,5.67);
  }
  for(const u of [-11.83,-7.66,7.66,11.83]){
    const y=grade(u,6.33)-.45;
    block(u,y,6.33,.88,h-y,1.04);
    block(u,y,6.33,1.03,1.2,1.16,stone);
    block(u,h-.49,6.33,1.12,.49,1.22,stone);
    block(u,y+1.2,6.86,.15,h-y-1.7,.04,titanium,'metal');
    solid(u,6.33,1.03,1.16);
  }
}

function southEntry(W,t){
  const f=face(W,east,head(W.ground));
  const {L,base,pane,P,block,grade,angle,cap,corner}=f,h=t.top-base;
  pane(-L/2,L/2,-1.95,h,0,cream);
  block(0,-1.9,.022,L,4.1,.12,stone);
  for(const side of [-1,1]){
    corner(side*(L/2-.36),h);
    for(const u of [side*10.95,side*20.68]){
      const y=grade(u)-.65;
      block(u,y,.14,1.76,h-y-.52,.45);
      block(u,y,.25,1.89,2.89,.35,stone);
    }
    // Tall, divided dark openings either side of the central arch.
    const mid=side*15.9;
    for(const [y,height] of [[2.25,8.95],[12.19,7.82],[21,3.52]]){
      pane(mid-3.23,mid+3.23,y-.13,y+height+.12,.123,shadow);
      const tint=y<10?'#829498':y>20?'#b0bebe':'#9da7aa';
      const u=side*(y<10?1:-1)>0?4:0;
      pane(mid-3.09,mid+3.09,y,y+height,.154,tint,'foyer',[[u,0],[4-u,0],[4-u,2],[u,2]]);
      for(const q of [-1,0,1])block(mid+1.55*q,y,.19,.093,height,.13,bronze,'metal');
      block(mid,y-.29,.24,6.89,.24,.57,stone);
      if(height>4)block(mid,y+height/2,.22,6.31,.186,.14,bronze,'metal');
    }
    for(const d of [8.73,9.65,22.64,23.53])block(side*d,2.45,.087,.084,h-4.13,.186,stone);
  }
  arch(f,14.26,5.86,23.94,1.63,12,8);
  doors(f,14.24,5.34,0);
  porteCochere(f);
  cap(0,h-.51,.17,L-.18,.86);
  block(0,h-1.23,.17,L,.22,.64,stone);
  block(0,24.91,.154,18.49,2.93,.38,cream);
  W.sign('祈 福 医 院',...P(0,26.37,.405),angle,14,2.55,{fg:'#184c50',glow:.89,fill:.94});
  paving(f);
}

// The former empty rectangle in the U has a planted southern half, two
// blue panels to the north and a broad central passage linking the two.
// Blue fields are interpreted as low skylights, internal frames inferred.
function roofGarden(W,t,plants){
  const f=face(W,east,t.top-.83);
  const {world,base,block}=f;
  const put=(u,d,y,k,s,c)=>{
    const [x,z]=world(u,d);
    plants.push({x,z,k,s,y:base+y,c});
  };
  block(0,-.14,-26.57,49.06,.14,52.74,'#e5cdb5','pave');
  for(const side of [-1,1]){
    block(side*23.92,0,-26.63,.33,.077,51.55,titanium);
    block(side*2.24,0,-39.77,.2,.052,24.5,stone);
    const u=side*11.45;
    block(u,0,-40.55,17.64,.36,19.83,stone);
    block(u,.36,-40.55,17.32,.14,19.53,white);
    block(u,.5,-40.55,16.94,.044,19.11,shadow,'metal');
    for(let i=0;i<8;i++){
      const s=u+(i-3.5)*2.1;
      for(let j=0;j<10;j++){
        const d=-40.55+(j-4.5)*1.89;
        block(s,.544,d,2.02,.053,1.82,j%3?'#578690':'#629098','metal');
      }
    }
    for(let i=-2;i<=2;i++)block(u+i*4.2,.544,-40.55,.08,.12,18.94,titanium,'metal');
    for(let j=-2;j<=2;j++)block(u,.54,-40.55+j*3.78,16.88,.13,.08,titanium,'metal');
    // Narrow green edge and a small screened service room at either end.
    block(u,0,-29.51,16.5,.48,1.35,'#88845f');
    block(u,.48,-29.51,16.33,.48,1.24,'#cfecbb','hedge');
    block(side*21.45,0,-39.9,2.32,2.06,8.83,cream);
    block(side*21.45,2.06,-39.9,2.49,.13,9.21,stone);
    for(let j=0;j<5;j++)block(side*20.24,.57,-42.7+j*1.36,.18,1.12,.93,bronze,'metal');
  }
  // The western bed wraps a square inset in the path.
  const planter=(u,d,w,depth,low=false)=>{
    block(u,0,d,w,.39,depth,stone);
    block(u,.39,d,w+.16,.115,depth+.16,white);
    block(u,.505,d,w-.22,low?.063:.46,depth-.22,low?'#a8ae7a':'#acc893','hedge');
  };
  planter(0,-14.42,7.08,14.07,true);
  // Keep the low central panel open, with ground cover at the ends.
  for(const d of [-8.22,-20.62])for(let j=-3;j<=3;j++)
    put(j*.82,d+.17*Math.sin(d+j*3),.56,2,.54+.14*Math.cos(j*2+d),
      j%3?[1.12,1.16,.76]:[.88,1.06,.72]);
  planter(10.15,-13,4.82,11.85);
  planter(14.4,-21.8,12.9,3.86);
  planter(-10.2,-15.29,3.75,17.77);
  planter(-16.8,-22.61,8.91,3.65);
  planter(-14.92,-8.13,5.17,3.47);
  block(-15.42,0,-15.41,3.55,.045,3.52,'#927864','pave');
  for(const side of [-1,1]){
    planter(side*20,-14.92,3.34,9.32);
    planter(side*11.22,-2.73,20.58,2.59);
    for(let j=0;j<13;j++){
      const u=side*(1.68+j*1.55);
      put(u,-2.84+.31*Math.cos(j*2),.86,2,.84+.13*Math.sin(j*11),[1.05,1.21,.83]);
    }
    for(const u of [4.6,11.65,17.96])put(side*u,-2.79,.78,u<10?1:0,.61+.077*Math.sin(u));
    for(const [u,d] of [[10,-12.3],[10.3,-17.65],[19.63,-14.5],[17.69,-22.84]])
      put(side*u,d,.81,u>15||side<0&&d> -15?0:1,.72+.127*Math.cos(u*d+side));
    for(let j=0;j<13;j++)
      put(side*(3.78+j*1.25),-29.55,.91,2,.76+.13*Math.cos(j),[.86,1.09,.71]);
    for(let j=0;j<3;j++){
      const v=-9.86-j*4.66;
      for(const d of [-.64,.64])block(side*5.42,.024,v+d,.52,.4,.15,stone);
      for(const u of [-.17,0,.17])block(side*5.42+u,.424,v,.147,.064,1.78,'#875f3c');
    }
  }
}

function plantedIslands(W,plants){
  // Pair of low clipped beds beyond the drop-off roof. Their side walls
  // step with the east-west crossfall and leave a generous centre line.
  for(const side of [-1,1]){
    const f=face(W,east,0),u=side*7.08,d=11.42;
    const {block,grade,world,solid}=f;
    const h=grade(u,d)+.45;
    block(u,h-.91,d,5.17,.91,3.78,stone);
    block(u,h,d,5.25,.094,3.85,cream);
    block(u,h+.094,d,4.99,.31,3.53,'#add388','hedge');
    solid(u,d,5.25,3.85);
    for(let j=0;j<5;j++)for(const row of [-1,1]){
      const [x,z]=world(u+j-2,d+row*.86);
      plants.push({x,z,k:2,y:h+.285,s:.815+.071*Math.sin(x),c:[.91,1.11,.77]});
    }
    for(let j=0;j<8;j++){
      const d=3.3+j*1.87,[x,z]=world(side*(apronWidth(d)+.93),d);
      plants.push({x,z,k:2,s:.86+.17*Math.cos(j),c:[1,1.18,.78]});
    }
  }
}

function hallElevation(F,top){
  const {pane,L,block,cap,corner}=F;
  pane(-L/2,L/2,-2.55,top,0,cream);
  block(0,-2.52,.025,L,3.41,.1,stone);
  cap(0,top-.51,.106,L-.14,.62);
  for(const side of [-1,1])corner(side*(L/2-.39),top-.48);
}

// The strip at the east end steps down by one floor. All storeys share
// the same sill line and the four bays on either side of the main arch
// carry uninterrupted horizontal belts up to the lower parapet.
function diningFront(W,hall,wing,plants){
  const f=face(W,west,hall.lo);
  const {pane,block,cap,corner,light,L}=f;
  const top=hall.top-hall.lo,low=wing.top-hall.lo,dash=.33*L;
  pane(-L/2,dash,-2.55,top,0,cream);
  pane(dash,L/2,-2.55,low,0,cream);
  block(0,-2.52,.023,L,3.48,.11,stone);
  corner(-L/2+.39,top-.48);
  corner(L/2-.39,low-.48);
  cap((dash-L/2)/2,top-.51,.13,dash+L/2-.15,.75);
  cap((dash+L/2)/2,low-.51,.13,L/2-dash-.15,.75);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)block(side*(8.83+j*4.58),-.61,.214,.585,19.36,.5,cream);
    for(let j=0;j<4;j++){
      const u=side*(6.54+4.58*j),end=u>dash?4:5;
      for(let k=0;k<end;k++){
        const sill=.91+4.68*k;
        if(k===4){
          for(const a of [-.85,.85])light(u+a,sill,1.32,2.2,72+j*31+a*20);
        }else{
          const w=3.91;
          const tint=['#83a399','#698c82','#91a497','#a6b5a7'][(7*j+3*k+side+2)%4];
          const a=(j+2*k+side+1)%3?3:0,y=sill-.27;
          // The upper glazing follows a shallow segmental arch. Keep the
          // glass image continuous beneath the four pale lintel segments.
          const n=k===3?6:1,head=t=>y+3.09+(k===3?.51*(1-(2*t-1)**2):0);
          for(let i=0;i<n;i++){
            const t=i/n,T=(i+1)/n,l=u+(t-.5)*w,r=u+(T-.5)*w;
            const v=q=>a+q*(3-2*a);
            pane(l,r,y,head(t),.156,tint,'foyer',
              [[v(t),0],[v(T),0],[v(T),1],[v(t),1]],undefined,head(T));
            W.buf('plain',f.x,f.z).quad(f.P(l,head(t),.202),f.P(r,head(T),.202),
              f.P(r,head(T)+.161,.202),f.P(l,head(t)+.161,.202),
              [Math.sin(f.angle),0,Math.cos(f.angle)],[[0,0],[1,0],[1,1],[0,1]],W.lin(white));
          }
          for(const t of [0,1/3,2/3,1])
            block(u+(t-.5)*w,y,.185,.056,head(t)-y,.094,bronze,'metal');
          block(u,y-.174,.211,4.09,.157,.44,stone);
          block(u,y+2.56,.201,3.89,.068,.086,bronze,'metal');
          if(k<3)block(u,y+3.22,.21,4.08,.12,.51,white);
        }
      }
    }
    for(let k=1;k<=4;k++){
      const stop=k===4&&side>0?dash:L/2;
      block(side*(stop+4.33)/2,4.68*k-.181,.131,stop-4.33,.21,.4,stone);
      block(side*(stop+4.33)/2,4.68*k+.029,.167,stop-4.33,.143,.49,white);
    }
    block(side*4.31,-.67,.179,.69,23.29,.49,cream);
    block(side*4.65,0,.196,.142,22.53,.52,stone);
  }
  hallPorch(f);
  doors(f,6.36,4.55,-.428);
  herbalDoor(f,plants);
  hallBed(f,plants);
  hallRails(f);
  paving(f,true);
}

function sideWindows(f,top,levels,columns,seed,opening=false){
  const {L,block,light,pane,grade}=f,pitch=4.68;
  hallElevation(f,top);
  const w=(L-1.9)/columns;
  for(let k=0;k<levels;k++){
    for(let j=0;j<columns;j++){
      const u=(j-(columns-1)/2)*w;
      if(opening&&Math.abs(u)<4.6)continue;
      for(const a of [-1,1])light(u+a*.2*w,k*pitch+.91,w*.322,k===levels-1?2.22:2.53,seed+k*203+j*7+a);
    }
    if(k)block(0,k*pitch-.083,.124,L,.2,.42,stone);
  }
  if(opening){
    // A shallow projection on the northern edge, with a narrow service door.
    const h=grade(0,1.28);
    block(0,h-.56,.813,9.49,top-h-.23,1.72,cream);
    block(0,top-.79,.855,9.68,.29,1.96,stone);
    for(let j=1;j<levels;j++){
      block(0,j*pitch+.79,1.724,6.29,2.66,.111,shadow);
      pane(-3.05,3.05,j*pitch+.88,j*pitch+3.36,1.813,'#acbec2','foyer',[[0,0],[4,0],[4,1],[0,1]]);
    }
    block(0,h,1.787,3.24,3.3,.24,shadow);
    for(const a of [-.76,.76])block(a,h+.08,1.92,1.45,3.01,.084,bronze,'metal');
    f.solid(0,.91,9.49,1.96);
  }
}

function diningRoof(W,hall,wing){
  const f=face(W,west,hall.top-.95);
  const {block}=f;
  // Above the main hall a nearly white raised membrane runs east-west.
  const x=-3.89;
  block(x,-.03,-18.26,35.41,1.19,21.21,stone);
  block(x,1.16,-18.26,35.64,.24,21.42,white);
  for(let j=-8;j<=8;j++)block(x+2.03*j,1.4,-18.26,.052,.05,21.11,cream);
  for(const d of [-29.1,-7.4])block(x,-.03,d,35,.58,.31,bronze,'metal');
  for(let j=0;j<4;j++){
    const d=j%2?-4.39:-32.51;
    const u=j<2?-9.91:4.84;
    block(u,-.03,d,7.11,2.09,3.12,cream);
    block(u,2.06,d,7.36,.14,3.28,stone);
    for(let k=0;k<5;k++)block(u,.6+.171*k,d+1.59,5.48,.093,.13,shadow,'metal');
  }
  const low=face(W,west,wing.top-.95);
  low.block(19.17,-.03,-17.65,5.46,.687,25.77,stone);
  for(const d of [-3.4,-33.16])for(const u of [-19.38,-16.4,11.64,19.21]){
    const q=u>14?low:f;
    q.block(u,-.03,d,2.21,1.24,2.42,'#b9b8ad','metal');
    for(const [r,h,c] of [[.911,1.21,titanium],[.798,1.32,shadow],[.19,1.39,titanium]])
      W.cyl('metal',...q.P(u,h,d),r,.074,c,14);
    for(let k=-2;k<=2;k++)q.block(u+.25*k,1.41,d,.061,.043,1.52,titanium,'metal');
  }
}

function cornerCovers(f,g){
  // The shorter canopy on the street side is green-tinted. A pale
  // second canopy turns the corner under the south windows.
  for(const [face,u,d,w,depth,glass] of [[f,13.86,2.67,19.86,5.35,false],[g,-6.97,3.18,11.72,6.36,true]]){
    const {grade,block,solid}=face,H=3.84;
    block(u,H,d,w,.146,depth,glass?'#50867b':'#ece3cf',glass?'metal':'plain');
    block(u,H-.21,depth-.11,w+.1,.37,.293,cream);
    block(u,H+.16,depth-.11,w+.23,.12,.39,white);
    const cols=glass?3:4;
    for(let i=0;i<=cols;i++){
      const a=u+(i/cols-.5)*(w-1.12),y=grade(a,depth-.5)-.35;
      block(a,y,depth-.5,.292,H-y,.292,stone);
      block(a,H-.191,d,.26,.194,depth,titanium,'metal');
      solid(a,depth-.5,.31,.31);
    }
    for(let j=0;j<=cols*3;j++)block(u+(j/(cols*3)-.5)*w,H+.147,d,.072,.067,depth,stone);
  }
}
function diningHall(W,hall,wing,plants){
  const [nw,sw,se,ne]=hall.p,[,,,outerNE]=wing.p,outerSE=wing.p[2];
  const side=p=>face(W,axis(p),hall.lo);
  const top=hall.top-hall.lo,low=wing.top-hall.lo;
  diningFront(W,hall,wing,plants);
  const flank=side([outerSE,outerNE]);
  sideWindows(flank,low,4,8,273);
  sideWindows(side([nw,sw]),top,5,8,305);
  sideWindows(side([ne,nw]),top,5,8,421,true);
  sideWindows(side([outerNE,ne]),low,4,2,539);
  // Expose just the storey above the shared party wall.
  const step=side([se,ne]);
  step.pane(-step.L/2,step.L/2,low-.99,top,0,cream);
  step.cap(0,top-.51,.11,step.L-.15,.65);
  cornerCovers(face(W,west,hall.lo),flank);
  diningRoof(W,hall,wing);
}

export function makeHospitalSouth(W){
  const entries=W.tops.filter(t=>t.hospitalCourt);
  const parts=Object.fromEntries(entries.map(t=>[t.hospitalCourt,t]));
  const plants=[];
  if(parts.court){
    southEntry(W,parts.court);
    roofGarden(W,parts.court,plants);
    plantedIslands(W,plants);
  }
  if(parts.hall&&parts.east)diningHall(W,parts.hall,parts.east,plants);
  return plants;
}
