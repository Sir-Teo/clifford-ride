// Northern elevations and workshop returns of the paired showrooms at
// the 耀福街 turnoff. Geometry is shared by both quality profiles.
import {showroomGlass,vwMark} from './showroom-glass.js';
import {showroomCourt} from './showroom-court.js';

const sites=[
  [5354,4,[12238,-7785,11790,-6825,11382,-7015,11830,-7975]],
  [5355,5,[12782,-7495,12528,-6996,12118,-7205,12372,-7704]]
];
export function showroomShell(t,D){
  if(!D?.buildings||t?.p?.length!==4||(t.st!==4&&t.st!==5))return false;
  const [id,st,p]=sites[t.st-4];
  const b=D.buildings[id];
  return b?.[0]===st&&b[1]===(st===4?2:4)&&b[4]?.length===8&&p.every((x,i)=>x===b[4][i]&&x/10===t.p[3-(i>>1)][i%2]);
}

const zinc='#b5bbbf',white='#e4e2dc',ink='#212634',black='#1b2025',slate='#3c4956';
function wall(W,t,i){
  const [x,z]=t.p[i],[X,Z]=t.p[(i+1)%4],l=Math.hypot(X-x,Z-z);
  const a=(X-x)/l,b=(Z-z)/l,yaw=Math.atan2(-b,a),roof=t.top;
  const pt=(u,y,v)=>[x+a*u-b*v,y,z+b*u+a*v];
  const ground=(u,v=0)=>W.ground(x+a*u-b*v,z+b*u+a*v);
  function block(u,y,v,w,h,d,c,m='metal'){
    W.box(m,...pt(u,y,v),w,h,d,c,yaw);
  }
  function post(u,v,r){
    const y=ground(u,v),[X,,Z]=pt(u,y,v);
    W.cyl('metal',X,y-.21,Z,r,roof-y-.16,black,10);
    W.cyl('metal',X,y-.08,Z,r+.063,.51,slate,10);
    W.cyl('metal',X,roof-.91,Z,r+.057,.27,zinc,10);
    W.solid(X,Z,2*r+.06,2*r+.06);
  }
  const N=[-b,0,a];
  function pane(u,U,y,Y,v,f,g,c=[.94,.99,1],height=.99){
    W.buf('showroom',x,z).quad(pt(u,y,v),pt(U,y,v),pt(U,Y,v),pt(u,Y,v),N,
      [[f,.01],[g,.01],[g,height],[f,height]],c);
  }
  function plate(label,u,y,v,w,h,o={}){
    W.sign(label,...pt(u,y,v),yaw,w,h,{pixelsPerMetre:Math.min(72,500/w),fg:'#f8fafb',glow:.7,...o});
  }
  function stop(u,v,w,d){
    const [x,,z]=pt(u,0,v);
    W.solid(x,z,w,d,yaw);
  }
  return {x,z,a,b,l,roof,yaw,N,pt,ground,block,pane,post,plate,stop};
}

function workshop(f,west,side){
  const {l,roof,ground,pane,block}=f;
  const start=side?(west?11.8:15):0,flip=side===2;
  const pos=u=>flip?l-u:u;
  if(start){
    pane(flip?l-start:0,flip?l:start,ground(pos(0))-.19,roof-.57,.081,.04,.33);
    for(let k=0;k<8;k++)block(pos(k*start/8),ground(pos(k*start/8))-.22,.116,.075,roof-ground(pos(k*start/8))-.23,.123,ink);
    for(const y of [roof-4.25,roof-7.6])block(pos(start/2),y,.123,start,.071,.081,slate);
    block(pos(start/2),roof-.6,.09,start,.61,.28,west?white:ink);
  }
  const n=Math.round((l-start)/6.32),span=(l-start)/n;
  for(let j=0;j<n;j++){
    const u=pos(start+(j+.5)*span),y=ground(u);
    block(u-span/2,y-.64,.097,.124,roof-y+.64,.19,slate);
    if(j%4===1){
      block(u,y-.3,.105,4.81,4.88,.139,white);
      block(u,y-.3,.19,4.33,4.54,.075,slate);
      for(let k=0;k<8;k++)block(u,y+.321+k*.49,.249,4.32,.059,.058,zinc);
    }else{
      const h=west?y+.5:roof-7.5;
      pane(u-1.921,u+1.921,h,h+3.4,.154,0,.116,[.59,.68,.71]);
      for(const t of [-1,0,1])block(u+t,h,.214,.069,3.4,.077,slate);
      block(u,h+2.57,.212,3.86,.066,.078,slate);
    }
  }
  for(let j=0;j<9;j++)block(pos((l+start)/2),roof-.34-.67*j,.064,l-start,.043,.067,'#737f86');
}

