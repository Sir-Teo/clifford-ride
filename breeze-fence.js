// Photo 1. Face east from the roadside. Local +u is south, with the
// gold bird curling back on the left. Both sides share the same profile.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const gold='#ffcd57',ink='#2e2c32',stone='#d1b49f',cream='#eee9dd';
export function breezePanel({buf,lin},{a,at,floor,block,solid},w){
  const y=floor(0,0),half=w/2,mid=1.295;
  const point=(u,v,z)=>at(-u,z,y+mid+v);
  const [x,,z]=point(0,0,0),metal=buf('metal',x,z),dark=lin(ink),bright=lin(gold);
  // The shared metal finish draws both sides. A second reversed strip
  // at the same depth would double the triangles on every grille.
  const normal=[-Math.sin(a),0,-Math.cos(a)];
  function line(u,v,U,V){
    const h=.0135/Math.hypot(U-u,V-v),l=h*(V-v),k=h*(u-U);
    metal.quad(point(u+l,v+k,0),point(U+l,V+k,0),point(U-l,V-k,0),point(u-l,v-k,0),normal,uv,dark);
  }
  for(const h of [-.91,.91])block(0,0,y+mid+h,w,.044,.064,ink);
  for(const side of [-1,1]){
    const e=side*(half-.574);
    for(let i=0;i<4;i++)line(e+side*i*.191,-.91,e+side*i*.191,.91);
    for(const h of [-.71,-.53,.53,.71])line(e,h,e+side*.191,h);
    for(let i=1;i<=4;i++){
      const m=Math.abs(e)-.27*i;
      line(e,side*(.91-.27*i),side*m,.91*side);
      line(e,-side*(.91-.27*i),side*m,-.91*side);
    }
    // On the wider bays the diagonal reaches the top/bottom rail
    // before it reaches the side lattice.
    const reach=Math.min(.91,Math.abs(e)-.626);
    for(const h of [-1,1]){
      line(.626*side,0,side*(.626+reach),h*reach);
      line(0,.626*h,side*.284,.91*h);
      // Photo 1 has four pointed corners with no notch at the gold tips.
      const rim=.024*Math.SQRT2,outer=.626+rim,inner=.626-rim;
      metal.quad(point(side*outer,0,-.03),point(0,h*outer,-.03),
        point(0,h*inner,-.03),point(side*inner,0,-.03),normal,uv,bright);
    }
  }
  // The lower lobe sweeps from the left beak to the lower-right edge.
  const bird=[[-.626,0],[-.51,-.007],[-.39,-.056],[-.255,-.177],[-.17,-.367],
    [-.103,-.425],[.015,-.464],[.146,-.48]];
  const wing=[[-.29,-.125],[-.271,-.026],[-.22,.008],[-.168,-.013],[-.062,-.123],
    [.017,-.159],[.101,-.143],[.181,-.018],[.25,.036],[.351,.079],[.495,.118]];
  const petals=[[-.383,-.066],[-.399,.074],[-.38,.184],[-.283,.164],[-.153,.064],
    [-.092,.222],[-.008,.306],[.07,.21],[.117,.063],[.231,.16],[.363,.201],[.399,.102]];
  // Share the mitre at each bend. The gaps were most visible at the
  // three petal tips against a bright sky or the walls across the walk.
  for(const path of [bird,wing,petals]){
    let last;
    for(const [i,[u,v]] of path.entries()){
      const direction=([x,y],[X,Y])=>Math.atan2(Y-y,X-x);
      const a=i?direction(path[i-1],path[i]):direction(path[0],path[1]);
      const b=i+1<path.length?direction(path[i],path[i+1]):a;
      const r=.0205/Math.cos((b-a)/2),l=r*Math.sin((a+b)/2),k=-r*Math.cos((a+b)/2);
      const edge=[point(u+l,v+k,-.035),point(u-l,v-k,-.035)];
      if(last)metal.quad(last[0],edge[0],edge[1],last[1],normal,uv,bright);
      last=edge;
    }
  }
  solid(0,0,w,.132);
}

