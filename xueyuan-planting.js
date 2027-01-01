import {entryPalms} from './academy-entrance-plan.js';
// 学院路. See docs/xueyuan-road.md for the photographs and the limits
// of the planting fit. One atlas for the whole avenue, no moving sprites.
import {FrontSide} from './lib/three.module.min.js';
import {flagBeds,mast} from './academy-forecourt.js';
import {clippedHedge} from './street-hedge.js';

const tau=2*Math.PI,green=[.204,.388,.089],dark=[.123,.236,.069];
const up=[0,1,0];
function atlas(W){
  const {mats,tx,cv,rng}=W;
  if(mats?.vergeSprays)return true;
  if(!mats?.white||!cv||!tx)return false;
  const [c,g]=cv(512,512),r=rng(192056);
  const tone=l=>'rgb('+[l,l,l*.91].map(Math.round).join(',')+')';
  // Two different outlines above, a folded palm frond and an opaque
  // patch of leaves below. Keep the colouring in the vertex stream so
  // the same shoots can grow on lime, burgundy and dark green plants.
  const ellipse=(x,y,a,b,t,l,start=0,end=tau)=>{
    g.beginPath();g.ellipse(x,y,a,b,t,start,end);g.fillStyle=tone(l);g.fill();
  };
  for(let cell=0;cell<2;cell++){
    const u=cell*256+128;
    for(let i=0;i<97;i++){
      const t=i*2.3999,v=Math.sqrt(r()),dx=Math.cos(t)*v*91,dy=90+84*Math.sin(t)*v;
      const x=u+dx,y=22+dy;
      const angle=Math.atan2(y-247,dx);
      ellipse((u+x)*.5,(247+y)*.5,Math.hypot(dx,y-247)*.5,1.25,angle,102);
      for(let j=0;j<13;j++){
        const f=.12+.88*r(),a=angle+(j%2?1:-1)*(.54+.62*r());
        const X=u+dx*f+Math.cos(a)*9,Y=245+(y-245)*f+Math.sin(a)*9;
        const l=119+85*r()+44*f,b=3+r()*3,A=6+r()*7;
        ellipse(X,Y,A,b,a,l*.73);
        ellipse(X,Y,A,b,a,l,0,Math.PI);
        if(j%3===0)ellipse(X,Y,A*.91,.58,a,l+22);
      }
    }
  }
  for(let i=0;i<25;i++){
    const t=i/25;
    for(const s of [-1,1]){
      const x=128+s*2,y=493-212*t+Math.sin(i*3.51+s);
      const span=(48+43*Math.sin(t*3.1))*(1-t**6)*(.86+.21*r()),a=-s*(.17+.88*t);
      ellipse(x+s*span*.5*Math.cos(a),y+s*span*.5*Math.sin(a),span*.53,1.84,a,148+88*r());
    }
  }
  ellipse(128,384,115,2.7,Math.PI/2,167);
  g.fillStyle='#444444';g.fillRect(256,256,256,256);
  for(let i=0;i<2200;i++){
    const x=256+r()*256,y=256+r()*256,a=r()*Math.PI,l=115+107*r(),b=4+5*r();
    if(x<266||y<266)continue;
    ellipse(x,y,b,b*.56,a,l*.73);
    ellipse(x,y,b,b*.56,a,l,0,Math.PI);
  }
  const m=mats.vergeSprays=mats.white.clone();
  m.map=tx(c);m.map.anisotropy=2;
  m.roughness=.79;m.side=FrontSide;m.alphaTest=.36;
  return true;
}

export const leafy=atlas;

const cells=[[.004,.506],[.504,.506],[.004,.004],[.529,.03]].map(([u,v],i)=>{
  const j=i===3?.462:.49;
  return [[u,v],[u+j,v],[u+j,v+j],[u,v+j]];
});

