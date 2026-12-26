// 活力花园. The two shores are mapped areas 178 and 179. The bridge,
// sculptures and planting are interpretations of the Dynamic Garden photos.
import * as T from './lib/three.module.min.js';

export const huoliPools=[
  [[-72.4,-707],[-72.9,-698.4],[-64.7,-696.8],[-48,-691.5],[-27.1,-683.3],[33.6,-683.8],[36,-692.8],[33.8,-698.4],[28.3,-706.4],[27.7,-712.8],[23.7,-717.7],[10.5,-723.4],[-26.4,-714.5],[-48.2,-715.6],[-66.1,-711.7]],
  [[33.1,-717],[38.4,-704.8],[47.7,-693.4],[40.3,-682.4],[54.5,-680.3],[65.5,-680.5],[72.6,-682.2],[75.4,-684.7],[77.4,-697.7],[80.3,-707],[76.8,-709.7],[74.3,-721],[78.3,-729.2],[88.4,-739.4],[99.9,-744.4],[122.1,-749.5],[124.1,-754],[115.1,-754.6],[95.7,-750],[84,-745.5],[77.9,-741.6],[65.8,-737.4],[53,-737.6],[47.7,-728.7],[35.6,-724.5]]
];
const dist=([x,z],[u,v])=>Math.hypot(u-x,v-z);
const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t];
function gap([x,z],[a,b],[c,d]){
  const u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v)));
  return Math.hypot(x-a-u*t,z-b-v*t);
}
function inside(p,[x,z],pad=0){
  let hit=false;
  for(let j=p.length-1,i=0;i<p.length;j=i++){
    const [a,b]=p[j],[u,v]=p[i];
    if(pad&&gap([x,z],p[i],p[j])<pad)return true;
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
  }
  return hit;
}
// Mitered joins for both the coping and the meandering footbridge.
function offset(p,width,open=false){
  const n=p.length,normal=(a,b)=>[(a[1]-b[1])/dist(a,b),(b[0]-a[0])/dist(a,b)];
  return p.map(([x,z],i)=>{
    const a=normal(p[(i+n-1)%n],p[i]),b=normal(p[i],p[(i+1)%n]);
    const [u,v]=open&&!i?b:a,[s,t]=open&&i===n-1?a:b;
    const w=width(i)/(1+u*s+v*t);
    return [x+(u+s)*w,z+(v+t)*w];
  });
}
const levels=[19.55,20.19];
const decks=huoliPools.map(p=>offset(p,i=>{
  const [x,z]=p[i];
  return x>22&&x<48&&z> -730?.76:1.97;
}));
const walk=[[37,-666],[37,-682.4],[41,-691],[41,-695],[36.2,-701],[34,-707],
  [30.4,-714],[28.5,-721],[31,-729],[34,-737]];
const sides=[-1,1].map(s=>offset(walk,i=>s*(i===4||i===7?2.36:1.8),true));
const tracks=walk.slice(1).map((b,i)=>[walk[i],b,1.8]);
const spans=tracks.map((_,i)=>[sides[0][i],sides[1][i],sides[1][i+1],sides[0][i+1]]);
const beds=[[30.1,-701.1,2.38,0],[26.2,-710,2.17,0],[46.3,-696.1,2.12,1],[40.1,-714.6,2.24,1]];
const islands=beds.map(([x,z,r])=>Array.from({length:18},(_,i)=>{
  const a=2*Math.PI*i/18;
  return [x+Math.cos(a)*r,z+Math.sin(a)*r*.83];
}));
export const huoliMap={decks,tracks,spans,islands};
const near=(x,z)=>x> -84&&x<135&&z> -765&&z<= -661;
const top=20.59;
// Match the two rendered triangles at each end of the bridge. Raked
// approaches meet both edges of the sloping terrain at the same curb lift.
function spanHeights(i,ground){
  const p=spans[i];
  const end=j=>ground(...p[j])+.115;
  if(i===0){
    const y=ground(...walk[0])+.115;
    return [y,y,top,top];
  }
  if(i<7)return [top,top,top,top];
  const mid=(top+ground(...walk.at(-1))+.115)/2;
  if(i===7)return [top,top,mid,mid];
  return [mid,mid,end(2),end(3)];
}
function pathY(i,x,z,ground){
  if(i>0&&i<7)return top;
  const r=spans[i],h=spanHeights(i,ground);
  const [a,b]=r[0],dx=x-a,dz=z-b,c=r[2][0]-a,d=r[2][1]-b;
  const j=dx*d-dz*c<0?1:3,u=r[j][0]-a,v=r[j][1]-b;
  return h[0]+((dx*d-dz*c)*(h[j]-h[0])+(dz*u-dx*v)*(h[2]-h[0]))/(u*d-v*c);
}
export function huoliLift(x,z,ground){
  if(!near(x,z))return 0;
  const g=ground(x,z);
  let h=g;
  for(const [i,p] of decks.entries())if(inside(p,[x,z]))h=Math.max(h,levels[i]+.31);
  for(const [i,p] of spans.entries())if(inside(p,[x,z],.015))h=Math.max(h,pathY(i,x,z,ground));
  return h-g;
}
export function huoliBlocked({x,z,k,s}){
  if(k>=3||!near(x,z))return false;
  const pad=k===2?1.35:Math.min(5,3.4*(s||1));
  return decks.some(p=>inside(p,[x,z],pad))||spans.some(p=>inside(p,[x,z],pad));
}

