// Small shared fittings for the older students' rooms and sports halls.
// Positions are inferred from ordinary school practice, except where a
// caller cites a source. Everything joins the room's existing batches.
const pi=Math.PI,plate='#f1efe6',shade='#b9b8b0',dark='#3a4145';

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
    b.tri(a,a+n,c,c,a+n,c+n);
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

// n is the wall's inward normal: [1,0], [-1,0], [0,1] or [0,-1].
const against=(W,x,z,[u,v])=>(out,along,y,t,w,h,c)=>
  W.box('plain',x+u*(out+t/2)+Math.abs(v)*along,y,z+v*(out+t/2)+Math.abs(u)*along,
    u?t:w,h,u?w:t,c);
// Printed marks and slots need a face, not a whole box.
const mark=(W,x,z,[u,v])=>(out,along,y,w,h,c)=>
  W.panel('plain',x+u*out+Math.abs(v)*along,y,z+v*out+Math.abs(u)*along,w,h,Math.atan2(u,v),c);
export function switches(W,x,z,n,{gangs=3,top=0,y=1.28}={}){
  const m=mark(W,x,z,n),w=.058*gangs+.034;
  // The dark gasket reads as a contact line on a pale wall.
  m(.004,0,y-.005,w+.012,.098,'#86877f');m(.012,0,y,w,.088,plate);
  for(let i=0;i<gangs;i++)m(.0155,(i-(gangs-1)/2)*.058,y+.016,.044,.056,i%2?'#dad8ce':'#c6c6bd');
  if(top){
    const at=h=>W.V(x+n[0]*.009,h,z+n[1]*.009);
    W.beam('plain',at(y+.09),at(top),n[0]?.018:.026,n[0]?.026:.018,'#d2d0c6',true);
  }
}
export function sockets(W,x,z,n,y=.3){
  const m=mark(W,x,z,n);
  m(.004,0,y-.004,.16,.096,'#98988f');m(.012,0,y,.15,.088,plate);
  for(const s of [-1,1]){
    m(.0155,s*.036,y+.05,.027,.008,dark);
    m(.0155,s*.036,y+.021,.022,.014,dark);
  }
}
export function detector(W,x,y,z){
  W.cyl('plain',x,y-.041,z,.04,.041,shade,8,.066,1);
}
// One set for a room from roomShell with a door in its -x wall: switches
// on the latch side, double sockets on the end walls, two detectors.
export function roomFittings(W,width,depth,height,door,{side=-1,end=.9}={}){
  const x=-width/2;
  switches(W,x,door.z+side*(door.width/2+.27),[1,0],{top:height});
  for(const s of [-1,1]){
    sockets(W,s*width*.36,0,[0,1]);
    sockets(W,s*width*end*.36,depth,[0,-1]);
    detector(W,-width*.142,height,depth*(.5+.27*s));
  }
}
// Two dry-powder cylinders in their floor box, with the alarm above.
export function firePoint(W,x,z,n,{alarm=true}={}){
  const b=against(W,x,z,n),m=mark(W,x,z,n),red='#b92a2b';
  b(.005,0,.02,.19,.46,.57,red);
  m(.199,0,.05,.4,.47,'#d8453c');m(.203,0,.335,.29,.1,'#f5ead9');m(.207,0,.376,.2,.018,red);
  m(.203,0,.545,.1,.02,shade);
  if(!alarm)return;
  b(0,0,1.42,.035,.1,.1,red);m(.039,0,1.442,.056,.056,'#f4f1e6');
  b(0,0,2.18,.05,.13,.09,red);m(.054,0,2.2,.1,.05,'#e8d9d2');
  m(.006,0,1.52,.02,.66,'#c4bfb3');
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