export function breezePier({buf,lin},{at,floor,block,solid}){
  const y=floor(0,0);
  block(0,0,y-.31,.63,2.657,.63,stone,'plain');
  for(const h of [.029,1.84,2.29])block(0,0,y+h,.706,.061,.706,cream,'plain');
  const [x,,z]=at(0,0,y),mat=buf('plain',x,z);
  for(const s of [-1,1])for(const t of [-1,1]){
    const point=(r,h)=>at(r*s,r*t,y+h),other=(r,h)=>at(r*t,-r*s,y+h);
    const n=other(.318,2.35),m=point(.318,2.35);
    const dx=(n[0]+m[0]-2*x)*1.135,dz=(n[2]+m[2]-2*z)*1.135;
    // Three fine stone joints and the dark reveal beneath the white collar.
    // Only the vertical faces of those inset lines can be seen.
    for(const h of [.498,.943,1.39,1.82]){
      const top=h===1.82?1.84:h+.009;
      mat.quad(point(.318,h),other(.318,h),other(.318,top),point(.318,top),
        [dx/.722,0,dz/.722],uv,lin(h===1.82?'#866f61':'#ad9284'));
    }
    mat.quad(m,n,other(.514,2.557),point(.514,2.557),[dx,-.69,dz],uv,lin(cream));
  }
  block(0,0,y+2.55,1.04,.035,1.04,cream,'plain');
  solid(0,0,.73,.73);
}

// From the pavement inwards, Photo 1 shows a light rolled edge, a
// blue-green shoulder and the taller clipped hedge below the ironwork.
// The vertex colour modulates the dark leaves of the shared hedge map.
const lime=[1.99,1.68,1.07],sage=[1.32,.91,1.98],green=[1.28,1.23,1.49];
const profile=[[-1.44,-.28],[-1.413,.081],[-1.344,.17],[-1.241,.234],[-1.093,.256],
  [-.997,.245],[-.871,.392],[-.761,.483],[-.582,.535],[-.46,.688],
  [-.344,.763],[.346,.779],[.486,.72],[.521,-.31]];
export function breezeHedge({buf},{at,floor,a},n,w){
  const [x,,z]=at(0,0,0),mesh=buf('hedge',x,z),s=Math.sin(a),c=Math.cos(a);
  // The pale border rolls down into the darker bed beside each path.
  const section=u=>profile.map(([t,h])=>{
    const turn=u===0||u===n*w?Math.max(0,-t-.56):0;
    const b=t+.44*turn;
    return at(u,b,floor(u,b)+h-.198*turn);
  });
  let A=section(0);
  for(let i=0;i<n;i++){
    const B=section((i+1)*w);
    let v=0;
    for(let j=1;j<A.length;j++){
      const [t,h]=profile[j-1],[T,H]=profile[j],dt=T-t,dh=H-h,l=Math.hypot(dt,dh);
      const tone=j<=5?lime:j<=8?sage:green;
      const normal=[-s*dh/l,dt/l,-c*dh/l];
      const u=i*w*1.48,U=(i+1)*w*1.48,V=v+l*1.48;
      mesh.quad(A[j-1],A[j],B[j],B[j-1],normal,[[u,v],[u,V],[U,V],[U,v]],tone);
      v=V;
      // Close only the exposed ends. The joints between bays share a ring.
      for(const side of [-1,1]){
        if(side<0?i!==0:i!==n-1)continue;
        const row=side<0?A:B;
        const low=p=>[p[0],p[1]-1.18,p[2]];
        const q=[row[j-1],row[j],low(row[j]),low(row[j-1])];
        if(side<0)q.reverse();
        mesh.quad(...q,[side*c,0,-side*s],q.map(([x,y,z])=>[1.48*(s*x+c*z),1.48*y]),tone);
      }
    }
    A=B;
  }
}