const plants=[];
for(const [x,z,r,i] of beds){
  const y=levels[i]+.61;
  plants.push({x,z,y,k:1,s:.93+.12*i});
  for(let j=0;j<8;j++){
    const a=Math.PI*j/4;
    plants.push({x:x+.57*r*Math.sin(a),z:z+.49*r*Math.cos(a),k:2,s:.79,y,
      c:j%3?[.85,1.25,.73]:[1.23,1.38,.62]});
  }
}
for(const [x,z] of [[-60,-691],[-42,-682],[-29,-678],[-9,-677],[5,-677],[18,-677],[29,-677],
  [47,-675],[57,-675],[69,-675],[79,-680],[83,-694],[87,-708],[82,-721],
  [62,-743],[48,-741],[23,-729],[1,-727],[-21,-722],[-42,-721],[-63,-719],[-78,-706]]){
  for(const d of [0,-1.45,1.35]){
    if(huoliBlocked({x:x+d,z,k:d?2:1}))continue;
    plants.push({x:x+d,z,k:d?2:1,s:(d?.93:1.14)+.15*Math.sin(x+d)});
  }
}
export const huoliPlants=()=>plants;

// A repeating field of small glazed mosaic tiles beneath the moving normal
// texture. Keep grout subtle at a distance with mip filtering.
function water(normalMap){
  const n=256,p=new Uint8Array(n*n*4);
  for(let x=0;x<n;x++)for(let z=0;z<n;z++){
    const i=(z*n+x)*4,t=Math.sin(311*(x>>4)+217*(z>>4));
    const l=!(x%16&&z%16)?1.13:1+.085*t+.023*Math.sin(z*x);
    p[i]=42*l;p[i+1]=158*l;p[i+2]=202*l;p[i+3]=255;
  }
  const map=new T.DataTexture(p,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.113,.113),roughness:.19,metalness:.12});
}