// Folded sprays follow the sloping shoulders of the beds. The basal
// leaves are tucked under the crown so they shade the stems below.
export function vergeSprays(W,x,a,b,width,h,side,colour=green){
  if(b-a<.38||!atlas(W))return;
  const B=W.buf('vergeSprays',x,(a+b)/2),r=W.rng(Math.round(x*10-a*31));
  const n=Math.ceil((b-a)/.58),step=(b-a)/n,reach=Math.min(.52,width*.75);
  for(let i=0;i<n;i++){
    const z=a+step*(i+.5),half=Math.min(.454+.116*r(),z-a,b-z);
    const band=x+side*width*.5;
    const H=h+.096+.034*Math.cos(z*3.5)+.11*r(),k=.87+.26*r();
    const point=(u,y,v)=>[band+side*u,W.ground(band+side*u,z+v)+y,z+v];
    const c=colour.map(l=>l*k),s=r()>.5?1:-1;
    // The shoulder facing the footway, then a second layer that folds
    // over the top in alternating directions.
    B.quad(point(.022,h-.372,-half),point(.038,h-.38,half),
      point(.066,H-.085,half),point(.091,H-.09,-half),
      [side*.804,.59,0],cells[i%2],c,undefined,[.27,.23,.93,.75]);
    B.quad(point(.068,h-.051,-s*half),point(.092,h-.089,s*half),
      point(-reach,H,s*half),point(-reach*.832,H-.044,-s*half),
      [side*.402,.915,0],cells[1-i%2],c,undefined,[.48,.54,1,1]);
    const m=-reach*(.54+.31*r());
    B.quad(point(m,h-.06,-s*half),point(.064,h-.15,-s*half),
      point(.118,H-.033,s*half),point(m-.052,H+.048,s*half),
      [side*.27,.959,-s*.087],cells[i%2],c,undefined,[.56,.49,.88,.94]);
  }
}

// Low, mineral edging sits at the outside of the footway. Recessed
// risers darken towards the soil. No change to the walking surface.
function edging(W,x,a,b,side,h){
  const B=W.buf('pave',x,(a+b)/2),n=Math.ceil((b-a)/1.03);
  for(let j=0;j<n;j++){
    const z=a+(b-a)*j/n,Z=a+(b-a)*(j+1)/n-.009;
    const p=(v,d,t)=>[x-side*d,W.ground(x-side*d,v)+t,v];
    const c=[.52,.56,.543].map(v=>v*(.88+.074*Math.sin(j*23.7)));
    const uv=[[0,z],[0,Z],[.12,Z],[.12,z]];
    B.quad(p(z,0,.006),p(Z,0,.006),p(Z,0,h),p(z,0,h),
      [side,0,0],uv,c,undefined,[.32,.32,.83,.83]);
    B.quad(p(z,0,h),p(Z,0,h),p(Z,.109,h),p(z,.109,h),up,uv,c);
    for(const v of j===0?[z]:j===n-1?[Z]:[]){
      B.quad(p(v,0,0),p(v,.109,0),p(v,.109,h),p(v,0,h),[0,0,v===z?-1:1],uv,c);
    }
  }
}

export function gardenBorder(W,x,a,b){
  if(atlas(W))crown(W,x+.415,a,b,.553,.728,[.133,.281,.065]);
  else clippedHedge(W,()=>x+.415,a,b,.735,.557,[.46,.76,.58]);
  edging(W,x+.94,a,b,1,.328);
  vergeSprays(W,x+.415,a+.21,b-.21,.735,.557,1);
}

export function parkingBorder(W,x,a,b){
  clippedHedge(W,()=>x,a,b,4.76,.535,[.516,.786,.473]);
  edging(W,x-2.458,a,b,-1,.201);
  vergeSprays(W,x,a,b,4.76,.54,-1);
  vergeSprays(W,x,a,b,4.76,.54,1,dark);
}

