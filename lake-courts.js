// 天湖居 and 倚湖湾. Pool contours estimated from the aerial, refined
// by street photographs of the terrace and low poolside pavilion.
import * as T from './lib/three.module.min.js';

const tau=2*Math.PI,white='#f5f2e7',iron='#394040',stone='#b8ad98';
function round(p){
  return p.flatMap(([x,z],i)=>{
    const [X,Z]=p[(i+1)%p.length];
    return [.22,.78].map(t=>[x+(X-x)*t,z+(Z-z)*t]);
  });
}
export const lakePools=[
  round(round([[1322,312],[1334,314],[1344,314],[1351,318],[1360,324],[1376,327],
    [1391,332],[1405,337],[1411,336],[1416,341],[1413,346],[1406,352],[1404,362],
    [1399,370],[1390,369],[1383,368],[1375,371],[1377,363],[1379,353],[1370,348],
    [1356,338],[1348,336],[1340,338],[1335,346],[1329,350],[1319,348],[1309,350],
    [1307,344],[1311,336],[1321,331],[1324,321]])),
  round(round([[660,805],[654,799],[647,796],[645,790],[647,784],[653,781],[659,782],
    [661,786],[661,793],[662,798],[673,806],[675,816],[674,824],[672,831],
    [667,842],[656,851],[648,852],[638,850],[635,844],[640,840],[647,836],
    [655,826],[660,817]]))
];
const levels=[18.62,19.82];
const frame=(x,z,a)=>(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)];
const club=frame(641.1,816.1,.339),lookout=frame(1370.7,357.2,.396);
const path=coords=>coords.map(([x,z])=>club(x,z));
const bow=t=>7.3+3.14*Math.sin(t*Math.PI);
export const lakeClub=path([[-8.3,-16.2],[6,-16.2],[7.3,-11.24],
  ...Array.from({length:10},(_,i)=>[bow((i+1)/10),-11.24+2.17*(i+1)]),
  [7.3,16.2],[-8.3,16.2]]);
const outline=(p,u,v,w,d)=>[p(u-w/2,v-d/2),p(u+w/2,v-d/2),p(u+w/2,v+d/2),p(u-w/2,v+d/2)];

const apron=outline(club,-.6,.4,18.4,36.6);
const play=frame(1355.85,352.075,.31),junior=outline(play,0,0,12,8);
const step=outline(lookout,-7.15,0,2.3,9.6);
const landing=outline(lookout,-10.15,8.1,2.86,2.4);

function on(r,x,z,extra=0){
  let hit=false;
  for(let j=r.length-1,i=0;i<r.length;j=i++){
    const [a,b]=r[j],[u,v]=r[i];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
    if(!extra)continue;
    const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if((x-a-t*dx)**2+(z-b-t*dz)**2<=extra*extra)return true;
  }
  return hit;
}

// Local 12 m terrain-grid strips [z,firstX,lastX,height]. Lower the
// submerged vertices at the steep north banks without moving adjacent
// tower foundations or the ring roads. Repeated calls are idempotent.
const cut=[
  [308,1322,1346,18],[320,1310,1346,18],[320,1358,1358,17.1],[332,1310,1358,18],
  [332,1370,1382,16.3],[332,1394,1394,17.6],[344,1310,1418,18],
  [356,1322,1406,18],[368,1346,1406,18],[380,1370,1394,17.6],
  [776,650,662,19.2],[788,638,650,19.2],[788,662,662,18.3],
  [800,638,662,19.2],[800,674,674,18.1],[812,638,662,19.2],
  [812,674,674,18.2],[824,638,662,19.2],[824,674,674,18.6],
  [836,638,674,19.2],[848,638,662,19.2],[860,638,662,18.4]
];
export function lakeBasin({H,nx,nz,step},box){
  if(step!==12)return;
  for(const [z,left,right,h] of cut){
    const j=(z-box[2])/step;
    if(j<0||j>=nz||!Number.isInteger(j))continue;
    for(let x=left;x<=right;x+=step){
      const i=(x-box[0])/step;
      if(i>=0&&i<nx&&Number.isInteger(i))H[j*nx+i]=h;
    }
  }
}

