// Small fittings on the walls of the younger children's rooms. Everything
// joins a room's existing plain, metal and glow batches. The sockets follow
// the row beside the classroom bookcase in the facilities gallery. Switches
// by the doors, the clinic fittings and their heights are inferred.
import {ink,pearl,steel,trim} from './school-fittings.js';

// Local u runs right along the wall and d comes out into the room.
function onWall(W,x,z,yaw){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,d)=>[x+c*u+s*d,z-s*u+c*d];
  return {
    box(u,y,d,w,h,l,col,m='plain',roll=0){
      const [X,Z]=at(u,d);W.box(m,X,y,Z,w,h,l,col,yaw,0,roll);
    },
    face(u,y,d,w,h,col,m='plain',uv){
      const [X,Z]=at(u,d);W.panel(m,X,y,Z,w,h,yaw,col,uv);
    }
  };
}
// A Chinese 86 mm plate. Grime gathers under a switch that is used all day.
export function switches(W,x,z,yaw,gangs=2,y=1.3){
  const {box,face}=onWall(W,x,z,yaw),w=gangs>3?.172:.086;
  box(0,y,.006,w,.086,.012,'#eceae2');
  for(let i=0;i<gangs;i++){
    const t=(w-.018)/gangs,u=(i+.5-gangs/2)*t;
    face(u,y+.012,.0125,t-.003,.062,i%2?'#fbfaf5':'#f3f1ea');
    face(u,y+.066,.013,.004,.003,'#7fae8c');
  }
  face(0,y-.05,.0015,w*.8,.044,'#dcd8cf');
}
export function sockets(W,x,z,yaw,count=1,y=.3){
  const {box,face}=onWall(W,x,z,yaw);
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*.104;
    box(u,y,.006,.086,.086,.012,'#edebe3');
    // Two flat pins above, the earthed three below.
    for(const d of [-1,1])face(u+d*.011,y+.053,.0125,.004,.013,ink);
    face(u,y+.034,.0125,.004,.012,ink);
    for(const d of [-1,1])face(u+d*.011,y+.015,.0125,.006,.01,ink);
  }
}
// The lit green sign seen over the doors of the lower gym. A running
// figure and an arrow, with no lettering.
export function exitSign(W,x,y,z,yaw,left=false){
  const {box,face}=onWall(W,x,z,yaw),s=left?-1:1;
  box(0,y,.018,.36,.15,.036,'#c9ccc8','metal');
  face(0,y+.008,.0365,.344,.134,'#1f9d5c','glow');
  const white='#effff4',mark=(u,v,w,h)=>face(s*u,y+v,.0375,w,h,white,'glow');
  mark(-.085,.1,.02,.02);mark(-.09,.06,.022,.037);
  mark(-.066,.076,.03,.01);mark(-.112,.066,.024,.01);
  mark(-.072,.038,.03,.018);mark(-.06,.02,.01,.02);mark(-.113,.04,.03,.01);
  mark(.055,.066,.1,.018);
  for(let i=0;i<4;i++)mark(.105+i*.01,.075-.032+i*.008,.011,.064-i*.016);
}
// Tumbling E chart, five rows. Each letter is a spine and three bars.
export function eyeChart(W,x,y,z,yaw){
  const {box,face}=onWall(W,x,z,yaw);
  box(0,y,.012,.3,.78,.024,'#d5d8d5','metal');
  face(0,y+.012,.0245,.276,.756,'#fffdf5','glow');
  const rows=[[1,.105],[2,.068],[3,.046],[4,.031],[5,.021]];
  let top=y+.735,n=0;
  for(const [count,a] of rows){
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*Math.max(a*1.5,.052),v=top-a/2,turn=(n++*7+count)%4;
      const bar=(p,q,w,h)=>{
        for(let k=0;k<turn;k++)[p,q,w,h]=[-q,p,h,w];
        face(u+p*a,v+(q-h/2)*a,.0255,w*a,h*a,'#23262a');
      };
      bar(-.4,0,.2,1);
      for(const q of [-.4,0,.4])bar(.1,q,.8,.2);
    }
    top-=a+.045;
  }
  for(const q of [.02,.045])face(0,y+q,.0255,.2,.004,'#8e9490');
}
// White steel first-aid cabinet, green cross on the door.
export function firstAid(W,x,y,z,yaw){
  const {box,face}=onWall(W,x,z,yaw);
  box(0,y,.065,.38,.46,.13,'#e6e9e8');
  box(0,y+.008,.136,.364,.444,.014,'#f4f6f4');
  face(0,y+.17,.1435,.05,.15,'#23895a');face(0,y+.22,.1438,.15,.05,'#23895a');
  box(.155,y+.18,.148,.014,.07,.018,steel,'metal');
  for(const h of [.07,.36])box(-.184,y+h,.136,.012,.05,.022,'#9fa5a4','metal');
}
// Plain round wall clock: rim, face, twelve marks and two hands.
export function clock(W,x,y,z,yaw,r=.15){
  const {face}=onWall(W,x,z,yaw),b=W.buf('plain'),c=Math.cos(yaw),s=Math.sin(yaw);
  const disc=(R,d,col)=>{
    const n=24,tone=W.lin(col),v=(u,h)=>b.v(x+c*u+s*d,y+h,z-s*u+c*d,s,0,c,0,0,...tone);
    const k=v(0,0);
    for(let i=0;i<n;i++)v(R*Math.cos(i*Math.PI/12),R*Math.sin(i*Math.PI/12));
    for(let i=0;i<n;i++)b.tri(k,k+1+i,k+1+(i+1)%n);
  };
  disc(r,.03,ink);disc(r*.9,.033,pearl);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,l=i%3?.012:.022;
    face(r*.78*Math.sin(a),y+r*.78*Math.cos(a)-l/2,.034,i%3?.005:.008,l,ink);
  }
  // Ten past eight. The bars turn about the centre.
  for(const [a,l,w] of [[1.05,r*.68,.008],[4.28,r*.46,.011]]){
    const S=Math.sin(a),C=Math.cos(a),p=(t,q)=>{
      const u=S*t+C*q,h=C*t-S*q;
      return [x+c*u+s*.036,y+h,z-s*u+c*.036];
    };
    b.quad(p(-.015,w/2),p(-.015,-w/2),p(l,-w/2),p(l,w/2),[s,0,c],[[0,0],[1,0],[1,1],[0,1]],W.lin(ink));
  }
}
// Louvred air grille, seen in a row of three above the library shelves.
export function grille(W,x,y,z,yaw,w=.96,h=.16){
  const {box,face}=onWall(W,x,z,yaw);
  box(0,y,.012,w,h,.024,'#b3b6b3');
  for(let i=0;i<4;i++)face(0,y+.02+i*(h-.03)/4,.0245,w-.04,.016,'#676c6b');
}
export function speaker(W,x,y,z,yaw){
  const {box}=onWall(W,x,z,yaw);
  box(0,y+.1,.05,.06,.1,.1,steel,'metal');
  box(0,y,.16,.22,.36,.2,'#26292c');
  box(0,y+.02,.263,.196,.32,.008,'#3a3e41');
}