// The gateway has a low yellow-green course with a taller red band
// behind. Divide the tops into short courses to follow changing grade.
export function crown(W,x,a,b,h,w,c){
  const n=Math.ceil((b-a)/.53),B=W.buf('vergeSprays',x,(a+b)/2);
  const profile=z=>{
    const f=Math.min(1,(z-a)/.39,(b-z)/.39);
    const r=(w*.5+.022*Math.sin(z*4.87))*(.75+.25*f);
    const H=h+.035*Math.sin(6.93*z)+.024*Math.sin(18*z)-.106*(1-f);
    const p=(v,y)=>[x+v*r,W.ground(x+v*r,z)+y,z];
    return [p(-.77,-.084),p(-1,H-.25),p(-.81,H-.092),p(-.28,H),
      p(.29,H+.012),p(.86,H-.09),p(1,H-.251),p(.81,-.08)];
  };
  const shade=[.26,.73,.84,.98,.96,.82,.71,.26];
  const normals=[[-1,0,0],[-.864,.503,0],[-.504,.864,0],up,[.504,.864,0],[.864,.503,0],[1,0,0]];
  let left=profile(a);
  for(let i=0;i<=n;i++){
    if(i===0||i===n){
      const normal=[0,0,i?1:-1];
      for(let p=0;p<3;p++){
        const q=7-p;
        B.quad(left[p],left[q],left[q-1],left[p+1],normal,
          cells[3],c,undefined,[shade[p],shade[q],shade[q-1],shade[p+1]]);
      }
    }
    if(i===n)break;
    const right=profile(a+(i+1)*(b-a)/n);
    for(let j=0;j<7;j++){
      const v=.034+.128*(j%3),V=v+(j===0||j===6?.312:.114);
      const u=i%2?.549:.816,U=i%2?.816:.549;
      B.quad(left[j],right[j],right[j+1],left[j+1],normals[j],
        [[u,v],[U,v],[U,V],[u,V]],c,undefined,[shade[j],shade[j],shade[j+1],shade[j+1]]);
    }
    left=right;
  }
}

export function vergeFan(W,x,z,bank=false){
  if(!atlas(W))return;
  const y=W.ground(x,z),B=W.buf('vergeSprays',x,z);
  const stem=bank?1.5+.19*Math.cos(z*2.536):1.21;
  W.cyl('plain',x,y-.059,z,.097,stem+.159,bank?'#494133':'#726144',bank?6:8,.079);
  // Three curved sections per frond across a low skirt and a taller fan.
  // Show both sides when seen from the side of the gateway.
  for(let i=0;i<14;i++){
    const t=i*2.4+(bank?z:0),c=Math.cos(t),s=Math.sin(t);
    const r=(bank?1.28:.92)+.14*Math.cos(11*t);
    const rise=bank?.69+.63*Math.sin(i*.39):.54+.41*Math.sin(i*.39);
    const p=(d,u,v)=>[x+c*d-s*u,y+stem+v,z+s*d+c*u];
    const A=bank?[.072+.037*rise,.179+.107*c*c,.052]:[.092+.058*Math.abs(s),.247+.095*c*c,.049];
    const path=[[0,.058,0,.006],[.371*r,bank?.28:.192,rise*.87,.186],
      [.676*r,bank?.33:.206,rise,.324],[r,.107,rise-(bank?.71:.34),.489]];
    for(let j=0;j<3;j++){
      const [a,w,h,v]=path[j],[b,W,H,V]=path[j+1];
      const k=1/Math.hypot(a-b,h-H),q=(h-H)*k,u=(b-a)*k;
      for(const side of [-1,1]){
        B.quad(p(a,-w,h),p(a,w,h),p(b,W,H),p(b,-W,H),
          [q*c*side,u*side,q*s*side],[[.005,v],[.495,v],[.495,V],[.005,V]],A,
          undefined,j===0?[.34,.39,.84,.86]:j===1?[.84,.86,1,1]:undefined);
      }
    }
  }
}

