import {fitHupan,laneX} from './hupan-site.js';
import * as T from './lib/three.module.min.js';

// Low rubble plinth under the white render. Wrap the stone centres in both
// directions so that the pale mortar continues over successive wall panels.
function fieldstone(rng){
  const w=256,h=64,n=20,random=rng(4335),pixels=new Uint8Array(w*h*4);
  const stones=Array.from({length:n},(_,i)=>[
    (i%10+random()*.75)*w/10,((i<10?0:1)+random()*.8)*h/2,
    92+random()*64,4+random()*23
  ]);
  // Wrapped distances repeat across each scanline. Keep the same seeds,
  // order and double precision while avoiding the per-pixel square work.
  const dx=new Float64Array(w*n),dy=new Float64Array(n);
  for(let x=0;x<w;x++)for(let i=0;i<n;i++){
    const d=Math.abs(x-stones[i][0]);
    dx[x*n+i]=Math.min(d,w-d)**2;
  }
  for(let y=0;y<h;y++){
    for(let i=0;i<n;i++){
      const d=Math.abs(y-stones[i][1]);
      dy[i]=(Math.min(d,h-d)*1.3)**2;
    }
    for(let x=0;x<w;x++){
      let a=Infinity,b=Infinity,tone,tint;
      for(let i=0;i<n;i++){
        const d=dx[x*n+i]+dy[i];
        if(d<a){b=a;a=d;tone=stones[i][2];tint=stones[i][3]}
        else if(d<b)b=d;
      }
      const edge=Math.sqrt(b)-Math.sqrt(a)+random()*1.5+.85*Math.sin(x*.36+Math.sin(y*.61));
      const shade=(random()-.5)*38+(edge<3.6?198:edge<5?tone*.68:tone);
      const p=(y*w+x)*4;
      pixels[p]=shade+tint*.41;pixels[p+1]=shade;pixels[p+2]=shade-tint;
      pixels[p+3]=255;
    }
  }
  const map=new T.DataTexture(pixels,w,h);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,roughness:.94,side:T.DoubleSide});
}