function tools(env){
  const {buf,lin}=env;
  function flat(r,y,c,m='pave'){
    const b=buf(m,...r[0]),k=b.nv,col=lin(c);
    for(const [x,z] of r)b.v(x,y,z,0,1,0,x*.38,z*.38,...col);
    for(const t of T.ShapeUtils.triangulateShape(r.map(q=>new T.Vector2(...q)),[]))b.tri(...t.map(i=>i+k));
  }
  function face(p,h,c,n=[0,1,0],m='pave'){
    const q=p.map(([x,z],i)=>[x,Array.isArray(h)?h[i]:h,z]);
    buf(m,...p[0]).quad(...q,n,q.map(([x,y,z])=>[n[1]?x*.4:(x+z)*.36,n[1]?z*.4:y*.36]),lin(c));
  }
  function wall(a,b,h,H,low,c){
    const d=dist(a,b);
    face([a,b,b,a],[h,H,low,low],c,[(a[1]-b[1])/d,0,(b[0]-a[0])/d],'plain');
  }
  function blob(x,y,z,w,h,d,c,a=0,g=stone){
    const b=buf('white',x,z),k=b.nv,col=lin(c);
    const {position:P,normal:N}=g.attributes,cos=Math.cos(a),sin=Math.sin(a);
    for(let j=0;j<P.count;j++){
      const u=P.getX(j)*w,v=P.getZ(j)*d;
      const l=N.getX(j)/w,m=N.getY(j)/h,n=N.getZ(j)/d,len=Math.hypot(l,m,n);
      b.v(x+cos*u-sin*v,y+P.getY(j)*h,z+cos*v+sin*u,
        (cos*l-sin*n)/len,m/len,(cos*n+sin*l)/len,0,0,...col);
    }
    if(g.index)for(const i of g.index.array)b.tri(k+i);
    else for(let i=0;i<P.count;i++)b.tri(k+i);
  }
  return {...env,flat,face,wall,blob};
}
const stone=new T.IcosahedronGeometry(1,0),round=new T.SphereGeometry(1,12,8);
const sand=['#b9a083','#b29d84','#c8ad8a','#d6c09f'];
function shore(e,i){
  const {walls,ground,flat,wall,face,blob}=e,p=huoliPools[i],edge=decks[i],level=levels[i],h=level+.31;
  flat(p,level,'#ffffff','huoliWater');
  const lip=offset(p,()=>.32);
  for(const [j,a] of p.entries()){
    const k=(j+1)%p.length,b=p[k],A=edge[j],B=edge[k];
    wall(b,a,h,h,level-.09,'#527e87');
    face([a,b,lip[k],lip[j]],h+.015,'#f0e5ce');
    face([lip[j],lip[k],B,A],h,'#d6cbb6');
    wall(A,B,h,h,Math.min(ground(...A),ground(...B),ground(...mix(A,B,.5)))-.4,'#978979');
    const count=Math.ceil(dist(a,b)/.76);
    let start=null;
    for(let l=0;l<count;l++){
      const u=mix(a,b,l/count),v=mix(a,b,(l+1)/count),q=mix(u,v,.5);
      const cut=spans.some(r=>inside(r,q,.48));
      if(cut){if(start)walls.push([...start,...u]);start=null;continue}
      start??=u;
      const r=Math.sin(l*421+j*123);
      if((j+i)%4!==1||l%6<2)blob(q[0],level+.176,q[1],.55+.1*r,.28+.11*r,.42+.09*r,
        sand[(l+3*j)%4],Math.atan2(b[1]-a[1],b[0]-a[0]));
    }
    if(start)walls.push([...start,...b]);
  }
}

function crossing({wall,face,ground,box,walls}){
  const iron='#3c3631',cream='#ebdfc8';
  for(const [i,p] of spans.entries()){
    const h=spanHeights(i,ground);
    face(p,h,'#decbad');
    for(const [u,v] of [[0,3],[1,2]]){
      const a=p[u],b=p[v];
      if(u===0)wall(b,a,h[v],h[u],Math.min(h[u],h[v],ground(...a),ground(...b))-.28,'#8e7968');
      else wall(a,b,h[u],h[v],Math.min(h[u],h[v],ground(...a),ground(...b))-.28,'#8e7968');
      const inner=(k,t)=>mix(p[k],p[k^1],t);
      face([a,b,inner(v,.048),inner(u,.048)],
        [h[u]+.018,h[v]+.018,h[v]+.018,h[u]+.018],cream);
      if(!i&&u===0)wall(p[0],p[1],h[0],h[1],Math.min(h[0],h[1])-.4,'#938770');
      if(u===0&&i===spans.length-1)wall(p[2],p[3],h[2],h[3],Math.min(h[2],h[3])-.4,'#938770');
      // Two lightly sagging chains on square stone piers.
      walls.push([...a,...b]);
      const n=Math.ceil(dist(a,b)/2.8);
      for(let j=0;j<=n;j++){
        const [x,z]=mix(a,b,j/n);
        const pier=h[u]+(h[v]-h[u])*j/n;
        if(j<n||i===spans.length-1){
          box('plain',x,pier,z,.259,.94,.259,'#c4ac8d');
          box('plain',x,pier+.932,z,.303,.062,.303,cream);
          box('plain',x,pier,z,.32,.095,.32,'#a18772');
        }
        if(j===n)break;
        const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]);
        for(let k=0;k<5;k++){
          const [x,z]=mix(a,b,(j+(k+.5)/5)/n),d=dist(a,b)/(5*n);
          const y=t=>pier+(h[v]-h[u])*t/(5*n)+.824-.21*Math.sin(Math.PI*t/5);
          const y0=y(k),y1=y(k+1);
          for(const off of [0,-.34])box('metal',x,(y0+y1)/2+off-.016,z,
            Math.hypot(d,y1-y0)+.004,.032,.032,iron,yaw,0,Math.atan2(y1-y0,d));
        }
      }
    }

  }
}