export function schoolBorder(W,z,dir){
  if(!atlas(W))return false;
  const a=z+dir*2.36,b=z+dir*19.46;
  const lo=Math.min(a,b),hi=Math.max(a,b);
  for(const [x,h,w,c] of [[247.89,.733,.819,[.389,.543,.076]],[248.739,.996,.899,[.206,.046,.053]]]){
    // The yellow-green front runs across the whole bed. Behind it
    // separate red cushions leave a gap around each palm stem.
    const ends=[2.36,8.43,12.46,17.89,19.46].map(v=>z+dir*v).sort((a,b)=>a-b);
    const rows=x<248?[[lo,hi]]:ends.slice(1).map((v,i)=>
      [ends[i]+(i===0?0:.23),v-(v===hi?0:.23)]);
    for(const [a,b] of rows){
      crown(W,x,a,b,h,w,c);
      for(const side of [-1,1])vergeSprays(W,x,a+.32,b-.32,w,h,side,c);
    }
    for(const side of [-1,1]){
      const end=side<0?lo:hi;
      const at=(u,d,h)=>[x+u*w,W.ground(x+u*w,end-side*d)+h,end-side*d];
      const B=W.buf('vergeSprays',x,end);
      B.quad(at(-.51,.08,.17),at(.51,.08,.17),at(.48,-.07,h-.05),at(-.5,-.07,h-.05),
        [0,.4,side*.916],cells[0],c,undefined,[.32,.37,.85,.95]);
      B.quad(at(-.49,-.057,h-.21),at(.49,-.057,h-.21),at(.49,.65,h+.14),at(-.49,.65,h+.16),
        [0,.873,side*.488],cells[1],c);
    }
  }
  edging(W,247.399,lo,hi,-1,.31);
  // The generic pavement stops a little short of the planting on this
  // section. Set the gravel strip just below its 26 cm outer shoulder.
  const edge=W.buf('lane',247,lo);
  for(let a=lo;a<hi;a+=.91){
    const b=Math.min(hi,a+.91);
    const p=(x,v)=>[x,W.ground(x,v)+.235,v];
    edge.quad(p(246.91,a),p(246.91,b),p(247.47,b),p(247.47,a),
      up,[[0,a],[0,b],[.56,b],[.56,a]],[.67,.68,.606],undefined,[1,1,.51,.51]);
  }
  for(const v of [lo,hi]){
    const p=(x,y)=>[x,W.ground(x,v)+y,v];
    edge.quad(p(246.91,-.01),p(247.47,-.01),p(247.47,.235),p(246.91,.235),
      [0,0,v===lo?-1:1],[[0,0],[.56,0],[.56,.235],[0,.235]],[.36,.369,.346]);
  }
  for(const d of [8.43,12.46,17.89])vergeFan(W,249.012,z+dir*d);
  return true;
}

// In the school's film the inner grass island has two sets of tall
// palms, framing the footpath. Use the same frond artwork as the small
// palms outside. Vary the rise, reach and droop of the different tiers.
export function schoolPalms(W){
  const leafy=atlas(W);
  for(const [x,z,h] of entryPalms){
    const y=W.ground(x,z)+.083;
    W.solid(x,z,.54,.54);
    W.cyl('plain',x,y,z,.297,.62,'#655641',10,.219);
    W.cyl('plain',x,y+.61,z,.217,h-.96,'#716256',10,.158);
    W.cyl('plain',x,y+h-.365,z,.171,.43,'#74694b',10,.288);
    if(!leafy){
      W.ball('hedge',x,y+h,z,1.44,[.34,.69,.29]);
      continue;
    }
    const B=W.buf('vergeSprays',x,z),stem=W.buf('plain',x,z),r=W.rng(Math.round(-z*135));
    // The retained leaf bases form short diagonal courses around the trunks.
    const n=W.compact?8:13;
    for(let j=0;j<n;j++){
      const u=(j+.5)/n,H=.61+u*(h-.96),R=.227-.059*u;
      const p=(i,v)=>{
        const a=(i+.5*(j%2))*tau/10;
        return [x+(R+v*.16)*Math.cos(a),y+H+v+(i%2?.067:-.021),z+(R+v*.16)*Math.sin(a)];
      };
      for(let i=0;i<10;i++){
        const a=(i+.5+.5*(j%2))*tau/10;
        stem.quad(p(i,-.066),p(i+1,-.066),p(i+1,.055),p(i,.055),[Math.cos(a),0,Math.sin(a)],
          [[0,0],[1,0],[1,1],[0,1]],[.172,.127,.096],undefined,[.41,.46,1,1]);
      }
    }
    // The taller pair retain long brown fronds below their crowns.
    const count=W.compact?25:30,skirt=h>4.3?5:3;
    for(let i=-skirt;i<count;i++){
      const a=i*2.4+z,c=Math.cos(a),s=Math.sin(a),f=Math.max(0,i/count);
      const L=i<0?.49+.38*r():(2.35+.69*r())*(.52+.48*Math.sin(3.1*f));
      const rise=i<0?-(.53+r())*(h>4.3?.72:.53):-1.34+f*2.81+.216*r();
      const bend=i<0?.17:.45+.39*r();
      const p=(t,d)=>{
        const w=d*(.116+.312*Math.sin(Math.PI*t));
        return [x+c*L*t-s*w,y+h+t*(rise+4*bend*(1-t))+.121*d*Math.sin(a+2*t),z+s*L*t+c*w];
      };
      const colour=i<0?[.249,.158,.071]:[.186+.152*f+.052*r(),.294+.24*f+.1*r(),.084+.075*r()];
      const steps=i<0?1:W.compact?3:4;
      for(let k=0;k<steps;k++){
        const t=k/steps,T=(k+1)/steps,v=.005+t*.484,V=.005+T*.484;
        const slope=(rise+4*bend*(1-t-T))/L,m=1/Math.hypot(1,slope);
        const light=.31+.69*Math.min(1,t*2);
        for(const side of [-1,1])B.quad(p(t,-side),p(t,side),p(T,side),p(T,-side),
          [-slope*c*m*side,m*side,-slope*s*m*side],[[.005,v],[.495,v],[.495,V],[.005,V]],
          colour,undefined,[light,light,Math.min(1,light+.3),Math.min(1,light+.3)]);
      }
    }
  }
  // At 00:03 the four clipped crowns interrupt the straight hedge,
  // one between each pair of palm trunks. Keep the centre walk clear.
  for(const [z,r] of [[-163.76,.649],[-159.54,.611],[-147.78,.635],[-144.86,.604]]){
    topiary(W,266.97,W.ground(266.97,z)+.952,z,r);
  }
  // Short sprays in the pink strip behind the flag, seen edge-on.
  if(leafy)for(const z of flagBeds)
    crown(W,mast.x+1.25,z-.46,z+.46,.465,.585,[.225,.348,.075]);
  // Low, clipped foliage is set inside the painted ellipse on the
  // entrance drive. Leave a clear strip on both sides of the path.
  for(const [a,b] of [[-165.01,-156.38],[-150.46,-144.9]]){
    W.solid(266.93,(a+b)/2,.9,b-a);
    if(leafy){
      crown(W,266.93,a,b,.785,.963,[.113,.262,.056]);
      for(const side of [-1,1])vergeSprays(W,266.93,a+.2,b-.2,.963,.776,side);
    }else W.box('hedge',266.93,W.ground(266.93,(a+b)/2)-.1,(a+b)/2,.963,.885,b-a,'#65823b');
  }
}