const up=[0,1,0];
function boundary({box,buf,ground,lin,walls},s,z,side,portal){
  // All of the thickness, including the piers, lies on the passage side
  // of the plot line. Nothing extends into a pool surround or terrace.
  const {outer,front:f,facade,base,deck}=s,end=facade+.15*f;
  const length=Math.abs(end-outer),count=Math.round(length/3.1);
  walls.push([outer,z,end,z]);
  const white=lin('#f3f2eb'),cap=lin('#e1dfd5'),shade=lin('#b8b3a5');
  const stone=buf('hupanStone',outer,z),wall=buf('plain',outer,z);
  const rim=buf('white',outer,z), hedge=buf('hedge',outer,z);
  const skin=[0,0,side],inside=[0,0,-side];
  const ochre=lin('#a99674'),drip=lin('#c4bea9');
  const r=(x,d,h)=>[x,h,z+d*side];
  // On 715 and 719 the high tiled piers and the raised first panels
  // screen the private gardens. Keep them within the existing hedge.
  const profile=x=>{
    const y=ground(x,z);
    // The steepest rear gardens sit on raised platforms. Keep their
    // retaining faces solid all the way down to the public path.
    const t=Math.max(0,Math.min(1,(s.back-x)*f/4));
    const top=Math.max(y+2.46,base+t*deck+1.75,
      portal?y+3.58-.98*Math.min(1,(x-outer)/12):0);
    return {x,y,top};
  };
  // At 719 the planting sits on a pale raised plinth up to the arch.
  // Both angles show uninterrupted white panels behind it.
  const run=portal&&z>600?5:0;
  let a=profile(outer);
  for(let j=0;j<=count;j++){
    const b=profile(run&&j===run?s.back-.35:outer+f*length*j/count);
    if(j){
      function strip(batch,lo,hi,n,c,scale=.4){
        const pts=[lo(a),lo(b),hi(b),hi(a)];
        batch.quad(...pts,n,pts.map(([x,y])=>[x*scale,y*(batch===stone?1.44:scale)]),c,undefined,
          batch===wall?[.83,.81,.98,.96]:undefined);
      }
      const p=(d,h,top=false)=>o=>r(o.x,d,(top?o.top:o.y)+h);
      strip(wall,p(.006,-.27),p(.006,.1,true),inside,white);
      if(j<=run){
        // Tuck both ends inside the pier and arch and keep a weathered
        // band behind the clipped top, above the white tiled face.
        if(j===1)a=profile(outer+.41);
        strip(wall,p(.18,1.18),p(.18,1.47),skin,drip);
        strip(wall,p(.18,1.47),p(.18,-.13,true),skin,white);
        strip(wall,p(.72,-.27),p(.72,1.24),skin,white);
        strip(wall,p(.72,1.24),p(.18,1.24),up,shade);
        const crown=d=>o=>r(o.x,d,o.y+1.37+.038*Math.sin(o.x*3+z));
        strip(hedge,p(.67,1.225),crown(.64),skin,[.51,.63,.34],1.5);
        strip(hedge,crown(.64),crown(.18),up,[.86,.96,.53],1.5);
        if(j===run)walls.push([outer+.74,z+.72*side,b.x,z+.72*side]);
      }else{
        strip(stone,p(.18,-.27),p(.18,.69),skin,white,.36);
        strip(wall,p(.18,.69),p(.18,-.13,true),skin,white);
      }
      // Narrow coping overhang, a dark drip line under it, and a pair
      // of small recessed rectangles on the otherwise white walls.
      if(j>run)strip(rim,p(.199,.67),p(.199,.702),skin,ochre);
      strip(rim,p(.192,-.177,true),p(.192,-.129,true),skin,drip);
      if(j>run)for(const t of [.28,.72]){
        const recess=(u,h,d)=>{
          const v=t+u/(b.x-a.x);
          return r(a.x+(b.x-a.x)*v,d,a.top+(b.top-a.top)*v+h);
        };
        const l=recess(-.32,-.23,.198),q=recess(.32,-.23,.198);
        rim.quad(l,q,recess(.32,-.45,.198),recess(-.32,-.45,.198),
          skin,[[0,0],[1,0],[1,1],[0,1]],white,undefined,[.69,.72,1,1]);
      }
      strip(rim,p(.18,-.13,true),p(.235,0,true),skin,shade);
      strip(rim,p(.235,0,true),p(.235,.1,true),skin,cap);
      strip(rim,p(.235,.1,true),p(.006,.1,true),up,white);
    }
    const X=b.x+(j===0?.15:j===count?-.15:0)*f;
    if(portal&&!j){
      const cx=outer+.41,cz=z+.41*side;
      const l=cx-.33,u=cx+.33,face=cz+side*.33;
      walls.push([l,z,l,face],[l,face,u,face],[u,face,u,z]);
      box('plain',cx,b.y-.19,cz,.66,b.top-b.y+.61,.66,white);
      box('white',cx,b.top+.42,cz,.716,.07,.716,shade);
      box('white',cx,b.top+.49,cz,.802,.124,.802,cap);
      // The southern camera sees a dark fitting and streaks on the
      // passage face of the north pier of 719 only.
      if(run&&side>0){
        const mark=(u,h,w,H,d,c)=>{
          const p=(i,j)=>[cx+u+i,b.y+h+j,face+d];
          wall.quad(p(0,0),p(w,0),p(w,H),p(0,H),skin,
            [[0,0],[1,0],[1,1],[0,1]],lin(c));
        };
        for(const u of [-.21,.17]){
          mark(u+.009,2.57,.017,.21,.005,'#8b6752');
          mark(u,2.77,.04,.156,.009,'#514438');
        }
        mark(-.17,2.824,.34,.041,.009,'#453e34');
      }
    }else box('plain',X,b.y-.19,z+.147*side,.3,b.top-b.y+.305,.274,white);
    a=b;
  }

  // A continuous clipped hedge, with a narrower crown and shaded foot.
  const segments=count*2,start=.19;
  const row=i=>{
    const x=outer+f*(start+(length-2*start)*i/segments);
    const y=ground(x,z+side*.61),h=.55+.024*Math.sin(i*1.8+s.seed);
    const spread=.036*Math.sin(5.15*i+.38*s.seed);
    return [r(x,.32,y-.07),r(x,.38,y+h),r(x,.846+spread,y+h),r(x,.91,y-.07)];
  };
  const endFace=(q,n)=>hedge.quad(...q,n,[[0,0],[0,1],[1,1],[1,0]],[.72,.79,.49]);
  let prev=row(run*2);
  endFace(prev,[-f,0,0]);
  for(let i=run*2+1;i<=segments;i++){
    const cur=row(i);
    for(let k=0;k<3;k++){
      const pts=[prev[k],cur[k],cur[k+1],prev[k+1]];
      const uv=pts.map(([x,y,z])=>[x*.88,k===1?z:y]);
      hedge.quad(...pts,[inside,up,skin][k],uv,k===1?[1.19,1.23,.61]:[.94,.99,.55],
        undefined,k===2?[1,.91,.34,.42]:undefined);
    }
    // Shoots break the straight, clipped silhouette on the path side.
    const [x,y]=cur[2],X=prev[2][0],t=.44+.24*Math.cos(i*113+s.seed);
    const c=X+t*(x-X);
    hedge.quad(r(c-.16,.824,y-.04),r(c+.18,.824,y-.04),r(c+.086,.891,y+.032),
      r(c-.037,.903,y+.071),skin,[[0,0],[.28,0],[.24,.1],[.07,.13]],[1.2,1.22,.69]);
    prev=cur;
  }
  endFace(prev,[f,0,0]);
}