// Stone elephant with a curled, upraised trunk. An adult and a smaller
// companion stand on staggered shelves over the blue-tiled west basin.
function elephant(e,x,z,a,scale){
  const h=levels[0]+.45,c='#b7ad9b',shadow='#948b7b';
  const local=(u,v)=>[x+scale*(Math.cos(a)*u-Math.sin(a)*v),z+scale*(Math.sin(a)*u+Math.cos(a)*v)];
  function oval(u,y,v,w,H,d,col=c){
    const [X,Z]=local(u,v);
    e.blob(X,h+y*scale,Z,w*scale,H*scale,d*scale,col,a,round);
  }
  e.cyl('plain',x,h-.58,z,2.04*scale,.58,'#bfaa8c',9,1.78*scale);
  for(let j=0;j<12;j++){
    const [X,Z]=local(1.78*Math.cos(Math.PI*j/6),1.78*Math.sin(Math.PI*j/6));
    e.blob(X,h-.29,Z,.78*scale,.39,.58*scale,sand[j%4],j);
  }
  oval(-.18,1.54,0,1.35,.91,.79);
  oval(1,1.91,0,.76,.79,.69);
  for(const s of [-1,1]){
    oval(.72,1.84,s*.665,.57,.69,.148,shadow);
    oval(.79,1.87,s*.708,.53,.644,.144);
    oval(1.49,2.07,s*.466,.067,.048,.047,'#534b40');
    for(const u of [-1,.53]){
      const [X,Z]=local(u,s*.415);
      e.cyl('white',X,h-.02,Z,.246*scale,1.43*scale,c,10,.33*scale);
      oval(u+.019,.112,s*.415,.277,.131,.27,shadow);
    }
  }
  // Sweep a tapering elliptical section along the trunk instead of stacking balls.
  const curve=new T.CatmullRomCurve3([[1.32,1.88],[1.78,1.74],[2.13,1.98],[2.29,2.67],[2.55,3.11],[2.49,3.41]]
    .map(([u,y])=>new T.Vector3(u,y,0)));
  const col=e.lin(c),b=e.buf('white',x,z),k=b.nv,n=12;
  for(let i=0;i<=22;i++){
    const v=curve.getPoint(i/22),t=curve.getTangent(i/22),r=.098+.215*(1-i/22)**2;
    for(let j=0;j<n;j++){
      const m=Math.cos(Math.PI*2*j/n),w=Math.sin(Math.PI*2*j/n),u=-t.y*m;
      const [X,Z]=local(v.x+u*r,w*r);
      b.v(X,h+(v.y+t.x*m*r)*scale,Z,Math.cos(a)*u-Math.sin(a)*w,t.x*m,
        Math.sin(a)*u+Math.cos(a)*w,0,0,...col);
      if(i){
        const l=k+i*n+j,r1=k+i*n+(j+1)%n;
        b.tri(l,r1,l-n,r1,r1-n,l-n);
      }
    }
  }
  oval(2.49,3.41,0,.106,.054,.106,shadow);
}

export function makeHuoliLake(env){
  env.mats.huoliWater??=water(env.waterMat?.normalMap??null);
  const e=tools(env);
  for(let i=0;i<2;i++)shore(e,i);
  crossing(e);
  for(const [j,p] of islands.entries()){
    const h=levels[beds[j][3]]+.64;
    e.flat(p,h,'#534334','plain');
    for(const [i,q] of p.entries()){
      const r=p[(i+1)%p.length];
      e.wall(r,q,h,h,h-.81,'#967758');
      e.blob(q[0],h-.26,q[1],.68,.41,.56,sand[i%4],i*.51);
    }
  }
  elephant(e,-10,-715.3,1.16,1.04);
  elephant(e,-5.5,-716.3,1.84,.74);
  return huoliPlants();
}