function gateCrown(W,x,y,z,r){
  // The two large pots beside the gate have level lower edges and
  // rounded tops in the graduation photograph. Vary the rim slightly.
  const B=W.buf('vergeSprays',x,z),rand=W.rng(Math.round(z*321));
  const n=16,tint=[.143,.247,.052];
  const levels=[[-.386,.16],[-.381,.892],[-.245,.949],[.26,.84],[.52,.69],[.64,.46],[.706,.01]];
  const at=(i,d,v)=>[x+r*d*Math.cos(tau*i/n),y+v*r,z+r*d*Math.sin(tau*i/n)];
  const point=(i,k)=>{
    const [v,d]=levels[k],j=Math.sin((i%n)*23+k*9);
    return at(i,d+.015*j,v+.032*j);
  };
  for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n,c=Math.cos(a),s=Math.sin(a);
    for(let j=0;j<levels.length-1;j++){
      const ny=[-.99,-.4,.21,.47,.81,.98][j],k=Math.sqrt(1-ny*ny);
      const f=.56+j*.079;
      B.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
        [k*c,ny,k*s],cells[3],tint,undefined,[f,f,f+.109,f+.109]);
    }
    const v=-.49+.116*rand();
    for(const [d,h,D,H] of [[.941,v,.923,.135],[.921,-.11,.804,.467],[.772,.395,.404,.758]]){
      const ny=h<0?.33:.77,k=Math.sqrt(1-ny*ny);
      B.quad(at(i-.14,d,h),at(i+1.12,d,h),at(i+1.1,D,H),at(i-.12,D,H),
        [k*c,ny,k*s],cells[i%2],tint,undefined,[.47,.53,.89,.98]);
    }
  }
}

