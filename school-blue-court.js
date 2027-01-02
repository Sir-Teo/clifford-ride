// The two-storey galleries around the blue court. Shapes follow the April
// 2019 photograph from the northeast corner. See docs/kindergarten.md.
import {R,xc,court,hall,passage,notch,sides,at,reach,bay,piers,first,eave,lintel,band,stair,
  flight,columns,portals} from './school-blue-plan.js';
import {dormStone} from './dorm-walk.js';

const white='#f3f1e8',shade='#dedbd1',stone='#e2dbcf',teal='#24998d',
  steel='#dfe3e1',ink='#2c3a40',red='#c3323b',roof='#bdb9ad';
const flat=[0,1,0];

export function blueCourt(W,Y){
  const {compact}=W;
  const colour=new Map(),lin=c=>colour.get(c)??(colour.set(c,W.lin(c)),colour.get(c));
  // Faces are named by the way they look. The winding follows from that.
  function face(a,b,c,d,look,col,m='plain',light){
    const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=Math.hypot(...n);
    if(l<1e-7)return;
    const turn=n[0]*look[0]+n[1]*look[1]+n[2]*look[2]<0;
    n=n.map(k=>(turn?-k:k)/l);
    const w=Math.hypot(...u)/3,h=Math.hypot(...v)/3;
    const q=turn?[b,a,d,c]:[a,b,c,d],s=light&&(turn?[light[1],light[0],light[3],light[2]]:light);
    W.buf(m,a[0],a[2]).quad(...q,n,[[0,0],[w,0],[w,h],[0,h]],typeof col==='string'?lin(col):col,undefined,s);
  }
  const H=h=>Y+h,tiles=dormStone(W);
  // ---- straight sides. u runs along, d comes out towards the yard.
  function side(x,z,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const P=(u,y,d)=>[x+u*c+d*s,Y+y,z-u*s+d*c];
    const look=(u,y,d)=>[u*c+d*s,y,-u*s+d*c];
    const box=(u,y,d,w,h,b,col=white,m='plain',...r)=>W.box(m,...P(u,y,d),w,h,b,col,yaw,...r);
    const panel=(a,b,y,t,d,col,m,light)=>face(P(a,y,d),P(b,y,d),P(b,t,d),P(a,t,d),look(0,0,1),col,m,light);
    return {P,look,box,panel,yaw};
  }
  const N=side(sides.x,court.north,0),S=side(sides.sx,court.south,Math.PI),
    E=side(court.east,sides.z,-Math.PI/2),Wt=side(court.west,sides.z,Math.PI/2);

  // Dark aluminium casements over a low wall, doors with a top light.
  function window(q,u,y,w,h,cols,rows,d){
    q.panel(u-w/2-.05,u+w/2+.05,y-.05,y+h+.05,d+.03,ink);
    q.panel(u-w/2,u+w/2,y,y+h,d+.05,[.5,.62,.66],'foyer');
    for(let i=0;i<=cols;i++){const v=u+w*(i/cols-.5);q.panel(v-.022,v+.022,y,y+h,d+.07,steel,'metal')}
    for(let i=0;i<=rows;i++){const v=y+h*i/rows;q.panel(u-w/2,u+w/2,v-.02,v+.02,d+.072,steel,'metal')}
    q.box(u,y-.1,d+.07,w+.18,.07,.16,shade);
  }
  function door(q,u,y,d,col='#2b3a40'){
    q.panel(u-.56,u+.56,y,y+2.66,d+.03,'#8f979a');
    q.panel(u-.5,u+.5,y+.02,y+2.08,d+.05,col);
    q.panel(u-.5,u+.5,y+2.14,y+2.6,d+.05,[.5,.62,.66],'foyer');
    q.panel(u-.3,u+.3,y+1.25,y+1.85,d+.065,'#121c21');
    q.box(u+.4,y+.98,d+.06,.04,.16,.05,steel,'metal');
  }
  // Skirting, a soft shadow under the slab and the classroom openings.
  function wall(q,runs,d,openings){
    for(const [a,b] of runs)q.panel(a,b,0,.16,d+.025,'#a9a49a');
    for(const [kind,u,f,w=3.4,cols=4,y=.95,h=2] of openings){
      const base=f?first:0;
      if(kind==='door')door(q,u,base,d,w);
      else window(q,u,base+y,w,h,cols,2,d);
    }
  }
  const back=court.north-hall.north;
  const u=x=>x-sides.x,v=x=>sides.sx-x;
  wall(N,[[u(hall.west),u(passage[0])],[u(passage[1]),u(hall.east)]],-back,[
    ['window',-12.15,0,3.2],['window',7.4,0,3.5,4],['door',10.4,0],['door',13.2,0,'#245e58'],
    ['door',-13.6,1],['window',-10.4,1,3.9,4,1.05,1.55],['door',-7,1],['window',-2.9,1,3.9,4,1.05,1.55],
    ['window',2.3,1,3.9,4,1.05,1.55],['door',5.5,1],['window',9,1,3.9,4,1.05,1.55],['door',12.3,1]]);
  const sd=-(hall.south-court.south);
  wall(S,[[v(notch[0]),v(hall.west)]],sd,[
    ['window',-.5,0,3.1,4],['door',1.85,0],['door',-4.4,0],['window',-7,0,2.4,3],
    ['window',5.6,0,3.4,4],['door',8.7,0],['window',11.6,0,2.9,3],
    ['window',-.9,1,3.3,4,1.05,1.55],['door',1.75,1],['door',-3.8,1],['window',-7.3,1,4.4,5,1.05,1.55],
    ['door',-11,1],['window',5.6,1,3.9,4,1.05,1.55],['door',8.9,1],['window',11.7,1,2.9,3,1.05,1.55]]);
  const ed=-(hall.east-court.east);
  wall(E,[[hall.north-sides.z,hall.south-sides.z]],ed,[
    ['window',0,0,3.3,4],['door',2.6,0],['door',-2.6,0],['window',-6.6,0,3.6],['window',6.6,0,3.6],['door',-10.2,0],['door',10.2,0],
    ['window',0,1,3.3,4,1.05,1.55],['door',2.6,1],['door',-2.6,1],['window',-6.8,1,3.9,4,1.05,1.55],['window',6.8,1,3.9,4,1.05,1.55]]);
  const wd=-(court.west-hall.west);
  wall(Wt,[[-15.7,15.7]],wd,[
    ['window',-10.9,0,3.7,4,.95,2.3],['door',-7.9,0],['window',-4.6,0,3.6],['window',4.6,0,3.6],['door',7.9,0],['window',10.9,0,3.7,4,.95,2.3],
    ['window',-10.6,1,3.9,4,1.05,1.55],['door',-7.3,1,'#b98a3c'],['window',-2.9,1,3.9,4,1.05,1.55],['door',.9,1,'#245e58'],
    ['window',4.2,1,3.9,4,1.05,1.55],['door',7.7,1,'#b98a3c'],['window',11,1,3.9,4,1.05,1.55]]);

  // ---- slabs between the first floor wall and the bands
  // Slices of a side that ends on the bow are cut along z.
  const arcX=(z,d)=>{
    // The western edge at a given z and depth behind the arc.
    const r=R-d;
    return xc+Math.sqrt(Math.max(0,r*r-(z-sides.z)**2));
  };
  const slab=(q,t,thick,top,under,light)=>{
    // Floor tiles run through from one slab to the next.
    const [a,b,c,d]=q.map(([x,z])=>[x,H(t),z]);
    const e=(b[2]-a[2])*(c[0]-b[0])-(b[0]-a[0])*(c[2]-b[2])>0?[a,b,c,d]:[b,a,d,c];
    W.buf(tiles,a[0],a[2]).quad(...e,flat,e.map(([x,,z])=>[x/1.92,z/1.92]),lin(top),undefined,light);
    face(...q.map(([x,z])=>[x,H(t-thick),z]),[0,-1,0],under,'plain',light);
  };
  const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
  const f=first,dim=[.72,.72,.84,.84];
  slab(rect(hall.west,hall.north,hall.east,court.north),f,.26,stone,white,[.72,.84,.84,.72]);
  slab(rect(hall.west,court.south,hall.east,hall.south),f,.26,stone,white,[.84,.72,.72,.84]);
  slab(rect(court.east,court.north,hall.east,court.south),f,.26,stone,white,[.84,.84,.72,.72]);
  const end=stair.run[3],cut=at(end,0)[1]-sides.z;
  const zs=[court.north,sides.z-cut,sides.z-7.6,sides.z-3.8,sides.z,sides.z+3.8,sides.z+7.6,sides.z+cut,court.south];
  for(let i=0;i<zs.length-1;i++){
    const a=zs[i],b=zs[i+1],d=i===0||i===zs.length-2?stair.outer:stair.inner+.1;
    slab([[hall.west,a],[hall.west,b],[arcX(b,d),b],[arcX(a,d),a]],f,.26,stone,white,dim);
  }

  // ---- bands. A solid teal parapet over a white beam with one rail.
  function bandRun(q,a,b,d,thick=.2){
    const m=(a+b)/2,w=b-a;
    q.box(m,f-.42,d,w,.42,thick+.02,white);
    q.panel(a,b,f,f+band,d+thick/2+.012,teal);
    face(q.P(b,f,d-thick/2),q.P(a,f,d-thick/2),q.P(a,f+band,d-thick/2),q.P(b,f+band,d-thick/2),q.look(0,0,-1),white);
    q.box(m,f+band,d,w+.02,.045,thick+.05,white);
    rails(q,a,b,d);
  }
  function rails(q,a,b,d){
    const n=Math.max(1,Math.round((b-a)/1.7));
    q.box((a+b)/2,f+band+.17,d,b-a,.05,.05,white,'metal');
    for(let i=0;i<n;i++)q.box(a+(i+.5)*(b-a)/n,f+band+.03,d,.035,.16,.035,white,'metal');
  }
  const gap=2.69,pier=1.02;
  for(const [q,l,r] of [[N,u(at(-reach,.5)[0]),court.east-sides.x],[S,sides.sx-court.east,v(at(reach,.5)[0])],[E,-reach+.28,reach-.28]]){
    bandRun(q,l,-gap-.1,.16);
    bandRun(q,gap+.1,r,.16);
    bandRun(q,-gap-.1,gap+.1,-.16);
  }

  // ---- round columns
  const sidesOf=compact?8:12;
  for(const [x,z] of columns){
    const bow=x<court.west+.1&&Math.abs(z-sides.z)<9;
    W.cyl('plain',x,H(-.06),z,.19,(bow?eave-.2:eave-.3)+.06,white,sidesOf);
    W.cyl('plain',x,H(-.02),z,.215,.16,'#b3ada1',sidesOf);
    W.solid(x,z,.36,.36);
  }

  // ---- entrance frames with their raised roofs
  function frame(q,stripes){
    for(const s of [-1,1]){
      q.box(s*gap,-.1,.32,pier,lintel+.1,.86);
      q.box(s*gap,-.06,.32,pier+.03,.15,.89,'#aaa498');
      if(stripes)for(let i=0;i<4;i++)q.box(s*gap,.34+i*.235,.32,pier+.022,.125,.882,red);
      const [x,,z]=q.P(s*gap,0,.32);
      W.solid(x,z,pier,.86,q.yaw);
      // The wing roofs run into a deep box beside each pier.
      q.box(s*(gap+pier/2+.55),eave-1.35,.05,1.1,1.1,.5);
    }
    q.box(0,eave-.35,.32,gap*2-pier+.02,lintel-eave+.35,.72);
    raised(q,.32,lintel);
  }
  // A thin square slab, tilted up towards the yard, on paired fins with a
  // shallow arch between them.
  function raised(q,d,base){
    const w=4.35,front=2.15,rear=-6.25,lo=12.05,hi=13.0,t=.17,tilt=(hi-lo)/(front-rear);
    const under=e=>lo+(e-rear)*tilt;
    const edge=[[-w,rear],[w,rear],[w,front],[-w,front]];
    const low=edge.map(([a,e])=>q.P(a,under(e),e)),top=edge.map(([a,e])=>q.P(a,under(e)+t,e));
    face(...low,[0,-1,0],white,'plain',[.72,.72,.95,.95]);
    face(...top,flat,roof);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,[a,e]=edge[i],[b,g]=edge[j];
      face(low[i],low[j],top[j],top[i],q.look((a+b)/8,0,(e+g)/2-(front+rear)/2),white);
    }
    for(const s of [-1,1])for(const e of [d,rear+1.5]){
      // Two fins splay from the pier, a third returns along its side.
      const foot=e===d?base:eave-.1;
      for(const [o,k] of [[.38,.3],[-.1,.06]])fin(q,s*(gap+o),s*(gap+o+k),foot,e,under);
    }
    // The arch. Nine short pieces of a flat curve.
    const n=compact?6:10,span=gap-.35;
    for(const e of [d,rear+1.5]){
      const foot=e===d?base:eave-.1,top=under(e);
      const y=u=>foot+(top-foot-.34)*(.42+.58*Math.sqrt(Math.max(0,1-(u/span)**2)));
      for(const o of [-.11,.11])for(let i=0;i<n;i++){
        const a=span*(2*i/n-1),b=span*(2*(i+1)/n-1);
        face(q.P(a,y(a),e+o),q.P(b,y(b),e+o),q.P(b,under(e+o),e+o),q.P(a,under(e+o),e+o),q.look(0,0,o),white);
        if(o>0)face(q.P(a,y(a),e-.11),q.P(b,y(b),e-.11),q.P(b,y(b),e+.11),q.P(a,y(a),e+.11),[0,-1,0],shade);
      }
      for(const s of [-1,1])q.box(s*(gap-.19),foot-.02,e,.34,under(e-.11)-foot,.22);
    }
  }
  function fin(q,a,b,foot,e,under){
    const t=.1,D=.3,K=.62;
    const p=(top,s,d)=>q.P((top?b:a)+s*t,top?under(e+d*K)+.02:foot-.02,e+d*(top?K:D));
    for(const s of [-1,1]){
      face(p(0,s,-1),p(0,s,1),p(1,s,1),p(1,s,-1),q.look(s,0,0),white);
      face(p(0,-1,s),p(0,1,s),p(1,1,s),p(1,-1,s),q.look(0,0,s),white);
    }
  }
  frame(N,false);frame(S,true);frame(E,false);
  // Behind the bow the same roof rises from the gallery line.
  const bowRoof=side(court.west-.4,sides.z,Math.PI/2);
  raised(bowRoof,0,eave+.1);

  // ---- main roofs. Thin slabs that lift a little towards the yard.
  const inset=.9,rise=.3;
  const n0=court.north+inset,s0=court.south-inset,e0=court.east-inset;
  const top=(x,z,y)=>[x,H(y),z];
  function sheet(q,ys,look){
    face(...q.map(([x,z],i)=>top(x,z,ys[i]+.2)),flat,roof);
    face(...q.map(([x,z],i)=>top(x,z,ys[i])),[0,-1,0],white,'plain',ys.map(y=>y>eave-.1?.93:.74));
    if(look)face(top(...q[0],ys[0]-.03),top(...q[3],ys[3]-.03),top(...q[3],ys[3]+.22),top(...q[0],ys[0]+.22),look,white);
  }
  const lo=eave-rise,hi=eave;
  // [edge points from left to right] with the open slot behind each frame.
  const nw=arcX(n0,-inset),sw=arcX(s0,-inset);
  const slot=1.9,deepest=1.35;
  function strip(x0,x1,X0,X1,z,Z,cx,look){
    // x0..x1 along the eave, X0..X1 along the wall.
    const a=cx-slot,b=cx+slot,mid=Z+(z>Z?deepest:-deepest),k=(z-mid)/(z-Z),my=hi-rise*k;
    sheet([[x0,z],[X0,Z],[a,Z],[a,z]],[hi,lo,lo,hi],look);
    sheet([[b,z],[b,Z],[X1,Z],[x1,z]],[hi,lo,lo,hi],look);
    sheet([[a,mid],[a,Z],[b,Z],[b,mid]],[my,lo,lo,my],look);
  }
  strip(nw,e0,hall.west,hall.east,n0,hall.north,sides.x,[0,0,1]);
  strip(sw,e0,hall.west,hall.east,s0,hall.south,sides.sx,[0,0,-1]);
  {
    const a=sides.z-slot,b=sides.z+slot,mid=hall.east-deepest,k=(mid-e0)/(hall.east-e0),my=hi-rise*k,W0=[-1,0,0];
    sheet([[e0,n0],[hall.east,hall.north],[hall.east,a],[e0,a]],[hi,lo,lo,hi],W0);
    sheet([[e0,b],[hall.east,b],[hall.east,hall.south],[e0,s0]],[hi,lo,lo,hi],W0);
    sheet([[mid,a],[hall.east,a],[hall.east,b],[mid,b]],[my,lo,lo,my],W0);
  }
  const cuts=compact?10:16,from=along2(n0),to=along2(s0);
  function along2(z){let a=-reach-1,b=reach+1;for(let i=0;i<40;i++){const m=(a+b)/2;if(at(m,-inset)[1]<z)a=m;else b=m}return a}
  for(let i=0;i<cuts;i++){
    const t=from+(to-from)*i/cuts,T=from+(to-from)*(i+1)/cuts,p=at(t,-inset),q=at(T,-inset);
    const w=k=>hall.north+(hall.south-hall.north)*k/cuts;
    sheet([p,[hall.west,w(i)],[hall.west,w(i+1)],q],[hi,lo,lo,hi],[1,0,0]);
  }

  // ---- the bow
  const P=(s,y,d)=>{const [x,z]=at(s,d);return [x,H(y),z]};
  const norm=(s,k)=>{const [x,z]=at(s,0),[X,Z]=at(s,k);return [X-x,0,Z-z]};
  // A curved wall between two edges given as functions of s.
  function ribbon(a,b,d,t,lowEdge,highEdge,out,inn,n,cap=true){
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;
      const l=lowEdge(s),L=lowEdge(S),h=highEdge(s),G=highEdge(S);
      face(P(s,l,d),P(S,L,d),P(S,G,d),P(s,h,d),norm((s+S)/2,-1),out);
      face(P(s,l,d+t),P(S,L,d+t),P(S,G,d+t),P(s,h,d+t),norm((s+S)/2,1),inn);
      face(P(s,h,d),P(S,G,d),P(S,G,d+t),P(s,h,d+t),flat,white);
      face(P(s,l,d),P(S,L,d),P(S,L,d+t),P(s,l,d+t),[0,-1,0],shade);
    }
    if(cap)for(const [s,k] of [[a,-1],[b,1]]){
      const p=at(s,0),q=at(s+k*Math.sign(b-a),0);
      face(P(s,lowEdge(s),d),P(s,lowEdge(s),d+t),P(s,highEdge(s),d+t),P(s,highEdge(s),d),[q[0]-p[0],0,q[1]-p[1]],out);
    }
  }
  const k=h=>()=>h;
  // Beam over the arcade and the band behind the stairs.
  ribbon(-reach,reach,.08,.34,k(7.75),k(eave-.12),white,shade,compact?8:14,false);
  ribbon(-end,end,stair.inner+.12,.14,k(f-.42),k(f),white,white,compact?6:12);
  ribbon(-end,end,stair.inner+.12,.14,k(f),k(f+band),teal,white,compact?6:12);
  for(const s of [-1,1]){
    ribbon(s*end,s*reach,stair.outer-.08,.14,k(f-.3),k(f+band),teal,white,1,false);
  }
  tube(-end,end,()=>f+band+.18,stair.inner+.19,.026,compact?6:12);
  function tube(a,b,y,d,r,n){
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;
      for(const [o,e,O,E,lk] of [[-r,-r,-r,r,-1],[r,-r,r,r,1]])
        face(P(s,y(s)+e,d+o),P(S,y(S)+e,d+o),P(S,y(S)+E,d+O),P(s,y(s)+E,d+O),norm((s+S)/2,lk),white,'metal');
      face(P(s,y(s)+r,d-r),P(S,y(S)+r,d-r),P(S,y(S)+r,d+r),P(s,y(s)+r,d+r),flat,white,'metal');
      face(P(s,y(s)-r,d-r),P(S,y(S)-r,d-r),P(S,y(S)-r,d+r),P(s,y(s)-r,d+r),[0,-1,0],white,'metal');
      const [x,h,z]=P((s+S)/2,0,d),m=y((s+S)/2);
      W.box('metal',x,H(m-.17),z,.03,.16,.03,white,-(s+S)/2/R);
    }
  }
  // Wide square piers with a fin under the eave, ending in a short foot.
  for(const s of piers){
    const yaw=-s/R,cc=Math.cos(yaw),ss=Math.sin(yaw);
    // Local frame: a along the arc, o out towards the yard.
    const [x,z]=at(s,0),L=(a,y,o)=>[x+o*cc+a*ss,H(y),z-o*ss+a*cc],V=(a,y,o)=>[o*cc+a*ss,y,-o*ss+a*cc];
    const block=(a,y,o,w,h,b,col=white)=>W.box('plain',...L(a,y,o),b,h,w,col,yaw);
    block(0,-.1,-.1,.78,eave+.06,.86);
    block(0,-.05,-.1,.81,.15,.89,'#aaa498');
    W.solid(...at(s,.1),.86,.78,yaw);
    const t=.15,o0=.32,yb=5.55,yt=eave-.02;
    for(const e of [-1,1])
      face(L(e*t,yb,o0),L(e*t,yb,o0+.16),L(e*t,yt,o0+.82),L(e*t,yt,o0),V(e,0,0),white);
    face(L(-t,yb,o0+.16),L(t,yb,o0+.16),L(t,yt,o0+.82),L(-t,yt,o0+.82),V(0,0,1),white);
    // The L-shaped foot turns to one side of the fin.
    block(.06,yb-.2,o0+.15,.44,.2,.34);
    block(.22,yb,o0+.13,.12,.34,.26);
  }

  // ---- the stair
  const tread='#d8cdb9',riser='#c5b9a4';
  for(let i=0;i<4;i++){
    const d=stair.mouth+.33*i,y=.15*(i+1),w=stair.width-.02;
    const n=2;
    for(let j=0;j<n;j++){
      const a=w*(2*j/n-1),b=w*(2*(j+1)/n-1),D=i===3?stair.inner+.02:d+.36;
      face(P(a,y,d),P(b,y,d),P(b,y,D),P(a,y,D),flat,tread);
      face(P(a,y-.15,d),P(b,y-.15,d),P(b,y,d),P(a,y,d),norm(0,-1),riser);
      face(P(a,y-.022,d-.004),P(b,y-.022,d-.004),P(b,y,d-.004),P(a,y,d-.004),norm(0,-1),'#9c917f');
    }
    for(const s of [-1,1])face(P(s*w,0,d),P(s*w,0,stair.outer+.1),P(s*w,y,stair.outer+.1),P(s*w,y,d),[0,0,s],riser);
  }
  const [r0,r1,r2,r3]=stair.run,count=12;
  const low=s=>Math.max(-.02,flight(s)-.42),high=s=>flight(s)+.98;
  for(const e of [-1,1]){
    for(const [a,b] of [[r0,r1],[r2,r3]])for(let i=0;i<count;i++){
      const s=a+(b-a)*i/count,S=a+(b-a)*(i+1)/count,y0=flight(a)+(flight(b)-flight(a))*i/count,y1=flight(a)+(flight(b)-flight(a))*(i+1)/count;
      const A=e*s,B=e*(S+.02);
      face(P(A,y1,.7),P(B,y1,.7),P(B,y1,stair.inner),P(A,y1,stair.inner),flat,tread);
      face(P(A,y0-.01,.7),P(A,y0-.01,stair.inner),P(A,y1,stair.inner),P(A,y1,.7),[0,0,-e],riser);
      if(!compact)face(P(A-e*.003,y1-.022,.7),P(A-e*.003,y1-.022,stair.inner),P(A-e*.003,y1,stair.inner),P(A-e*.003,y1,.7),[0,0,-e],'#9c917f');
    }
    face(P(e*r1,flight(r1),.7),P(e*r2,flight(r1),.7),P(e*r2,flight(r1),stair.inner),P(e*r1,flight(r1),stair.inner),flat,tread);
    // Soffits, then the two balustrades. Teal faces the yard.
    for(const [a,b] of [[r0+1.1,r1],[r1,r2],[r2,r3]])
      face(P(e*a,low(a),.66),P(e*b,low(b),.66),P(e*b,low(b),stair.inner),P(e*a,low(a),stair.inner),[0,-1,0],white,'plain',[.6,.7,.7,.6]);
    for(const [d,out] of [[stair.outer-.08,teal],[stair.inner-.02,white]])
      for(const [a,b,n] of [[r0,r1,3],[r1,r2,1],[r2,r3,3]])
        ribbon(e*a,e*b,d,.14,s=>low(s),s=>high(s),out,white,n,a===r0||b===r3);
    // White tube on the wall side, and the handrail beside the wide steps.
    tube(e*(r0+.1),e*(r1-.1),s=>flight(s)+1.12,stair.inner+.05,.022,3);
    tube(e*(r2+.1),e*(r3-.1),s=>flight(s)+1.12,stair.inner+.05,.022,3);
    const pole=(d,y,h)=>{const [x,z]=at(e*(r0+.06),d);W.box('metal',x,H(y),z,.05,h,.05,white)};
    pole(stair.mouth-.05,-.02,.95);pole(-.42,.4,.95);
    const a=P(e*(r0+.06),.93,stair.mouth-.05),b=P(e*(r0+.06),1.55,stair.outer-.05);
    for(const [o,lk] of [[-.025,-1],[.025,1]])face([a[0],a[1]-.025,a[2]+o],[b[0],b[1]-.025,b[2]+o],[b[0],b[1]+.025,b[2]+o],[a[0],a[1]+.025,a[2]+o],[0,0,lk],white,'metal');
    face([a[0],a[1]+.025,a[2]-.025],[b[0],b[1]+.025,b[2]-.025],[b[0],b[1]+.025,b[2]+.025],[a[0],a[1]+.025,a[2]+.025],flat,white,'metal');
    // Keep the walker out from under the low half of each flight.
    for(const d of [stair.outer,stair.inner])for(let i=0;i<2;i++){
      const s=e*(r0+(5.3-r0)*(i+.5)/2);
      W.solid(...at(s,d),.14,(5.3-r0)/2+.02,-s/R);
    }
    W.solid(...at(e*5.3,(stair.outer+stair.inner)/2),stair.inner-stair.outer,.1,-e*5.3/R);
    W.solid(...at(e*(r0+.06),-.3),1.6,.1,0);
  }
  // White wall closing the back of the first landing.
  ribbon(-r0,r0,stair.inner-.02,.14,k(0),k(stair.landing+.98),white,white,2,false);
  W.solid(...at(0,stair.inner+.05),.14,2*r0,0);

  // ---- floor of the galleries, level with the court
  const mat=W.mats?.dormFlags?'dormFlags':'plain',paving=lin('#c9c4b9');
  const floor=(x,z,X,Z,a=1,b=1)=>{
    const q=[[x,z],[x,Z],[X,Z],[X,z]];
    W.buf(mat,x,z).quad(...q.map(([x,z])=>[x,Y,z]),flat,q.map(([x,z])=>[x/3.84,z/3.84]),paving,undefined,
      a===b?[a,a,a,a]:Array.isArray(a)?a:[a,b,b,a]);
  };
  floor(hall.west,hall.north,hall.east,court.north,.58,.86);
  floor(hall.west,court.south,hall.east,hall.south,.86,.58);
  floor(court.east,court.north,hall.east,court.south,[.86,.86,.58,.58]);
  floor(hall.west,court.north,court.west,court.south,[.58,.58,.8,.8]);
  return {N,S,E,W:Wt,face,wd,sd};
}
