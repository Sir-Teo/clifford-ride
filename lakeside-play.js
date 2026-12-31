// Rebuild the frame seen from the blue courtyard. Its long axis and
// placement relative to the gate are estimated. All positions in metres.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {campusFloor} from './lakeside-site.js';
const deck=campusFloor-.06,navy='#1652a9',royal='#096bc1',red='#ba3135',
  gold='#f3bd08',steel='#363b41',tau=2*Math.PI;
const uv=[[0,0],[1,0],[1,1],[0,1]];
const box=(W,x,h,z,w,y,d,c)=>W.box('white',x,deck+h,z,w,y,d,c);
function bar(W,[x,y,z],[X,Y,Z],width,colour){
  const dx=X-x,dz=Z-z,L=Math.hypot(dx,Y-y,dz);
  W.box('white',(x+X)/2,deck+(y+Y)/2,(z+Z)/2,width,width,L,colour,
    Math.atan2(dx,dz),-Math.asin((Y-y)/L));
}

// Sweep a rounded trough around the central post. Each section includes
// the underside and both rolled edges, so the spiral reads from below.
const section=[[-.56,.47],[-.544,.54],[-.48,.54],[-.43,.46],[-.38,.14],
  [-.29,.05],[-.18,.015],[0,0],[.18,.015],[.29,.05],[.38,.14],[.43,.46],
  [.48,.54],[.54,.54],[.56,.47],[.47,.095],[.3,-.045],[0,-.092],[-.3,-.045],[-.47,.095]];
export function chutePoint(t,u=0,h=0){
  const a=-Math.PI/2+5.56*t,r=1.105+u;
  return [710.87+r*Math.cos(a),deck+2.21-2.018*t*t*(3-2*t)+h*(1-.49*t**6),706.44+r*Math.sin(a)];
}
function spiral(W){
  const mesh=W.buf('schoolChute',711,706);
  const ring=t=>section.map(([u,h])=>chutePoint(t,u,h));
  const tint=section.map((_,i)=>W.lin(i===1||i===12?'#268ada':i>13?'#0758ad':'#1188d5'));
  let p=ring(0);
  for(let j=0;j<54;j++){
    const q=ring((j+1)/54);
    for(let i=0;i<section.length;i++){
      const k=(i+1)%section.length,A=p[i],B=q[i],C=q[k],D=p[k];
      const a=B.map((x,l)=>x-A[l]),b=D.map((x,l)=>x-A[l]);
      const n=a.map((_,l)=>a[(l+1)%3]*b[(l+2)%3]-a[(l+2)%3]*b[(l+1)%3]);
      const L=Math.hypot(...n);
      mesh.quad(A,B,C,D,n.map(x=>x/L),uv,tint[i]);
    }
    p=q;
  }
  W.cyl('white',710.87,deck,706.44,.104,2.49,navy,12);
  for(const t of [.17,.52,.86]){
    const [x,y,z]=chutePoint(t,-.04,-.11);
    bar(W,[710.87,y-deck-.24,706.44],[x,y-deck,z],.075,navy);
  }
  W.solid(710.87,706.44,3.21,3.23);
}

function tunnel(W,x,y,z,colour){
  const sheet=W.buf('schoolChute',x,z),r=.574;
  const point=(u,t,R)=>[x+u,deck+y+R*Math.sin(t),z+R*Math.cos(t)];
  for(let j=0;j<20;j++){
    const a=tau*j/20,b=tau*(j+1)/20,m=(a+b)/2;
    const ring=(u,U,R,c)=>sheet.quad(point(u,a,R),point(U,a,R),point(U,b,R),point(u,b,R),
      [0,Math.sin(m),Math.cos(m)],uv,W.lin(c));
    ring(-.74,.74,r,colour);
    for(const d of [-.69,.69])ring(d-.039,d+.039,r+.027,colour);
  }
  for(const h of [-.16,.16])for(const d of [-.3,.3])
    box(W,x+d,y+h,z+.543,.085,.086,.033,'#544b3e');
}

// The deck and wider blue cap close both ends. Preserve the original
// detail range for the short posts and skyline batch for the high deck.
const sides=Array.from({length:9},(_,i)=>[Math.sin(tau*i/9),Math.cos(tau*i/9)]);
function upright(W,x,z,h,c){
  const b=h<3.2&&W.details?W.details.batch('white',x,z,W.Buf,false):W.buf('white',x,z);
  const base=b.nv;
  for(const [u,v] of sides)for(const y of [h,0])
    b.v(x+.069*u,deck+y,z+.069*v,u,0,v,0,0,...c);
  for(let i=0;i<9;i++){
    const a=base+2*i,q=base+2*((i+1)%9);
    b.tri(a,a+1,q);b.tri(a+1,q+1,q);
  }
}