// Trimmed crowns behind the school beds and glimpses through the wire.
// Cluster the shoots round the actual volume so their silhouette changes
// as the walker looks back. Keep the lower portions open around the stems.
export function topiary(W,x,y,z,r,potted=false){
  const tall=r<.7;
  if(tall)W.cyl('plain',x,W.ground(x,z),z,.053,.94,'#625342',6,.039);
  if(!atlas(W)){
    W.ball('hedge',x,y,z,r*.88,[.43,.612,.359]);
    return;
  }
  if(potted)return gateCrown(W,x,y,z,r);
  const B=W.buf('vergeSprays',x,z),n=tall?7:12;
  const rand=W.rng(Math.round(z*313));
  const tint=[.129,.237,.054],H=[-.91,-.43,.19,.71,.891];
  // Four tapered rings keep the near profile without adding a detailed
  // sphere for every shrub on the long villa frontage.
  const ring=(i,j)=>{
    const angle=i*tau/n,d=[.001,.742,.876,.51,.001][j]*r;
    return [x+d*Math.cos(angle),y+r*H[j],z+d*Math.sin(angle)];
  };
  for(let i=0;i<n;i++){
    const a=tau*i/n,s=Math.sin(a),c=Math.cos(a),q=.919+.144*rand();
    const p=(d,v,u)=>[x+r*(d*c+u*s),y+r*v,z+r*(d*s-u*c)];
    for(let j=0;j<4;j++){
      const ny=[-.764,-.21,.575,.934][j],a=tau*(i+.5)/n,k=Math.sqrt(1-ny*ny);
      B.quad(ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),
        [Math.cos(a)*k,ny,Math.sin(a)*k],cells[3],tint,undefined,[.68,.68,.94,.94]);
    }
    const w=3.7/n;
    B.quad(p(.69,-.62,-w),p(.69,-.59,w),p(q,.53,w),p(q,.62,-w),
      [c*.915,.404,s*.915],cells[i%2],tint,undefined,[.37,.47,.94,1]);
    B.quad(p(.97,.18,-w),p(.95,.24,w),p(.053,q,.53*w),p(.042,q,-w*.56),
      [.55*c,.835,.55*s],cells[1-i%2],tint,undefined,[.64,.6,1,1]);
  }
}

// A clipped globe in a pot. The opaque leaf patch covers a slightly uneven
// sphere, shaded towards the rim of the pot. Short shoots stand proud of
// it all round, so the outline breaks up as the walker passes close by.
// `plan` sets the panels, courses, shoots and leaf size: fewer and longer
// shoots make the loose crown of a young tree or a shrub behind a path.
export function clippedGlobe(W,x,y,z,r,sy=.83,plan){
  if(!atlas(W))return W.ball('hedge',x,y,z,r,[.53,.94,.58],sy);
  const B=W.buf('vergeSprays',x,z),rand=W.rng(Math.round(x*71-z*17));
  const n=plan?.panels??(W.compact?11:16),rows=plan?.courses??(W.compact?6:9),tint=plan?.tint??[.225,.49,.1];
  const wob=Array.from({length:n*(rows+1)},()=>.905+.06*rand());
  const vertex=(i,j,u,v)=>{
    const a=tau*i/n,b=Math.PI*(j/rows-.5),k=wob[j*n+i%n]*r,c=Math.cos(b),N=[c*Math.cos(a),Math.sin(b),c*Math.sin(a)];
    const l=(.36+.64*Math.pow(j/rows,.7))*(.93+1.5*(wob[j*n+i%n]-.935));
    return B.v(x+k*N[0],y+sy*k*N[1],z+k*N[2],...N,u,v,...tint.map(t=>t*l));
  };
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    // Sample inside the leaf patch, clear of its dark border.
    const u=.56+.21*rand(),v=.06+.21*rand(),d=.17;
    const k=vertex(i,j,u,v);
    vertex(i+1,j,u+d,v);vertex(i+1,j+1,u+d,v+d);vertex(i,j+1,u,v+d);
    B.tri(k,k+2,k+1);B.tri(k,k+3,k+2);
  }
  const shoots=plan?.shoots??(W.compact?40:96),leaf=plan?.leaf??1;
  for(let i=0;i<shoots;i++){
    // Even spacing over the sphere, leaving out the cap inside the pot.
    const v=-.78+1.74*(i+.5)/shoots,a=i*2.39996+rand()*.5,c=Math.sqrt(1-v*v);
    const N=[c*Math.cos(a),v,c*Math.sin(a)],T=[-Math.sin(a),0,Math.cos(a)];
    const U=[-v*Math.cos(a),c,-v*Math.sin(a)];
    const size=leaf*r*(.15+.08*rand()),turn=(rand()-.5)*1.1,ct=Math.cos(turn),st=Math.sin(turn);
    const at=(p,q,lift)=>N.map((m,k)=>[x,y,z][k]+(k===1?sy:1)*(m*r*(.92+lift)+
      size*((ct*p-st*q)*-T[k]+(st*p+ct*q)*U[k])));
    const k=(.8+.4*rand())*(.62+.42*v),young=rand()>.8?1.25:1;
    B.quad(at(-1,-.8,-.03),at(1,-.8,-.03),at(1,.9,.135),at(-1,.9,.135),N,cells[i%2],
      [tint[0]*k*young*1.1,tint[1]*k*young,tint[2]*k],undefined,[.52,.52,1.16,1.16]);
  }
}

