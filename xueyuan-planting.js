// 学院路. See docs/xueyuan-road.md for the photographs and the limits
// of the planting fit. One atlas for the whole avenue, no moving sprites.
import {FrontSide} from './lib/three.module.min.js';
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
  for(let i=0;i<21;i++){
    const t=i/21;
    for(const s of [-1,1]){
      const x=128+s*2,y=493-212*t;
      const span=(48+43*Math.sin(t*3.1))*(1-t**6)*(.86+.21*r()),a=-s*(.17+.88*t);
      ellipse(x+s*span*.5*Math.cos(a),y+s*span*.5*Math.sin(a),span*.53,2.22,a,139+70*r());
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
function crown(W,x,a,b,h,w,c){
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

function fan(W,x,z){
  const y=W.ground(x,z),B=W.buf('vergeSprays',x,z);
  W.cyl('plain',x,y-.059,z,.097,1.369,'#726144',8,.079);
  // Three curved sections per frond across a low skirt and a taller fan.
  // Show both sides when seen from the side of the gateway.
  for(let i=0;i<14;i++){
    const t=i*2.4,c=Math.cos(t),s=Math.sin(t),r=.92+.14*Math.cos(11*t);
    const rise=.54+.41*Math.sin(i*.39);
    const p=(d,u,v)=>[x+c*d-s*u,y+1.21+v,z+s*d+c*u];
    const A=[.092+.058*Math.abs(s),.247+.095*c*c,.049];
    const path=[[0,.058,0,.006],[.371*r,.192,rise*.87,.186],
      [.676*r,.206,rise,.324],[r,.107,rise-.34,.489]];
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
    crown(W,x,lo,hi,h,w,c);
    for(const side of [-1,1]){
      vergeSprays(W,x,lo+.32,hi-.32,w,h,side,c);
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
  for(const d of [8.43,12.46,17.89])fan(W,249.012,z+dir*d);
  return true;
}

// Trimmed crowns behind the school beds and glimpses through the wire.
// Cluster the shoots round the actual volume so their silhouette changes
// as the walker looks back. Keep the lower portions open around the stems.
export function topiary(W,x,y,z,r){
  const tall=r<.7;
  if(tall)W.cyl('plain',x,W.ground(x,z),z,.053,.94,'#625342',6,.039);
  if(!atlas(W)){
    W.ball('hedge',x,y,z,r*.88,[.43,.612,.359]);
    return;
  }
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
