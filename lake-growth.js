// Leaves and stone modelled for the lake shore: feather fronds, split and
// heart-shaped leaves, hanging shoots, broken granite and ragged moss.
const tau=Math.PI*2;
export const random=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

// A feather frond leaves its root at `angle`, rises and then droops. Each
// leaflet is one blade, so the outline is open against whatever is behind.
export function frond(mesh,x,y,z,angle,length,{rise=.6,fall=1,width=.2,pairs=9,colour=[.08,.13,.045],droop=.35}={}){
  const C=Math.cos(angle),S=Math.sin(angle);
  const at=t=>[length*t*(1-.12*fall*t),length*(rise*t-fall*t*t*.78)];
  for(let i=0;i<pairs;i++){
    const t=.14+.84*i/(pairs-1),T=Math.min(1,t+.72/pairs),[d,h]=at(t),[D,H]=at(T);
    const w=length*width*Math.sin(Math.PI*(.2+.72*t))*(i%2?1:.88)+.01,f=.62+.5*t;
    for(const e of [-1,1]){
      const k=mesh.nv,N=[-.28*C-.5*S*e,.8,-.28*S+.5*C*e],q=d+w*.62,c=colour.map(v=>v*f*(e>0?1.08:.86));
      mesh.v(x+C*d,y+h,z+S*d,...N,0,0,...c.map(v=>v*.7));
      mesh.v(x+C*D,y+H,z+S*D,...N,1,0,...c);
      mesh.v(x+C*q-S*w*e,y+(h+H)/2-w*droop,z+S*q+C*w*e,...N,.5,1,...c.map(v=>v*1.25));
      mesh.tri(k,k+1,k+2);
    }
  }
}
export function crown(mesh,x,y,z,size,n,options,seed=1){
  const r=random(seed*7919);
  for(let i=0;i<n;i++){
    const inner=i/n;
    frond(mesh,x,y,z,i*2.399+.3*r(),size*(.82+.3*r()),{...options,rise:.35+1.05*inner,fall:1.05-.3*inner,
      colour:options.colour.map(v=>v*(.75+.5*inner))});
  }
}

// Split-leaf philodendron: deep lobes either side of a pale rib.
export function philodendron(mesh,x,y,z,size,n,seed){
  const r=random(seed*6151);
  for(let i=0;i<n;i++){
    const a=i*2.399+.5*r(),reach=size*(.34+.42*r()),h=size*(.42+.62*r()*(1-.45*i/n)),s=size*(.4+.2*r());
    const C=Math.cos(a),S=Math.sin(a),f=.7+.6*r(),p=(d,w,l)=>[x+C*d-S*w,y+l,z+S*d+C*w];
    const stalk=[.13,.17,.06],leaf=[.055*f,.125*f,.035*f];
    let k=mesh.nv;
    for(const q of [p(0,-.014,-.05),p(0,.014,-.05),p(reach,0,h)])mesh.v(...q,-S,.3,C,0,0,...stalk);
    mesh.tri(k,k+1,k+2);
    for(let j=0;j<5;j++)for(const e of [-1,1]){
      const t=j/5,T=t+.17,w=s*[.46,.58,.55,.43,.26][j],lean=s*(.05+.3*t)-(j?0:s*.2),sag=l=>h-.34*l*l/s-.04*l;
      const d=reach+s*t,D=reach+s*T,m=(d+D)/2+lean,N=[-.2*C-.34*S*e,.9,-.2*S+.34*C*e];
      k=mesh.nv;
      mesh.v(...p(d,0,sag(s*t)),...N,0,t,...leaf.map(v=>v*1.3));
      mesh.v(...p(D,0,sag(s*T)),...N,0,T,...leaf.map(v=>v*1.3));
      mesh.v(...p(m+.05*s,w*e,sag(s*t)-.16*w),...N,1,T,...leaf);
      mesh.v(...p(m-.1*s,w*.82*e,sag(s*t)-.13*w),...N,1,t,...leaf.map(v=>v*.85));
      mesh.tri(k,k+1,k+2);mesh.tri(k,k+2,k+3);
    }
  }
}

// One leafy shoot from the balcony-plant atlas. Cells 0–2 are plain
// evergreens (4 to 6) and 7 is a fern. `down` hangs it from its root.
export function shoot(mesh,x,y,z,angle,length,width,out,cell,c,down=true){
  const C=Math.cos(angle),S=Math.sin(angle),u=.25*(cell%4)+.004,U=u+.242,tip=down?-length:length;
  const k=mesh.nv,N=[C*.72,.68,S*.72];
  for(const [e,t] of [[-1,0],[1,0],[1,1],[-1,1]])
    mesh.v(x+C*out*t-S*width*.5*e,y+tip*t,z+S*out*t+C*width*.5*e,...N,e<0?u:U,t?.496:.006,...c.map(v=>v*(t?1.15:.72)));
  mesh.tri(k,k+1,k+2);mesh.tri(k,k+2,k+3);
}