// The two toothed shades and the red saucer share a moulded rim.
// Keep one outline per face, including the valleys between teeth.
function shade(W,x,y,z,colour){
  const mesh=W.buf('schoolChute',x,z),saucer=colour===red,n=saucer?20:40;
  const paint=W.lin(colour),dark=paint.map(q=>q*.63);
  function face(x,y,z,n,r,dir,c){
    const start=mesh.nv,points=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n,R=r(i);
      const p=[x+R*Math.sin(a),y,z+R*Math.cos(a)];
      points.push(p);
      mesh.v(...p,0,dir,0,0,0,...c);
    }
    const centre=mesh.nv;
    mesh.v(x,y,z,0,dir,0,0,0,...c);
    for(let i=0;i<n;i++){
      const a=start+i,b=start+(i+1)%n;
      if(dir>0)mesh.tri(centre,a,b);
      else mesh.tri(centre,b,a);
    }
    return points;
  }
  const radius=i=>i%4<2 ? .865 : .721;
  const low=face(x,y,z,n,saucer?()=>.59:radius,-1,dark);
  const high=face(x,y+.109,z,n,saucer?()=>.842:radius,1,paint);
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=low[i],b=low[j];
    const dx=b[0]-a[0],dz=b[2]-a[2],h=saucer?-2.31*Math.hypot(dx,dz):0;
    const L=Math.hypot(dx,h,dz);
    mesh.quad(a,b,high[j],high[i],[-dz/L,h/L,dx/L],uv,paint);
  }
  const count=saucer?4:6;
  for(let i=0;i<count;i++){
    const a=tau*i/count;
    face(x+.415*Math.sin(a),y-.009,z+.415*Math.cos(a),8,()=>.133,-1,paint);
  }
}

export function climbingFrame(W){
  W.mats.schoolChute??=new MeshStandardMaterial({vertexColors:true,roughness:.36,side:DoubleSide});
  const z=705.34,blue=W.lin(navy);
  for(const [j,x] of [699.67,702.42,705.17,707.92,710.23].entries()){
    const h=j===4?2.12:1.10;
    box(W,x,h,z,1.38,.118,1.38,steel);
    for(const s of [-1,1])for(const q of [-1,1]){
      const a=x+s*.625,b=z+q*.625,H=h+1.37;
      upright(W,a,b,H,blue);
      W.cyl('metal',a,deck+H,b,.073,.071,royal,9,.042);
      for(const y of [h-.02,h+.5,h+1.1])W.cyl('metal',a,deck+y,b,.084,.058,steel,9);
    }
    if(j<3)tunnel(W,x+1.37,h+.68,z,j===1?gold:red);
    if(j===1||j===3||j===4){
      W.cyl('white',x,deck+h,z-.12,.061,2.46,navy,10);
      shade(W,x,deck+h+2.36,z-.12,j===4?royal:j===3?gold:red);
    }
    for(const s of [-1,1]){
      if(s===1&&j<4)continue;
      for(const y of [.23,1.01])box(W,x,h+y,z+s*.632,1.18,.052,.052,red);
      for(let k=0;k<7;k++)box(W,x+(k-3)*.156,h+.23,z+s*.632,.042,.79,.04,red);
    }
    if(j===0||j===2){
      for(let i=0;i<7;i++)box(W,x,h-.185*i,z+.774+.241*i,1,.118,.253,steel);
      for(const s of [-1,1]){
        const a=x+.54*s;
        for(let i=0;i<=6;i++)box(W,a,h-.183*i,z+.776+i*.25,.041,.89,.042,red);
        bar(W,[a,h+.91,z+.714],[a,.91,z+2.331],.067,red);
      }
      W.solid(x,z+1.48,1.14,1.68);
    }else if(j!==4){
      box(W,x,h+.19,z+.658,1.16,.917,.117,gold);
      for(const row of [-1,0,1])for(const col of [-1,0,1])
        box(W,x+col*.292,h+.531+row*.24,z+.721,.265,.212,.03,row===col?'#d5961d':'#ffd53b');
      for(const s of [-1,1])box(W,x+.435*s,.027,z+1.152,.047,1.59,.05,red);
      for(let i=0;i<5;i++)box(W,x,.167+i*.264,z+1.152,.891,.045,.054,red);
    }
  }
  for(let i=0;i<5;i++)box(W,708.62+i*.184,1.28+i*.211,z,.217,.093,1.17,steel);
  for(const s of [-1,1])bar(W,[708.47,2.17,z+s*.538],[709.62,3.25,z+s*.538],.05,red);
  W.solid(704.84,z+.23,11.74,1.95);
  spiral(W);
}