function facade(f,large){
  const {l,roof,ground,pane,block}=f;
  for(let i=0;i<24;i++){
    const u=l*i/24,U=l*(i+1)/24;
    const k=large?1:.93;
    pane(u,U,ground(u)-.43,roof-.411,.179,i/24,(i+1)/24,[k,k,k]);
    block(u,ground(u)-.4,.21,.075,roof-ground(u),.124,large?slate:ink);
  }
  for(const y of large?[1.5,4.91,6.28,9.51]:[3.2,7.6])
    block(l/2,roof-y,.253,l,.066,.082,large?'#848d95':slate);
}

function portal(f,u,w,y,h,v,c){
  const {block,pane}=f;
  block(u,y-.16,v,w,h+.16,.49,c);
  pane(u-w/2+.55,u+w/2-.55,y,h+y-1.4,v+.261,.485,.595,[.58,.62,.64],.44);
  for(const side of [-1,0,1])block(u+side*(w/2-.6),y,v+.299,.103,h-1.38,.12,ink);
  block(u,y+2.94,v+.32,w-1.06,.091,.11,slate);
  for(const side of [-1,1])block(u+side*.13,y+.86,v+.43,.049,.86,.059,zinc);
}

function whiteHall(f){
  const {l,roof,ground,block,plate}=f;
  facade(f,false);
  block(l/2,roof-.7,.23,l+.1,.72,.91,white,'plain');
  for(const u of [.28,l-.28])block(u,ground(u)-.37,.183,.602,roof-ground(u)-.31,.81,white,'plain');
  const y=ground(29.6,.8);
  portal(f,29.6,8.06,y,6.13,.557,white);
  plate('',32.12,y+5.33,.833,1.42,1.42,{draw:vwMark,glow:.32});
  const base=ground(39.43,.8);
  // Recess at the service portal. The through lane behind it remains
  // inside the workshop collision footprint.
  block(39.43,base-.32,.342,8.72,4.47,.095,'#141920');
  for(const u of [35.26,43.6])block(u,base-.33,.738,.66,5.55,.933,white,'plain');
  block(39.43,base+4.03,.743,9,1.19,.91,white,'plain');
  block(39.43,base+5.21,.75,9,.17,.964,zinc);
  plate('售 后 服 务',39.43,base+4.61,1.223,3.21,.63,{fg:ink,glow:.12});
  f.stop(39.43,.65,9,1.07);
  block(6.48,roof-8.1,.47,12.46,6.48,.311,'#6b4337','plain');
  block(6.48,roof-8.8,.708,12.47,2.31,.28,'#3e2726');
  for(let j=0;j<7;j++)block(.33+2.05*j,roof-6.55,.66,.035,4.87,.043,slate);
  plate('思皓',6.48,roof-7.61,.88,3.28,1.48,{glow:.56});
  plate('广州鸿粤',10.25,roof-7.61,.88,3.33,.85,{glow:.47});
}

function blackHall(f){
  const {l,roof,ground,block,post,plate}=f,m=l/2;
  facade(f,true);
  block(m,roof-.37,.932,l+1.64,.35,5.41,black);
  for(let j=0;j<9;j++){
    const u=.61+(l-1.22)*j/8;
    block(u,roof-.591,1.14,.122,.22,5.64,slate);
    if(j!==4)post(u,1.91,.157);
  }
  // High central frame with an inset pair of glazed doors and a flat blade.
  const y=ground(m,.87);
  for(const u of [m-4.04,m+4.04])block(u,y-.22,.525,.41,roof-y-1.65,.57,zinc);
  block(m,roof-1.97,.525,8.41,.385,.57,zinc);
  block(m,y+4.73,1.89,8.76,.228,3.91,black);
  portal(f,m,7.64,y,4.74,.763,slate);
  for(const [pos,text,width] of [[m*.397,'Mercedes-Benz',14.75],[m*1.613,'广 州 鸿 粤 星 辉',15.4]]){
    block(pos,roof-3.18,2.12,width+.23,.084,.069,black);
    plate(text,pos,roof-2.54,2.176,width,1.43,{serif:pos<m,weight:500,fill:.87,glow:.82});
  }
}

export function showrooms(W){
  const matching=W.tops.filter(t=>showroomShell(t,W.D));
  if(!matching.length)return [];
  showroomGlass(W);
  const courts=[];
  for(const t of matching){
    const f=wall(W,t,3),depth=Math.hypot(t.p[2][0]-t.p[3][0],t.p[2][1]-t.p[3][1]);
    const west=t.st===4,base=t.lo-5;
    // Stop the body inside the metal cap. A 2 mm separation between the
    // broad top faces produced alternating strips from the aerial camera.
    f.block(f.l/2,base,-depth/2,f.l,t.top-base-.155,depth,west?'#868f98':'#c6c5be','plain');
    f.block(f.l/2,t.top-.181,-depth/2,f.l+.12,.183,depth+.12,west?'#ded7c4':'#8b7d6b');
    for(let i=0;i<3;i++)workshop(wall(W,t,i),west,i===1?0:i?2:1);
    if(west)whiteHall(f);else blackHall(f);
    courts.push(showroomCourt(W,f,west));
  }
  return courts;
}