// Offset mitres carry the inside and outside coping rings continuously
// through both convex and concave bends in the shore.
function normals(r){
  const edges=r.map(([x,z],i)=>{
    const [X,Z]=r[(i+1)%r.length],len=Math.hypot(X-x,Z-z);
    return [(Z-z)/len,(x-X)/len];
  });
  return r.map(([x,z],i)=>{
    const [u,v]=edges[i],[a,b]=edges[(i+r.length-1)%r.length],w=1+u*a+v*b;
    return d=>[x+(a+u)*d/w,z+(b+v)*d/w];
  });
}
const rims=lakePools.map(normals);

function helpers(env){
  const {buf,lin,box,walls}=env;
  const pt=([x,z],y)=>[x,y,z];
  function tile(p,y,c,m='pave',scale=.4){
    const pts=p.map(q=>pt(q,y));
    buf(m,...p[0]).quad(...pts,[0,1,0],p.map(([x,z])=>[x*scale,z*scale]),lin(c));
  }
  function solid(r,y,c,m='pave'){
    const b=buf(m,...r[0]),k=b.nv;
    for(const [x,z] of r)b.v(x,y,z,0,1,0,x*.35,z*.35,...lin(c));
    for(const t of T.ShapeUtils.triangulateShape(r.map(q=>new T.Vector2(...q)),[]))b.tri(...t.map(i=>i+k));
  }
  function bar(p,q,y,w,h,c=iron,m='metal',Y=y){
    const dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dx,dz);
    box(m,(p[0]+q[0])/2,(y+Y-h)/2,(p[1]+q[1])/2,Math.hypot(d,Y-y)+.01,h,w,c,
      Math.atan2(-dz,dx),0,Math.atan2(Y-y,d));
  }
  const wall=(p,q)=>walls.push([...p,...q]);
  function railing(p,q,y,n){
    const point=t=>[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])];
    wall(p,q);
    for(let j=0;j<=n;j++){
      const [x,z]=point(j/n);
      box('white',x,y,z,.36,1.09,.36,stone);
      box('white',x,y+1.09,z,.46,.085,.46,white);
      if(!j)continue;
      const a=point((j-1)/n),b=point(j/n);
      for(const h of [.16,.93,1.04])bar(a,b,y+h,.06,.061);
      const u=point((j-.82)/n),v=point((j-.18)/n),mid=point((j-.5)/n);
      for(const d of [u,v]){
        bar(d,mid,y+.54,.035,.036,iron,'metal',y+.91);
        bar(d,mid,y+.54,.035,.036,iron,'metal',y+.17);
      }
    }
  }
  return {...env,tile,solid,bar,wall,railing};
}

const decks=rims.map(p=>p.map(f=>f(2.28)));
const plaza=outline(lookout,-6.9,0,29.8,13.8);
const flags=[plaza,apron];
const region=(x,z)=>x>1295&&x<1427&&z>301&&z<382?0:
  x>609&&x<695&&z>771&&z<863?1:-1;
const shore=(i,x,z,m)=>on(decks[i],x,z,m)||on(flags[i],x,z,m);
const approach=outline(club,-16.65,0,13.7,6);

const planting=[];
for(const [i,r] of decks.entries()){
  for(let j=0;j<r.length;j+=2){
    const [x,z]=rims[i][j](3.65+.31*Math.sin(j)),palm=j%8===2;
    if(on(landing,x,z,.86)||shore(i,x,z,.83)||on(approach,x,z,1)||on(junior,x,z,2)||on(step,x,z,2))continue;
    if(i===1&&x<632&&z<838)continue;
    if(palm)planting.push({x,z,k:1,s:.86+.16*Math.cos(j*3)});
    const c=j%10?[1.16,1.32,.74]:[1.98,.89,.67];
    for(const dx of [-.57,.23,1.1]){
      if(!shore(i,x+dx,z,.54))planting.push({x:x+dx,z,k:2,s:.71,c});
    }
  }
}
for(const [x,z] of [[1346,344],[1350,344],[1354,345],[1343,361],[1363,366],[1366,366],
  [1371,368],[629,837],[629,789],[671,842],[678,829]]){
  if(!shore(region(x,z),x,z,.62))planting.push({x,z,k:1,s:1.02});
}
export const lakePlants=()=>planting;