// In the more recent facilities photograph a small playhouse and a
// toddler slide flank the approach. Leave the central blue route clear.
export function playhouse(W){
  const pink='#f0abd2',violet='#b77fc7',aqua='#82cce3';
  const x=716.97,z=711.81,mesh=W.buf('schoolChute',x,z);
  // Thin moulded panels use the slide's two-sided finish.
  function panel(a,b,c,d,col){
    const [u,v,w]=b.map((q,i)=>q-a[i]),[U,V,Z]=d.map((q,i)=>q-a[i]);
    const n=[v*Z-w*V,w*U-u*Z,u*V-v*U],len=Math.hypot(...n);
    mesh.quad(a,b,c,d,n.map(q=>q/len),uv,W.lin(col));
  }
  function arch(X,Z,r,y,h,top,col){
    const p=(i,edge)=>{
      const t=i*Math.PI/6;
      return [X,deck+(edge?top:y+h*Math.sin(t)),Z+r*Math.cos(t)];
    };
    for(let i=0;i<6;i++)panel(p(i,0),p(i+1,0),p(i+1,1),p(i,1),col);
  }
  for(const s of [-1,1]){
    for(const u of [-1,1]){
      const a=x+.679*s,b=z+.663*u;
      W.cyl('white',a,deck,b,.218,1.12,pink,8);
      W.cyl('white',a,deck+1.12,b,.256,.368,violet,8,.074);
      W.cyl('white',a,deck+1.488,b,.074,.172,aqua,6,.027);
    }
    box(W,x,0,z+.64*s,1.04,1.14,.126,pink);
    box(W,x-.7,0,z+.43*s,.105,1.14,.164,pink);
    box(W,x,.868,z+.64*s,1.04,.052,.17,violet);
    for(const a of [-.23,.23])box(W,x+a,.48,z+.714*s,.289,.31,.04,aqua);
  }
  arch(x-.753,z,.35,.688,.319,1.14,pink);
  box(W,x+.68,0,z,.098,1.14,1.02,violet);
  W.cyl('white',x,deck+1.14,z,.81,.595,pink,8,.24);
  W.cyl('white',x,deck+1.735,z,.203,.452,violet,8,.032);
  W.solid(x,z,1.86,1.84);

  // One deck joins the blue climbing ramp to the teal chute.
  const a=716.45,b=723.3,cream='#dedcd0';
  box(W,a,.738,b,.9,.082,2.42,'#dbb459');
  box(W,a,.008,b,.812,.73,.914,'#ad303e');
  for(let i=-2;i<=2;i++)box(W,a-.394,.82,b+i*.172,.049,.49,.044,cream);
  box(W,a-.394,1.31,b,.062,.061,.928,cream);
  for(const s of [-1,1]){
    const t=b+s*.833,blue=s<0,body=blue?'#65adf1':'#289da9';
    for(const q of [-1,1]){
      const side=t+q*.33;
      box(W,a,0,side,.862,.738,.091,blue?'#adafb5':body);
      box(W,a,.82,side,.846,.749,.082,blue?gold:cream);
      W.box('white',a,deck+1.69,t+q*.201,.985,.075,.402/Math.cos(.37),red,0,q*.37);
    }
    if(!blue)arch(a-.423,t,.292,1.21,.285,1.567,cream);
    const point=(i,k)=>{
      const f=i/6,y=.04+.78*(blue?f*(2-f):f*f*(3-2*f));
      return [a-1.85+1.4*f,deck+y+(Math.abs(k)===2 ? .103 : 0),t+Math.sign(k)*(Math.abs(k)===2 ? .278 : .213)];
    };
    for(let i=0;i<6;i++){
      for(const [l,r] of [[-2,-1],[-1,1],[1,2]])
        panel(point(i,l),point(i,r),point(i+1,r),point(i+1,l),l===-1?body:blue?'#468bc8':'#208593');
      if(blue){
        const grip=(f,u)=>{
          const A=point(i,1),B=point(i+1,1);
          return [A[0]+f*(B[0]-A[0]),A[1]+f*(B[1]-A[1])+.006,t+u+(i%2 ? .061 : -.061)];
        };
        panel(grip(.27,0),grip(.5,.092),grip(.73,0),grip(.5,-.092),'#357fbb');
      }
    }
  }
  W.solid(a-.713,b,2.41,2.52);
}