function profile({ground,roads},a,b,north,south){
  const {outer,front:f}=a,middle=(north+south)/2;
  // Span the kerb even when compact roads omit it. Overlap the lane
  // by 6 mm to cover its slight skew across the width of the paving.
  const end=laneX(middle)-f*2.744,length=Math.abs(end-outer);
  // Four class-9 footways cross the back fences and stop part-way into
  // the gaps. Follow their measured axes past the rounded end caps.
  const stub=roads.find(r=>r.c===9&&r.p.some(([x,z])=>
    z>north&&z<south&&f*(x-outer)>0&&f*(end-x)>0));
  let extension=0,axis=()=>middle;
  if(stub){
    const [[x,z],[X,Z]]=stub.p;
    extension=Math.max(f*(x-outer),f*(X-outer))+stub.w/2+.18;
    // Keep the tile strip straight under the arch before blending
    // towards the offset kerb ramp on 豪景西路.
    if(f>0)extension=Math.max(extension,a.back+4-outer);
    axis=u=>z+(Z-z)*(u-x)/(X-x);
  }
  const section=d=>{
    const x=outer+f*d;
    const t=stub?Math.max(0,Math.min(1,(extension+8-d)/8)):0;
    const centre=middle+(axis(x)-middle)*t;
    const half=.78+(stub?stub.w/2+.042-.78:0)*t;
    const h=.075+.071*t+.082*Math.max(0,Math.min(1,(d-length+3.2)/1.8));
    return [-1,1].map(s=>{
      const z=centre+half*s;
      return [x,ground(x,z)+h,z];
    });
  };
  const steps=Math.ceil(length/1.42);
  const sections=Array.from({length:steps+1},(_,i)=>section(length*i/steps));
  return {outer,f,middle,length,sections,tiled:!!stub};
}

