// 活力花园. The two shores are mapped areas 178 and 179. The bridge,
// sculptures and planting are interpretations of the Dynamic Garden photos.
import * as T from './lib/three.module.min.js';
import {elephant} from './huoli-elephants.js';
import {bridgeFittings,crossingGardens,poolBank} from './huoli-crossing.js';
import {shoots} from './huoli-greens.js';
import {gardenWater} from './huoli-water.js';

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
// A raised water surface alone cannot identify a walkable landing.
export function onHuoliBridge(x,z){
  return x>26&&x<44&&z<=-666&&z>=-737&&spans.some(p=>inside(p,[x,z],.015));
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
// The lower crowns in the garden photos fill the strip between the
// coping and the towers. Break the planting at both bridge landings.
const borders=[
  [[-43,-720],[-24,-719.1],[-11,-722.6],[7,-728.1],[19,-724]],
  [[-32,-680.7],[-13,-679.6],[7,-679.8],[25,-679.9]],
  [[42,-733.4],[58,-742],[73,-742.3]],
  [[52,-676.4],[67,-676.3],[78.1,-680],[83.1,-698],[84.5,-714.6]],
];
for(const row of borders)for(let j=1;j<row.length;j++){
  const a=row[j-1],b=row[j],n=Math.ceil(dist(a,b)/1.3);
  for(let i=0;i<n;i++){
    const [x,z]=mix(a,b,i/n);
    const v=Math.sin(37*x+19*z),u=Math.cos(11*x+29*z);
    const shrub={x:x+.23*v,z:z+.26*u,k:2,s:1.05+.24*v,c:[.9+.11*u,1.12,.82]};
    if(!huoliBlocked(shrub)&&!plants.some(t=>t.k===2&&dist([x,z],[t.x,t.z])<.96))
      plants.push(shrub);
    if(i%4)continue;
    const tree={x,z,k:(i/4+j)%3?1:0,s:.79+.13*u};
    if(!huoliBlocked(tree)&&!plants.some(t=>t.k<2&&dist([x,z],[t.x,t.z])<3.85))
      plants.push(tree);
  }
}
// Crowns behind the silver palm beds obscure parts of the plinths in
// the ground views. The pool curb is considerably above the terrain here.
for(const [x,z,s] of [[-23.4,-725,.93],[-15.4,-724.7,.884],[-6.5,-728.15,1.06],
  [3.26,-730.8,.88],[13.7,-731.88,1.12],[19.35,-729.69,.893],
  [44.75,-735.31,1.22],[54,-744.6,1.08],[62.53,-745.3,1.07],[68.19,-745.1,1.09]]){
  const tree={x,z,k:0,s};
  if(!huoliBlocked(tree))plants.push(tree);
}
export const huoliPlants=()=>plants;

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
  function blob(x,y,z,w,h,d,c,a=0,leaf=false){
    const g=stone,b=buf(leaf?'hedge':'white',x,z),k=b.nv,col=lin(c);
    const {position:P,normal:N}=g.attributes,cos=Math.cos(a),sin=Math.sin(a);
    for(let j=0;j<P.count;j++){
      const u=P.getX(j)*w,v=P.getZ(j)*d;
      const l=N.getX(j)/w,m=N.getY(j)/h,n=N.getZ(j)/d,len=Math.hypot(l,m,n);
      const damp=.78+.22*P.getY(j);
      b.v(x+cos*u-sin*v,y+P.getY(j)*h,z+cos*v+sin*u,
        (cos*l-sin*n)/len,m/len,(cos*n+sin*l)/len,(u+.73*v)*.88,(P.getY(j)+.37*v)*.83,col[0]*damp,col[1]*damp,col[2]*damp);
    }
    if(g.index)for(const i of g.index.array)b.tri(k+i);
    else for(let i=0;i<P.count;i++)b.tri(k+i);
  }
  return {...env,flat,face,wall,blob};
}
// Round the exposed edge, compress the underside and darken the wet
// stone at the waterline. The scale and lean change along each run.
const stone=new T.SphereGeometry(1,7,4);
const vertices=stone.attributes.position;
for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
  const k=1+.09*Math.cos(x*7+z*4+y*12);
  vertices.setXYZ(i,x*k+.08*y,.81*y+.14*x-.08*z,z*k-.065*y);
}
stone.computeVertexNormals();
const sand=['#b9a083','#b29d84','#c8ad8a','#d6c09f'];
function shore(e,i){
  const {walls,ground,flat,wall,face,blob}=e,p=huoliPools[i],edge=decks[i],level=levels[i],h=level+.31;
  flat(p,level,'#ffffff','huoliWater');
  const lip=offset(p,()=>.32);
  for(const [j,a] of p.entries()){
    const k=(j+1)%p.length,b=p[k],A=edge[j],B=edge[k];
    wall(b,a,h,h,level-.09,'#3e8ca4');
    const axis=Math.atan2(a[1]-b[1],b[0]-a[0]);
    e.box('white',(a[0]+b[0])*.5,h-.068,(a[1]+b[1])*.5,dist(a,b)+.015,.068,.109,'#7b8283',axis);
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
      const r=Math.sin(l*2.18+j*1.74),s=Math.sin(l*4.347+j*1.164);
      if(Math.sin(.33*l+j)>.16||r<-.78)blob(q[0],level+.083,q[1],1.14+.36*r,.34+.17*s,.51+.17*r,
        sand[(l+3*j)%4],Math.atan2(b[1]-a[1],b[0]-a[0])+.24*s);
    }
    if(start)walls.push([...start,...b]);
  }
}