// One clump of a climbing vine. A dark, uneven core of the small leaves,
// pointed shoots lying over it at every angle and a few runners hanging
// past the beam. rnd keeps each caller's own sequence.
export function vineClump(W,x,y,z,rx,h,rz,rnd){
  if(!atlas(W))return false;
  const B=W.buf('vergeSprays',x,z),n=5,turn=rnd()*tau;
  const tone=.8+.34*rnd(),warm=rnd();
  const tint=[(.15+.07*warm)*tone,(.335+.05*warm)*tone,.066*tone];
  const scale=Array.from({length:n},()=>.84+.3*rnd());
  const rings=[[.42,-.07],[.99,.24],[.9,.76],[.24,1]];
  const core=(i,j)=>{
    const a=turn+i*tau/n,r=rings[j][0]*scale[i%n];
    return [x+rx*r*Math.cos(a),y+h*rings[j][1],z+rz*r*Math.sin(a)];
  };
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const a=turn+(i+.5)*tau/n,m=[-.7,.12,.8][j],d=Math.sqrt(1-m*m);
    const u=.56+.15*rnd(),v=.06+.16*rnd(),w=.19;
    B.quad(core(i,j),core(i+1,j),core(i+1,j+1),core(i,j+1),[d*Math.cos(a),m,d*Math.sin(a)],
      [[u,v],[u+w,v],[u+w,v+w],[u,v+w]],tint,undefined,
      [[.3,.3,.52,.52],[.52,.52,.72,.72],[.72,.72,.85,.85]][j]);
  }
  const shoots=W.compact?9:17,r=Math.max(.2,Math.min(.38,(rx+rz)*.33));
  for(let i=0;i<shoots;i++){
    // Spread over the clump from below the beam to its crown.
    const v=-.72+1.66*(i+.5)/shoots,a=turn+i*2.39996+rnd()*.6,c=Math.sqrt(1-v*v);
    const N=[c*Math.cos(a),v,c*Math.sin(a)],side=[-Math.sin(a),0,Math.cos(a)];
    const lift=[-v*Math.cos(a),c,-v*Math.sin(a)];
    // Shoots at the sides droop, those on top lean along the run.
    const spin=(v<.3?Math.PI:0)+(rnd()-.5)*(v<.3?1.3:3.4),p=Math.cos(spin),q=Math.sin(spin);
    const size=r*(.62+.4*rnd()),f=.84+.1*rnd();
    const centre=[x+rx*f*N[0],y+h*(.5+.48*f*N[1]),z+rz*f*N[2]];
    const at=(s,t,out)=>centre.map((m,k)=>m+size*((p*s-q*t)*side[k]+(q*s+p*t)*lift[k])+out*N[k]);
    const k=(.8+.42*rnd())*(.78+.3*v),young=rnd()>.76?1.3:1;
    const col=[tint[0]*k*young*1.12,tint[1]*k*young,tint[2]*k];
    const o=.03+.05*rnd();
    B.quad(at(-.86,-1,-.02),at(.86,-1,-.02),at(.86,1,o+.09),at(-.86,1,o+.09),N,
      cells[i%2],col,undefined,[.5,.54,1.12,1.06]);
    // The atlas is drawn from one side. Show the paler back of the
    // shoots that stand away from the core.
    if(v<-.1)B.quad(at(.86,-1,-.03),at(-.86,-1,-.03),at(-.86,1,o+.08),at(.86,1,o+.08),
      N.map(v=>-v),cells[i%2],col.map(v=>v*.7),undefined,[.4,.44,.9,.86]);
  }
  return true;
}