export function lakeBlocked({x,z,k}){
  if(k>=3)return false;
  const i=region(x,z);
  return i>=0&&(shore(i,x,z,4.7)||(i===1?on(approach,x,z,1):on(junior,x,z,2.1)));
}

const walkY=i=>levels[i]+.34;
export function lakeLift(x,z,ground){
  const i=region(x,z);
  if(i<0)return 0;
  let y=walkY(i);
  if(i===0&&on(landing,x,z)){
    const d=(z-357.2)*Math.cos(.396)-(x-1370.7)*Math.sin(.396);
    y-=.138*Math.ceil((d-6.9)/.4);
  }else if(i===0&&on(step,x,z)){
    const d=(x-1370.7)*Math.sin(.396)-(z-357.2)*Math.cos(.396);
    y+=.19*Math.max(0,Math.min(18,Math.ceil((d+4.4)/.49)));
  }else if(i===1&&on(approach,x,z)){
    const u=(x-641.1)*Math.cos(.339)+(z-816.1)*Math.sin(.339);
    if(u< -13.31){
      const t=(-13.31-u)/10.19;
      y-=(1-t)*1.125+t*(y-ground(x,z)-.115);
    }else y-=.125*Math.max(0,Math.min(9,Math.ceil((-u-9.8)/.39)));
  }else if(!shore(i,x,z,0)){
    return i===0&&on(junior,x,z) ? .13 : 0;
  }
  return Math.max(0,y-ground(x,z));
}

function water(e,i){
  const {solid,bar,box,ground,tile,wall,cyl}=e;
  const y=levels[i],h=walkY(i),rim=rims[i],p=lakePools[i];
  solid(p,y,i?'#397fa3':'#5ba9bc','yueWater');
  for(let j=0;j<rim.length;j++){
    const a=rim[j],b=rim[(j+1)%rim.length];
    for(const [l,r,c] of [[0,.28,white],[.28,.41,'#72665b'],[.41,2.11,i?'#cfad9d':'#dacdb9'],[2.11,2.28,stone]])
      tile([a(l),a(r),b(r),b(l)],h,c);
    const P=a(0),Q=b(0),A=a(2.28),B=b(2.28);
    bar(P,Q,h-.19,.075,.38,stone,'plain');
    if(i||!on(plaza,...P))wall(P,Q);
    const bottom=Math.min(ground(...A),ground(...B))-.31;
    bar(A,B,(bottom+h-.02)/2,.115,h-bottom-.02,stone,'plain');
    if(i===1||on(plaza,...P,.7))continue;
    // Short chains hung from square stone posts, as on the pool walk.
    const d=Math.hypot(P[0]-Q[0],P[1]-Q[1]),n=Math.ceil(d/3.3);
    const pt=t=>[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t];
    for(let k=0;k<n;k++){
      const [x,z]=pt(k/n);
      box('plain',x,h,z,.23,.74,.23,stone);
      box('white',x,h+.74,z,.254,.082,.254,white);
      const H=t=>h+.68-.188*4*t*(1-t);
      for(let l=0;l<5;l++)bar(pt((k+l/5)/n),pt((k+(l+1)/5)/n),H(l/5),.028,.035,iron,'metal',H((l+1)/5));
    }
  }
  if(!i)for(const [x,z] of [[1330.7,332.6],[1394.2,355.2]]){
    for(let j=0;j<18;j++){
      const t=j*tau/18,u=x+4.05*Math.cos(t),v=z+4.05*Math.sin(t);
      cyl('metal',u,y-.04,v,.051,.195,stone,6,.034);
      bar([u,v],[x+4.05*Math.cos(t+tau/18),z+4.05*Math.sin(t+tau/18)],y+.04,.052,.056,stone);
    }
    cyl('metal',x,y,z,.124,.41,'#ac9974',8,.086);
  }
}