function crossing(e){
  const {wall,face,ground,box,cyl,blob,walls}=e;
  const fixture=bridgeFittings(e);
  const iron='#3c3631',cream='#ebdfc8';
  for(const [i,p] of spans.entries()){
    const h=spanHeights(i,ground);
    fixture.deck(p,h,i>=2&&i<=6);
    for(const [u,v] of [[0,3],[1,2]]){
      const a=p[u],b=p[v];
      if(u===0)wall(b,a,h[v],h[u],Math.min(h[u],h[v],ground(...a),ground(...b))-.28,'#8e7968');
      else wall(a,b,h[u],h[v],Math.min(h[u],h[v],ground(...a),ground(...b))-.28,'#8e7968');
      const inner=(k,t)=>mix(p[k],p[k^1],t);
      face([a,b,inner(v,.048),inner(u,.048)],
        [h[u]+.018,h[v]+.018,h[v]+.018,h[u]+.018],cream);
      if(!i&&u===0)wall(p[0],p[1],h[0],h[1],Math.min(h[0],h[1])-.4,'#938770');
      if(u===0&&i===spans.length-1)wall(p[2],p[3],h[2],h[3],Math.min(h[2],h[3])-.4,'#938770');
      // Thin double uprights over the central span, stone returns with
      // small planted urns on the approaches. Rails stay on the wall line.
      walls.push([...a,...b]);
      const chain=i>=2&&i<=6;
      const n=Math.ceil(dist(a,b)/(chain?2.19:2.8));
      const yaw=Math.atan2(a[1]-b[1],b[0]-a[0]);
      for(let j=0;j<=n;j++){
        const [x,z]=mix(a,b,j/n);
        const pier=h[u]+(h[v]-h[u])*j/n;
        if(j<n||i===spans.length-1){
          if(chain&&(i!==2||j)){
            fixture.standard(x,z,pier,yaw,u===0?1:-1,j);
            for(const d of [-.054,.054])
              box('metal',x+d*Math.cos(yaw),pier,z-d*Math.sin(yaw),.029,1.035,.039,iron,yaw);
            box('metal',x,pier+1.02,z,.14,.032,.055,iron,yaw);
            box('metal',x,pier,z,.17,.045,.14,iron,yaw);
          }else{
            box('plain',x,pier,z,.29,1.02,.29,'#c4ac8d',yaw);
            box('plain',x,pier+.988,z,.35,.062,.35,cream,yaw);
            box('plain',x,pier,z,.35,.095,.35,'#a18772',yaw);
            fixture.marker(x,z,pier,yaw,u===0?1:-1);
            if(!j&&[1,2,7,8].includes(i)){
              cyl('plain',x,pier+1.05,z,.119,.171,'#a56743',10,.167);
              cyl('plain',x,pier+1.19,z,.182,.048,'#bc8458',10);
              shoots(e,x,pier+1.269,z,.45,2*i+u,12);
              for(let f=0;f<9;f++){
                const t=f*2.4;
                blob(x+.12*Math.cos(t),pier+1.32+.044*Math.sin(f),z+.12*Math.sin(t),
                  .136,.082,.069,f%2?'#55763a':'#344d26',t);
              }
            }
          }
        }
        if(j===n)break;
        const steps=chain?6:1,d=dist(a,b)/(steps*n);
        for(let k=0;k<steps;k++){
          const [x,z]=mix(a,b,(j+(k+.5)/steps)/n);
          const y=t=>pier+(h[v]-h[u])*t/(steps*n)+.968-(chain?.174:0)*Math.sin(Math.PI*t/steps);
          const y0=y(k),y1=y(k+1);
          if(chain){
            const at=t=>mix(a,b,(j+t/steps)/n);
            for(const c of [0,-.279,-.558])
              fixture.chain(at(k),at(k+1),c,y0,y1,k*d*9,(k+1)*d*9);
            continue;
          }
          const gauge=.038;
          for(const off of [0,-.344,-.71])
            box('metal',x,(y0+y1-gauge)/2+off,z,
              Math.hypot(d,y1-y0)+.003,gauge,gauge,iron,yaw,0,Math.atan2(y1-y0,d));
        }
      }
    }

  }
  fixture.bake();
  crossingGardens(e,spans);
}

// Keep the stone shelves anchored to the west basin even if its level changes.
const figures=[[-10,-715.3,.41,1.04],[-5.5,-716.3,.54,.74]];
export function makeHuoliLake(env){
  env.mats.huoliWater??=gardenWater(env.tops,[...beds,...figures.map(([x,z,,s])=>[x,z,s*2.22])]);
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
      const [u,v]=mix(q,beds[j],.218);
      shoots(e,u,h+.03,v,.718+.16*Math.cos(i*7.6),i,9);
    }
  }
  // Low, weathered stone connects both shelves back to the bank.
  for(const [x,z,w,h,d,a,t] of [
    [-12.2,-715.72,1.72,.56,1.25,-.4,1],[-10.3,-717.75,2.55,.59,1.69,-.1,2],
    [-8.14,-717.37,2.18,.53,1.68,.26,1],[-6.76,-715.88,1.29,.48,.89,.03,3],
    [-5.73,-718.65,2.28,.57,1.85,-.18,0],[-4.21,-716.96,1.43,.41,.86,.14,1]
  ])e.blob(x,levels[0]+.09,z,w,h,d,sand[t],a);
  const carving=poolBank(e,figures,levels[0]);
  for(const f of figures)elephant({...e,buf:(m,x,z)=>carving.batch(x,z)},...f,levels[0]+.45);
  carving.bake();
  return huoliPlants();
}
