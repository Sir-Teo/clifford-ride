// Photo 1. Face east from the roadside. Local +u is south, with the
// gold bird curling back on the left. Both sides share the same profile.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const gold='#ffcd57',ink='#2e2c32',stone='#d1b49f',cream='#eee9dd';
export function breezePanel({buf,lin},{a,at,floor,block,solid},w){
  const y=floor(0,0),half=w/2,mid=1.295;
  const point=(u,v,z)=>at(-u,z,y+mid+v);
  const [x,,z]=point(0,0,0),metal=buf('metal',x,z),dark=lin(ink),bright=lin(gold);
  const normal=[-Math.sin(a),0,-Math.cos(a)],back=normal.map(v=>-v);
  function line(u,v,U,V,t=.027,c=dark,d=0){
    const h=t*.5/Math.hypot(U-u,V-v),l=h*(V-v),k=h*(u-U);
    const q=[point(u+l,v+k,d),point(U+l,V+k,d),point(U-l,V-k,d),point(u-l,v-k,d)];
    metal.quad(...q,normal,uv,c);
    metal.quad(...q.reverse(),back,uv,c);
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
    // Tie all four tips to the side lattice. Leave the centre open.
    for(const h of [-1,1]){
      line(.626*side,0,e,h*(Math.abs(e)-.626));
      line(0,.626*h,side*.284,.91*h);
      line(.626*side,0,0,.626*h,.048,bright,-.03);
    }
  }
  // The lower lobe sweeps from the left beak to the lower-right edge.
  const bird=[[-.626,0],[-.51,-.007],[-.39,-.056],[-.255,-.177],[-.17,-.367],
    [-.103,-.425],[.015,-.464],[.146,-.48]];
  const wing=[[-.29,-.125],[-.271,-.026],[-.22,.008],[-.168,-.013],[-.062,-.123],
    [.017,-.159],[.101,-.143],[.181,-.018],[.25,.036],[.351,.079],[.495,.118]];
  const petals=[[-.383,-.066],[-.399,.074],[-.38,.184],[-.283,.164],[-.153,.064],
    [-.092,.222],[-.008,.306],[.07,.21],[.117,.063],[.231,.16],[.363,.201],[.399,.102]];
  for(const path of [bird,wing,petals])for(let i=1;i<path.length;i++)
    line(...path[i-1],...path[i],.041,bright,-.035);
  solid(0,0,w,.132);
}

export function breezePier({buf,lin},{at,floor,block,solid}){
  const y=floor(0,0);
  block(0,0,y-.31,.63,2.657,.63,stone,'plain');
  for(const h of [.029,1.84,2.29])block(0,0,y+h,.706,.061,.706,cream,'plain');
  for(const h of [.498,.943,1.39])block(0,0,y+h,.635,.009,.635,'#ad9284','plain');
  const [x,,z]=at(0,0,y),mat=buf('plain',x,z);
  for(const s of [-1,1])for(const t of [-1,1]){
    const point=(r,h)=>at(r*s,r*t,y+h),other=(r,h)=>at(r*t,-r*s,y+h);
    const n=other(.318,2.35),m=point(.318,2.35);
    const dx=(n[0]+m[0]-2*x)*1.135,dz=(n[2]+m[2]-2*z)*1.135;
    mat.quad(m,n,other(.514,2.557),point(.514,2.557),[dx,-.69,dz],uv,lin(cream));
  }
  block(0,0,y+2.55,1.04,.035,1.04,cream,'plain');
  solid(0,0,.73,.73);
}