function terrace(e){
  const {box,bar,wall,cyl,solid,railing}=e,h=walkY(0),p=lookout,a=.396;
  const block=(x,y,z,w,t,d,c,m='plain')=>{
    const [X,Z]=p(x,z);
    box(m,X,h+y,Z,w,t,d,c,-a);
  };
  block(-6.9,-1.27,0,29.8,1.27,13.8,stone);
  solid(plaza,h+.016,'#dbc8aa');
  for(let j=0;j<6;j++)block(-10.15,-1.12,7.1+j*.4,2.86,1.12-.138*(j+1),.4,stone);
  block(.8,3.01,0,9.6,.42,9.6,white);
  for(const u of [-3.62,5.18])for(const v of [-4.36,4.36]){
    block(u,.01,v,.64,3,.64,stone);
    block(u,2.72,v,.815,.29,.815,white);
  }
  for(const [u,v,U,V] of [[-4,-4.8,5.6,-4.8],[5.6,-4.8,5.6,4.8],[5.6,4.8,-4,4.8]]){
    railing(p(u,v),p(U,V),h+3.43,4);
  }
  railing(p(7.7,-6.8),p(7.7,6.8),h+.02,6);
  railing(p(7.7,-6.8),p(-4,-6.8),h+.02,5);
  // An outside return stair reaches the accessible roof deck.
  for(let j=0;j<18;j++)block(-7.15,.016,4.155-.49*j,2.3,.19*(j+1)-.016,.49,stone);
  block(-6.18,3.05,-5.1,4.36,.38,1.42,white);
  for(const u of [-8.27,-6.03]){
    const A=p(u,4.39),B=p(u,-4.42);
    bar(A,B,h+1,.078,.081,iron,'metal',h+4.42);
    wall(A,B);
    for(let j=0;j<18;j++)block(u,.19*(j+1),4.155-.49*j,.043,1,.043,iron,'metal');
  }
  // Tianhu balcony, November 2013. The continuous dark mat sits inside
  // the rotated terrace even at its western end. See docs/lake-courts.md.
  const t=play,blue='#295287';
  solid(round(round(outline(t,0,0,11.4,7.6))),h+.035,'#42434b','plain');
  const [x,z]=t(-1,0);
  for(const u of [-.94,.94])for(const v of [-.94,.94]){
    const [X,Z]=t(u-1,v);
    cyl('metal',X,h,Z,.064,3.05,'#bc593c',7);
  }
  cyl('white',x,h+2.98,z,1.55,.55,'#b88767',8,.94);
  cyl('white',x,h+3.53,z,.94,.26,'#d3a780',8,.07);
  box('plain',x,h+1.16,z,2,.15,2,'#d99d39',-.31);
  for(const u of [-.94,.94])bar(t(-1.94,u),t(-.06,u),h+1.76,.114,.91,'#e3a741');
  bar(t(0,0),t(3.3,0),h+1.24,1.1,.135,'#c03d39','plain',h+.095);
  for(const d of [-1,1])bar(t(0,d*.53),t(3.3,d*.53),h+1.35,.107,.24,'#e75449','plain',h+.205);
  for(let j=0;j<6;j++){
    const [X,Z]=t(-2.12-.3*j,0);
    box('metal',X,h+.035,Z,.303,1.165-.174*j,1.21,blue,-.31);
  }
  for(const v of [-.57,.57]){
    for(const [u,y] of [[-2.12,1.2],[-3.62,.33]]){
      const [X,Z]=t(u,v);
      box('metal',X,h+y,Z,.065,.72,.065,blue,-.31);
    }
    bar(t(-2.12,v),t(-3.62,v),h+1.92,.07,.07,blue,'metal',h+1.05);
  }
  wall(t(-3.6,0),t(3,0));
}