// A drooping fern frond from the same atlas, bent in three places.
export function fernCard(mesh,x,y,z,angle,length,c,{rise=.5,fall=1.1,width=.42}={}){
  const C=Math.cos(angle),S=Math.sin(angle),k=mesh.nv,n=4;
  for(let i=0;i<=n;i++){
    const t=i/n,d=length*t*(1-.14*fall*t),h=length*(rise*t-fall*t*t*.78),f=.6+.6*t;
    for(const e of [-1,1]){
      const w=length*width*.5*e;
      mesh.v(x+C*d-S*w,y+h,z+S*d+C*w,-.3*C-.25*S*e,.85,-.3*S+.25*C*e,e<0?.754:.996,.006+.49*t,...c.map(v=>v*f));
    }
    if(i)mesh.tri(k+i*2-2,k+i*2-1,k+i*2+1),mesh.tri(k+i*2-2,k+i*2+1,k+i*2);
  }
}
// The same sprites lying on the ground make a mat with a ragged edge.
export function litterMat(mesh,x,z,r,height,angle,cell,c,lift=.02){
  const C=Math.cos(angle)*r,S=Math.sin(angle)*r,u=.25*(cell%4)+.004,k=mesh.nv;
  for(const [e,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const X=x+C*t-S*.62*e,Z=z+S*t+C*.62*e;
    mesh.v(X,height(X,Z)+lift,Z,0,1,0,e<0?u:u+.242,t<0?.006:.496,...c);
  }
  mesh.tri(k,k+1,k+2);mesh.tri(k,k+2,k+3);
}

// Broken granite: a cube-sphere knocked flat on random planes.
const sphere=n=>{
  const faces=[];
  for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
    const p=(i,j)=>{const q=[0,0,0];q[axis]=side;q[(axis+1)%3]=(i/n*2-1)*side;q[(axis+2)%3]=j/n*2-1;const l=Math.hypot(...q);return q.map(v=>v/l)};
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)faces.push([p(i,j),p(i+1,j),p(i+1,j+1)],[p(i,j),p(i+1,j+1),p(i,j+1)]);
  }
  return faces;
};
const cube=sphere(2);
const block=sphere(1);
export function rock(mesh,x,y,z,w,h,d,seed,c,{wet=-9,coarse=false}={}){
  const r=random(seed*48271+11),cuts=[],yaw=r()*tau,lean=(r()-.5)*1.1,C=Math.cos(yaw),S=Math.sin(yaw),K=Math.cos(lean),G=Math.sin(lean);
  for(let i=0;i<(coarse?0:8);i++){
    const a=r()*tau,b=(r()-.35)*1.3,q=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];
    cuts.push([...q,.62+.3*r()]);
  }
  // Quarried lumps: a block with every corner moved, then chipped and tipped.
  const corners=Array.from({length:8},()=>[.62+.5*r(),.55+.55*r(),.62+.5*r()]);
  const shape=p=>{
    const m=Math.max(...p.map(Math.abs)),u=p.map(v=>v/m),o=[0,0,0];
    for(let i=0;i<8;i++){
      const e=[i&1?1:-1,i&2?1:-1,i&4?1:-1],f=e.reduce((t,v,j)=>t*(1+v*u[j])/2,1);
      e.forEach((v,j)=>o[j]+=f*v*corners[i][j]);
    }
    let q=o;
    for(const [a,b,e,l] of cuts){const over=q[0]*a+q[1]*b+q[2]*e-l;if(over>0)q=[q[0]-a*over,q[1]-b*over,q[2]-e*over]}
    q=[w*q[0],h*q[1],d*q[2]];
    q=[q[0]*K-q[1]*G,q[0]*G+q[1]*K,q[2]];
    return [q[0]*C+q[2]*S,q[1],q[2]*C-q[0]*S];
  };
  for(const f of coarse?block:cube){
    const q=f.map(shape),u=q[1].map((v,i)=>v-q[0][i]),v=q[2].map((t,i)=>t-q[0][i]);
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=Math.hypot(...n);
    if(l<1e-7)continue;
    n=n.map(t=>t/l);
    if(n[0]*q[0][0]+n[1]*q[0][1]+n[2]*q[0][2]<0)n=n.map(t=>-t);
    const k=mesh.nv,tone=.78+.4*r(),flat=Math.abs(n[1])>.6?[0,2]:Math.abs(n[0])>.6?[2,1]:[0,1];
    for(const p of q){
      // Lichen pales the tops. The foot stays dark where the lake wets it.
      const Y=y+p[1],damp=Y<wet?.42:1,o=(.74+.3*Math.max(0,n[1])+.16*p[1]/h)*tone*damp;
      const s=Math.hypot(p[0]/w,p[1]/h,p[2]/d)||1;
      const N=n.map((t,i)=>t*.9+p[i]/[w,h,d][i]/s*.1);
      mesh.v(x+p[0],Y,z+p[2],...N,(p[flat[0]]+seed)*.5,(p[flat[1]]+seed*.3)*.5,...c.map(t=>t*o));
    }
    mesh.tri(k,k+1,k+2);
  }
}