function* pairs(sites){
  for(const a of sites){
    if(!a.end)continue;
    const b=sites.find(s=>s.front===a.front&&s.start&&s.group===a.group+1);
    if(b)yield [a,b,a.z+a.pitch/2,b.z-b.pitch/2];
  }
}

// Interpolate the same two triangles drawn for each paving strip, including
// the slight bends where a mapped path ends between the boundary walls.
export function hupanPathFloor(sites,roads,ground){
  const lots=sites.map(s=>fitHupan(s,ground));
  const links=Array.from(pairs(lots),q=>profile({ground,roads},...q));
  return (x,z)=>{
    if(x<125||x>223||z<436||z>782)return;
    for(const {outer,f,middle,length,sections} of links){
      if(Math.abs(z-middle)>4)continue;
      const t=f*(x-outer)/length;
      if(t<0||t>1)continue;
      const along=t*(sections.length-1),i=Math.min(Math.floor(along),sections.length-2),u=along-i;
      const [A,B]=sections[i],[D,C]=sections[i+1];
      const low=A[2]*(1-u)+D[2]*u,high=B[2]*(1-u)+C[2]*u;
      if(z<low-1e-6||z>high+1e-6)continue;
      const mid=A[2]*(1-u)+C[2]*u;
      const y=A[1]*(1-u)+C[1]*u;
      return y+(z-mid)*(z<mid?(C[1]-D[1])/(C[2]-D[2]):(B[1]-A[1])/(B[2]-A[2]));
    }
  };
}

function path(env,a,b,north,south){
  const {buf,ground,lin}=env;
  const {outer,f,middle,sections,tiled}=profile(env,a,b,north,south);
  const batch=buf(tiled?'pave':'lane',outer,middle),colour=tiled?[1.65,1.68,1.64]:lin('#98938a'),edge=lin('#736857');
  const grass=buf('hedge',outer,middle),leaves=buf('plain',outer,middle);
  const litter=['#846843','#bc9d54','#d7b557','#96844d'].map(lin);
  const lower=([x,y,z])=>[x,y-.3,z];
  const scale=tiled?.68:.32;
  const face=(p,n,c)=>batch.quad(...p,n,p.map(([x,y,z])=>[scale*x,scale*(n[1]?z:y)]),c);
  let prev=sections[0];
  for(let i=1;i<sections.length;i++){
    const next=sections[i];
    face([prev[0],prev[1],next[1],next[0]],up,colour);
    for(const j of [0,1])face([prev[j],next[j],lower(next[j]),lower(prev[j])],[0,0,2*j-1],edge);
    // Roll the lawn up to the path. Leave a narrow shadow where the
    // turf touches the face of the stone and under the clipped bed.
    for(const j of [0,1]){
      const border=([x,y,z])=>[x,y-.024,z];
      const turf=([x])=>{
        const z=j?south-.76:north+.76;
        return [x,ground(x,z)+.029,z];
      };
      const q=[border(prev[j]),border(next[j]),turf(next[j]),turf(prev[j])];
      grass.quad(...q,up,q.map(([x,,z])=>[x*1.8,z*1.8]),[.95,1,.66],
        undefined,[.93,.98,.45,.43]);
    }
    // Square inset covers seen just beyond both pairs of west bollards.
    // Keep the paving visible inside and interpolate its exact two faces.
    if(i===1&&tiled&&f>0){
      const corner=(k,j,t)=>{
        const [A,B]=prev,[D,C]=next,u=.5+k*t*.29,v=.5+j*t*.16;
        const [x,y,z]=A.map((a,n)=>a+(C[n]-a)*Math.min(u,v)+((u>v?D:B)[n]-a)*Math.abs(u-v));
        return [x,y+.008,z];
      };
      for(const k of [-1,1])for(const j of [-1,1]){
        const ring=t=>corner(k,j,t),other=t=>corner(-j,k,t);
        leaves.quad(ring(1),other(1),other(.94),ring(.94),up,
          [[0,0],[1,0],[1,1],[0,1]],lin('#524b3d'));
      }
    }
    if(!tiled&&i%3===2){
      const joint=(j,k)=>{
        const [x,y,z]=prev[j];
        return [x+k*f*.035,y+.006,z];
      };
      leaves.quad(joint(0,0),joint(1,0),joint(1,1),joint(0,1),up,
        [[0,0],[1,0],[1,1],[0,1]],lin('#595541'));
    }
    {
      const j=i%2;
      const u=.29+.23*Math.cos(54*i+j+a.seed),t=.5+(j-.5)*(.49+.44*Math.cos(9*i+a.seed));
      const p=(dx,dz,h)=>{
        const [x,y,z]=prev[0].map((v,k)=>v+(next[0][k]-v)*u+(prev[1][k]-v)*t);
        return [x+dx,y+h,z+dz];
      };
      const v=.049*Math.sin(i*17+3*j),w=.056*Math.cos(i*17+3*j);
      leaves.quad(p(-v,-w,.008),p(-.43*w,.43*v,.013),p(v,w,.017),p(.43*w,-.43*v,.008),
        up,[[0,0],[1,0],[1,1],[0,1]],litter[(i+j)%4]);
    }
    prev=next;
  }
  for(const d of [0,sections.length-1]){
    const [p,q]=sections[d];
    face([p,q,lower(q),lower(p)],[d?f:-f,0,0],edge);
  }
}