function clubhouse(e){
  const {tops,box,bar,cyl,solid,wall,ground,buf,lin}=e,h=walkY(1),p=club;
  const block=(x,y,z,w,t,d,c,m='plain')=>{
    const [X,Z]=p(x,z);
    box(m,X,h+y,Z,w,t,d,c,-.339);
  };
  const roof='#8aaca1',glass='#426064';
  block(-.6,-3.2,.4,18.4,3.192,36.6,stone);
  solid(apron,h+.008,'#d8b2a2');
  solid(lakeClub,h+.024,'#edcdbc');
  // The two end volumes are linked by an open courtyard. The outer
  // crescent is a slatted pergola, rather than an opaque curved wall.
  for(const [u,v,w,d] of [[-4.8,-11.26,6.45,9.35],[1.36,-12.46,4.48,6.94],[0,12.51,14.2,7.2]]){
    const l=u-w/2,r=u+w/2,N=v-d/2,S=v+d/2;
    block(u,.02,v,w,6.93,d,white);
    block(u,6.95,v,w+.38,.21,d+.38,white);
    block(u,7.16,v,w-.38,.075,d-.38,roof);
    for(const sign of [-1,1]){
      for(const y of [.24,3.74]){
        const V=sign===1?S:N;
        block(u,y,V+sign*.028,w-.67,2.62,.06,glass,'metal');
        for(let j=0;j<=Math.round(w/1.25);j++){
          const x=l+.36+(w-.72)*j/Math.round(w/1.25);
          block(x,y,V+sign*.073,.066,2.62,.092,iron,'metal');
        }
        block(u,y+2.06,V+sign*.082,w-.6,.054,.09,iron,'metal');
        block(u,y+2.67,V+sign*.19,w-.52,.085,.412,stone);
        const X=sign===1?r:l;
        block(X+sign*.029,y,v,.06,2.62,d-.53,glass,'metal');
        for(let j=1;j<=6;j++)block(X+sign*.072,y,N+.29+(d-.58)*j/7,.081,2.62,.073,iron,'metal');
      }
      block(u,3.29,(sign===1?S:N)+sign*.13,w+.08,.13,.29,stone);
    }
    const q=outline(p,u,v,w,d);
    for(let j=0;j<4;j++)wall(q[j],q[(j+1)%4]);
  }
  const point=(t,offset=0)=>p(bow(t)-offset,-11.24+21.7*t);
  for(let j=0;j<=23;j++){
    const t=j/23;
    bar(point(t),point(t,3.3),6.84+h,.32,.39,white,'plain');
    if(j<23)for(const d of [0,3.3])bar(point(t,d),point((j+1)/23,d),h+6.79,.32,.46,white,'plain');
    if(j%5===0||j===23){
      const [x,z]=point(t,.19);
      cyl('white',x,h,z,.236,6.72,white,9);
      wall([x-.23,z],[x+.23,z]);
    }
  }
  for(let i=0;i<13;i++)block(-6.18,4.14,-6.67+i*1.25,3.7,.29,.245,white);
  for(const x of [-7.88,-4.51]){
    block(x,4.02,.83,.26,.35,15.9,white);
    for(let i=0;i<3;i++)block(x,.01,-5.7+i*6.53,.29,4.01,.29,white);
  }
  // Broad west stair to the road, planted court and south forecourt.
  for(let j=0;j<9;j++)block(-9.995-j*.39,-2.87,0,.39,2.87-.125*(j+1),6,'#d5b8a4');
  for(const v of [-3,3]){
    bar(p(-9.8,v),p(-13.31,v),h+.91,.085,.061,iron,'metal',h-.215);
    wall(p(-9.8,v),p(-13.31,v));
    for(let j=0;j<=9;j++)block(-9.8-.39*j,-.125*j,v,.055,.91,.055,iron,'metal');
  }
  const A=p(-13.31,0),start=h-1.125;
  for(let i=0;i<12;i++){
    const corner=(t,v)=>{
      const [x,z]=p(-13.31-10.19*t,v);
      return [x,start+(ground(x,z)+.115-start)*t,z];
    };
    const P=[corner(i/12,-3),corner((i+1)/12,-3),corner((i+1)/12,3),corner(i/12,3)];
    buf('pave',...A).quad(...P,[0,1,0],P.map(([x,,z])=>[x*.4,z*.4]),lin('#cc9985'));
  }
  tops.push({lakeClub:true,p:lakeClub,st:5,name:'',lo:h,top:h+7.235,floors:2});
}

export function makeLakeCourts(env){
  const e=helpers(env);
  env.mats.yueWater??=new T.MeshStandardMaterial({normalMap:env.waterMat?.normalMap??null,
    normalScale:new T.Vector2(.14,.14),roughness:.11,metalness:.14,vertexColors:true});
  water(e,0);water(e,1);terrace(e);clubhouse(e);
  return lakePlants();
}
