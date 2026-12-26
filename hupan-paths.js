import * as T from './lib/three.module.min.js';

// Low rubble plinth under the white render. Wrap the stone centres in both
// directions so that the pale mortar continues over successive wall panels.
function fieldstone(rng){
  const w=256,h=64,n=20,random=rng(4335),pixels=new Uint8Array(w*h*4);
  const stones=Array.from({length:n},(_,i)=>[
    (i%10+random()*.75)*w/10,((i<10?0:1)+random()*.8)*h/2,
    92+random()*64,4+random()*23
  ]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let a=Infinity,b=Infinity,tone,tint;
    for(const [u,v,c,t] of stones){
      const i=Math.abs(x-u),j=Math.abs(y-v);
      const d=Math.min(i,w-i)**2+(Math.min(j,h-j)*1.3)**2;
      if(d<a){b=a;a=d;tone=c;tint=t}
      else if(d<b)b=d;
    }
    const edge=Math.sqrt(b)-Math.sqrt(a)+random()*1.5;
    const shade=(random()-.5)*38+(edge<3.6?198:edge<5?tone*.68:tone);
    const p=(y*w+x)*4;
    pixels[p]=shade+tint*.41;pixels[p+1]=shade;pixels[p+2]=shade-tint;
    pixels[p+3]=255;
  }
  const map=new T.DataTexture(pixels,w,h);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,roughness:.94,side:T.DoubleSide});
}

const up=[0,1,0];
function boundary({box,buf,ground,lin,walls},s,z,side){
  // All of the thickness, including the piers, lies on the passage side
  // of the plot line. Nothing extends into a pool surround or terrace.
  const {outer,front:f,facade,base,deck}=s,end=facade+.15*f;
  const length=Math.abs(end-outer),count=Math.round(length/3.1);
  walls.push([outer,z,end,z]);
  const white=lin('#f3f2eb'),cap=lin('#e1dfd5'),shade=lin('#b8b3a5');
  const stone=buf('hupanStone',outer,z),wall=buf('plain',outer,z);
  const rim=buf('white',outer,z), hedge=buf('hedge',outer,z);
  const skin=[0,0,side],inside=[0,0,-side];
  const r=(x,d,h)=>[x,h,z+d*side];
  const profile=x=>{
    const y=ground(x,z);
    // The steepest rear gardens sit on raised platforms. Keep their
    // retaining faces solid all the way down to the public path.
    const t=Math.max(0,Math.min(1,(s.back-x)*f/4));
    const top=Math.max(y+2.46,base+t*deck+1.75);
    return {x,y,top};
  };
  let a=profile(outer);
  for(let j=0;j<=count;j++){
    const b=profile(outer+f*length*j/count);
    if(j){
      function strip(batch,lo,hi,n,c,scale=.4){
        const pts=[lo(a),lo(b),hi(b),hi(a)];
        batch.quad(...pts,n,pts.map(([x,y])=>[x*scale,y*(batch===stone?1.44:scale)]),c);
      }
      const p=(d,h,top=false)=>o=>r(o.x,d,(top?o.top:o.y)+h);
      strip(wall,p(.006,-.27),p(.006,.1,true),inside,white);
      strip(stone,p(.18,-.27),p(.18,.69),skin,white,.36);
      strip(wall,p(.18,.69),p(.18,-.13,true),skin,white);
      strip(rim,p(.18,-.13,true),p(.235,0,true),skin,shade);
      strip(rim,p(.235,0,true),p(.235,.1,true),skin,cap);
      strip(rim,p(.235,.1,true),p(.006,.1,true),up,white);
    }
    const X=b.x+(j===0?.15:j===count?-.15:0)*f;
    box('plain',X,b.y-.19,z+.147*side,.3,b.top-b.y+.305,.274,white);
    a=b;
  }

  // A continuous clipped hedge, with a narrower crown and shaded foot.
  const segments=count*2,start=.19;
  const row=i=>{
    const x=outer+f*(start+(length-2*start)*i/segments);
    const y=ground(x,z+side*.61),h=.55+.024*Math.sin(i*1.8+s.seed);
    return [r(x,.32,y-.07),r(x,.38,y+h),r(x,.845,y+h),r(x,.91,y-.07)];
  };
  const endFace=(q,n)=>hedge.quad(...q,n,[[0,0],[0,1],[1,1],[1,0]],[.72,.79,.49]);
  let prev=row(0);
  endFace(prev,[-f,0,0]);
  for(let i=1;i<=segments;i++){
    const cur=row(i);
    for(let k=0;k<3;k++){
      const pts=[prev[k],cur[k],cur[k+1],prev[k+1]];
      const uv=pts.map(([x,y,z])=>[x*.88,k===1?z:y]);
      hedge.quad(...pts,[inside,up,skin][k],uv,k===1?[1.21,1.25,.67]:[.83,.91,.56]);
    }
    prev=cur;
  }
  endFace(prev,[f,0,0]);
}

function path({buf,ground,roads,lin},a,b,north,south){
  const {outer,front:f}=a,end=(a.apron+b.apron)/2;
  const length=Math.abs(end-outer),middle=(north+south)/2;
  // Four class-9 footways cross the back fences and stop part-way into
  // the gaps. Follow their measured axes past the rounded end caps.
  const stub=roads.find(r=>r.c===9&&r.p.some(([x,z])=>
    z>north&&z<south&&f*(x-outer)>0&&f*(end-x)>0));
  let extension=0,axis=()=>middle;
  if(stub){
    const [[x,z],[X,Z]]=stub.p;
    extension=Math.max(f*(x-outer),f*(X-outer))+stub.w/2+.18;
    axis=u=>z+(Z-z)*(u-x)/(X-x);
  }
  const batch=buf('lane',outer,middle),colour=lin('#c2bdb5'),edge=lin('#918b7d');
  const section=d=>{
    const x=outer+f*d;
    const t=stub?Math.max(0,Math.min(1,(extension+8-d)/8)):0;
    const centre=middle+(axis(x)-middle)*t;
    const half=.78+(stub?stub.w/2+.042-.78:0)*t;
    const h=.075+.071*t+.075*Math.max(0,1-(length-d)/1.8);
    return [-1,1].map(s=>{
      const z=centre+half*s;
      return [x,ground(x,z)+h,z];
    });
  };
  const lower=([x,y,z])=>[x,y-.3,z];
  const face=(p,n,c)=>batch.quad(...p,n,p.map(([x,y,z])=>[.32*x,.32*(n[1]?z:y)]),c);
  let prev=section(0);
  const steps=Math.ceil(length/1.38);
  for(let i=1;i<=steps;i++){
    const next=section(length*i/steps);
    face([prev[0],prev[1],next[1],next[0]],up,colour);
    for(const j of [0,1])face([prev[j],next[j],lower(next[j]),lower(prev[j])],[0,0,2*j-1],edge);
    prev=next;
  }
  for(const d of [0,length]){
    const [p,q]=section(d);
    face([p,q,lower(q),lower(p)],[d?f:-f,0,0],edge);
  }
}

export function hupanPaths(env,sites){
  for(const a of sites){
    if(!a.end)continue;
    const b=sites.find(s=>s.front===a.front&&s.start&&s.group===a.group+1);
    if(!b)continue;
    env.mats.hupanStone??=fieldstone(env.rng);
    const north=a.z+a.pitch/2,south=b.z-b.pitch/2;
    boundary(env,a,north,1);
    boundary(env,b,south,-1);
    path(env,a,b,north,south);
  }
}