// The two west approaches pass under low segmental arches. The view
// through each opening is clear. Limit the covered run to the first bay.
function westArch({ground,buf,lin,box,walls},a,north,south){
  const x=a.back-.45,X=x+3.64,z=a.group===0?442.08:697.39,r=1.62;
  const y=ground(x,z)+.145,pale='#eae6da',trim='#bfb8a8',h=3.72;
  const slab=(u,Y,v,w,H,d,c)=>box('plain',u,y+Y,v,w,H,d,c);
  for(const s of [-1,1]){
    const edge=z+s*r,end=s<0?north+.22:south-.22;
    const mid=(edge+end)/2,d=Math.abs(edge-end);
    slab((x+X)/2,-.28,mid,X-x,h+.28,d,pale);
    slab(x,2.23,mid,.16,.094,d+.108,trim);
    walls.push([x,edge,X,edge],[x,end,x,edge],[X,edge,X,end]);
  }
  slab((x+X)/2,h,(north+south)/2,X-x+.26,.12,south-north-.32,trim);
  slab(x,3.33,(north+south)/2,.098,.076,south-north-.36,'#d4cfbf');
  slab(x-.073,2.83,z,.195,.378,.23,'#e3ddcb');
  const mesh=buf('plain',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const pt=(u,t,H=0)=>[u,y+2.26+.55*(1-t*t)+H,z+t*r];
  for(let i=0;i<8;i++){
    const l=i/4-1,b=l+.25;
    const angle=Math.atan(.55*(l+b)/r);
    mesh.quad(pt(x,l),pt(X,l),pt(X,b),pt(x,b),[0,-Math.cos(angle),-Math.sin(angle)],uv,lin('#bab4a7'));
    for(const u of [x,X]){
      const n=[u===x?-1:1,0,0];
      mesh.quad(pt(u,l),pt(u,b),[u,y+h,z+b*r],[u,y+h,z+l*r],n,uv,lin(pale));
      const v=u+n[0]*.016;
      mesh.quad(pt(v,l),pt(v,b),pt(v,b,.084),pt(v,l,.084),n,uv,lin(trim));
    }
  }
}

export function hupanPaths(env,sites){
  for(const [a,b,north,south] of pairs(sites)){
    env.mats.hupanStone??=fieldstone(env.rng);
    const portal=a.front>0&&(a.group===0||a.group===3);
    boundary(env,a,north,1,portal);
    boundary(env,b,south,-1,portal);
    path(env,a,b,north,south);
    if(portal)westArch(env,a,north,south);
  }
}
