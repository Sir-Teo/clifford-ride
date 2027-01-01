// Small shared fittings for every school room: switches, sockets, signs,
// clocks, detectors, fire points, cups and curtains. Everything joins the
// room's existing plain, metal and glow batches. The sockets follow the row
// beside the classroom bookcase in the facilities gallery. Other positions
// and heights are inferred, except where a caller cites a source.
import {ink,pearl,steel} from './school-fittings.js';
const pi=Math.PI,plate='#f1efe6',shade='#b9b8b0';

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
// Flat faces only. The dark gasket reads as a contact line on a pale wall.
// With a ceiling height, surface conduit runs up from the plate.
export function switches(W,x,z,yaw,gangs=2,{y=1.3,top=0}={}){
  const {face}=onWall(W,x,z,yaw),w=.058*gangs+.03;
  face(0,y-.006,.004,w+.012,.099,'#86877f');face(0,y,.012,w,.088,plate);
  for(let i=0;i<gangs;i++)face((i-(gangs-1)/2)*.058,y+.016,.0155,.044,.056,i%2?'#dad8ce':'#c6c6bd');
  if(top)face(0,y+.088,.008,.024,top-y-.088,'#d2d0c6');
}
// A double plate per count. Two flat pins above, the earthed three below.
export function sockets(W,x,z,yaw,count=1,y=.3){
  const {face}=onWall(W,x,z,yaw),w=.1*count-.01;
  face(0,y-.005,.004,w+.012,.098,'#98988f');face(0,y,.012,w,.088,plate);
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*.1;
    for(const d of [-1,1]){
      face(u+d*.011,y+.053,.0155,.005,.014,ink);
      face(u+d*.013,y+.014,.0155,.007,.011,ink);
    }
    face(u,y+.033,.0155,.005,.013,ink);
  }
}
export function detector(W,x,y,z){
  W.cyl('plain',x,y-.041,z,.04,.041,shade,8,.066,1);
}
// One set for a room from roomShell with a door in its -x wall: switches
// on the latch side, double sockets on the end walls, two detectors.
export function roomFittings(W,width,depth,height,door,{side=-1,end=.9}={}){
  switches(W,-width/2,door.z+side*(door.width/2+.27),pi/2,3,{top:height});
  for(const s of [-1,1]){
    sockets(W,s*width*.36,0,0,1);
    sockets(W,s*width*end*.36,depth,pi,2);
    detector(W,-width*.142,height,depth*(.5+.27*s));
  }
}
// Two dry-powder cylinders in their floor box, with the alarm above.
export function firePoint(W,x,z,yaw,{alarm=true}={}){
  const {box,face}=onWall(W,x,z,yaw),red='#b92a2b';
  box(0,.02,.1,.46,.57,.19,red);
  face(0,.05,.199,.4,.47,'#d8453c');face(0,.335,.203,.29,.1,'#f5ead9');face(0,.376,.207,.2,.018,red);
  face(0,.545,.203,.1,.02,shade);
  if(!alarm)return;
  box(0,1.42,.0175,.1,.1,.035,red);face(0,1.442,.039,.056,.056,'#f4f1e6');
  box(0,2.18,.025,.13,.09,.05,red);face(0,2.2,.054,.1,.05,'#e8d9d2');
  face(0,1.52,.006,.02,.66,'#c4bfb3');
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
// Turned silhouette: [radius, height] pairs joined with smooth normals.
export function turned(W,m,x,y,z,profile,colour,n=10){
  const b=W.buf(m),start=b.nv,last=profile.length-1;
  for(let j=0;j<=last;j++){
    const [r,h]=profile[j],[r0,h0]=profile[Math.max(0,j-1)],[r1,h1]=profile[Math.min(last,j+1)];
    const l=Math.hypot(h1-h0,r1-r0)||1,out=(h1-h0)/l,up=(r0-r1)/l;
    const col=W.lin(Array.isArray(colour)?colour[j]:colour);
    for(let i=0;i<n;i++){
      const a=2*pi*i/n,c=Math.cos(a),s=Math.sin(a);
      b.v(x+r*c,y+h,z+r*s,c*out,up,s*out,0,0,...col);
    }
  }
  for(let j=0;j<last;j++)for(let i=0;i<n;i++){
    const a=start+j*n+i,c=start+j*n+(i+1)%n;
    // A ring of no radius is a point. Skip the empty half of its faces.
    if(profile[j][0])b.tri(a,a+n,c);
    if(profile[j+1][0])b.tri(c,a+n,c+n);
  }
}
// Trophy on a turned stem with two looped handles in the plane of z.
export function trophy(W,x,y,z,h,r,colour,n=8){
  turned(W,'metal',x,y,z,[[r*.62,0],[r*.16,h*.12],[r*.15,h*.34],[r*.66,h*.46],
    [r*.93,h*.74],[r,h],[0,h*.6]],colour,n);
  const b=W.buf('metal'),col=W.lin(colour),w=r*.13;
  for(const s of [-1,1]){
    const path=[[.62,.45],[1.4,.57],[1.42,.86],[.94,.91]].map(([u,v])=>[z+s*u*r,y+v*h]);
    for(let i=0;i<3;i++){
      const [a,c]=path[i],[d,e]=path[i+1],l=Math.hypot(d-a,e-c),p=-(e-c)/l*w,q=(d-a)/l*w;
      const face=[[x+w,c-q,a-p],[x+w,e-q,d-p],[x+w,e+q,d+p],[x+w,c+q,a+p]];
      b.quad(...(s>0?face.reverse():face),[1,0,0],undefined,col);
      // The outer edge gives the loop thickness in oblique views.
      const o=s>0?-1:1;
      const edge=[[x+w,c+o*q,a+o*p],[x-w,c+o*q,a+o*p],[x-w,e+o*q,d+o*p],[x+w,e+o*q,d+o*p]];
      b.quad(...(s>0?edge:edge.reverse()),[0,o*q/w,o*p/w],undefined,col);
    }
  }
}
// Gathered cloth on a wall at +x. Folds narrow towards the heading tape.
export function curtain(W,x,y,z,w,h,colours=['#35608a','#4f7fb4']){
  const b=W.buf('plain'),n=12,start=b.nv,a=W.lin(colours[0]),c=W.lin(colours[1]);
  for(let i=0;i<=n;i++){
    const u=i/n-.5,f=Math.sin(i*pi*.5+.6),g=Math.cos(i*pi*.5+.6);
    for(const [t,depth,width] of [[0,.05,1],[1,.022,.9]]){
      const k=.5+.5*f,nz=-g*.72;
      b.v(x+depth*f,y+t*h,z+u*w*width,Math.sqrt(1-nz*nz),0,nz,0,0,
        ...a.map((v,j)=>v*(1-k)+c[j]*k));
    }
  }
  for(let i=0;i<n;i++){
    const q=start+2*i;
    b.tri(q,q+1,q+2,q+2,q+1,q+3);
  }
}
