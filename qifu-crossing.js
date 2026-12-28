// 祈福大道 where 青怡六街 meets 绿怡十一街. Distances on the two
// one-way carriageways follow their own surveyed polylines.
import {paintRect} from './road-markings.js';

const north=-278.2,south=-206;
const slots=[];
function row(x,z,n,s){
  for(let i=0;i<n;i++)slots.push([x,z+29*i,s]);
}
// Coordinates in the parking survey are decimetres. Refit the three
// rows around the opening. Leave a through walk behind both islands.
for(const [x,a] of [[-1628,-123],[-1470,124],[-1377,-124]]){
  row(x,-2768,8,a);
  row(x===-1470?-1460:x,-2250,7,a);
}
row(-1635,-2385,3,-151);

export function qifuCrossingPlan(data,graded){
  const [a,b]=data.roads?.slice(7,9)??[];
  if(data.qifuTurn||a?.[1]!==7.6||b?.[4]!=='祈福大道'||b[1]!==10.6||
    data.roads[78]?.[5]?.join()!=='-2795,-2429,-1538,-2434,-1293,-2443'||
    data.roads[594]?.[4]!=='绿怡十一街'||!data.bays||!data.items)return data;
  const bay=data.bays.find(t=>t.join()==='-1674,-2463,262');
  const cars=[],moves=new Map(),tips=[];
  for(const t of data.items){
    const [x,z,k]=t;
    if(x< -1680||x> -1340||z< -2782||z> -2060)continue;
    if(k===4){
      if([-1632,-1476,-1372].includes(x)||x===-1566&&z===-2626)cars.push(t);
      if(x===-1674&&z===-2463)moves.set(t,[-1673,-2579,4,0]);
      continue;
    }
    // Reuse the canopy and plant the displaced verge shrubs around
    // the islands, in their original instance slots.
    if(k===1&&x>=-1444&&x<=-1406){
      if(z===-2530||z===-2380||z===-2305)tips.push(t);
      else moves.set(t,[x===-1444?-1428:-1413,z,...t.slice(2)]);
    }
    if(k===0&&x<=-1592&&x>=-1602){
      const X=z< -2430?-1591:-1588;
      moves.set(t,z===-2519?[-1665,-2639,...t.slice(2)]:[X,z,...t.slice(2)]);
    }
    if(k===0&&x===-1665&&z===-2348)moves.set(t,[-1668,-2409,...t.slice(2)]);
    if(k===2&&x< -1570){
      if(z>=-2550&&z<=-2260)tips.push(t);
      else moves.set(t,[-1589,z,...t.slice(2)]);
    }
    if(k===3&&x===-1494&&z===-2398)moves.set(t,[-1487,-2355,3,t[3]]);
    if(k===3&&x===-1351&&z===-2305)moves.set(t,[-1358,-2337,3,t[3]]);
  }
  if(!bay||cars.length!==slots.length)return data;
  // Reuse the nearest available member of each row first.
  const remaining=cars.slice();
  for(const [x,z,s] of slots){
    const cost=([X,Z])=>Math.abs(x-X)*3+Math.abs(z-Z);
    const car=remaining.reduce((a,b)=>cost(a)<=cost(b)?a:b);
    remaining.splice(remaining.indexOf(car),1);
    moves.set(car,[x,z,4,s]);
  }
  let palm=0,shrub=0;
  for(const t of tips){
    if(t[2]===1){
      const i=palm++;
      moves.set(t,[[-1456,-1424,-1392][i%3],i<3?-2534:-2335,...t.slice(2)]);
    }else{
      const i=shrub++;
      moves.set(t,[-1468+28*(i%4),i<4?-2523:-2348,...t.slice(2)]);
    }
  }
  const qifuTurn=[-1673,-2579,0];
  graded.add(qifuTurn);
  return {...data,qifuTurn,items:data.items.map(t=>moves.get(t)??t),
    bays:data.bays.map(t=>t===bay?qifuTurn:t)};
}

export function crossingCut(x,z,i){
  if(z<north||z>south)return false;
  return i===7||i===8&&x< -130||i===78&&x> -168;
}

export function crossingLift(x,z){
  if(x< -168||x> -133||z<north||z>south)return 0;
  const west=z< -243.4?-153.8+(z+243.4)*1.2/332.3:-153.8+(z+243.4)*6.5/284.2;
  if(Math.abs(x-west)<3.8||x>=-134.7+(z+276.5)*.2/63.1)return 0;
  if(Math.abs(z+243.4+Math.max(0,x+153.8)*.9/24.5)<2.75)return 0;
  if(x< -166&&z< -255||x< -166&&z> -227)return 0;
  return .108;
}

// The portable rails mark the west end of the yellow crossing.
// On the live road, project every stripe onto the road triangles.
const crossZ=-229.57,paint='#dca338';
export function crossingMarks(r,surface,{lin,buf}){
  const b=buf('plain',-153,crossZ),col=lin(paint).map(v=>v*32768);
  const d=r.L[1]+(crossZ-r.p[1][1])*Math.hypot(1,6.5/284.2);
  for(let i=-4;i<=4;i++){
    const j=b.nv,t=.828*i;
    paintRect(b,surface,d-1.18,d+1.18,t-.21,t+.21);
    for(let k=j;k<b.nv;k++)b.C.set(col,k*4);
  }
}

const up=[0,1,0],white='#e8e6d9',black='#2d3034',yellow='#f2b329';
function paving({ground,buf,lin}){
  const pos=(x,z,h)=>[x,ground(x,z)+h,z];
  const slab=(m,x,X,z,Z,h,c)=>{
    const p=[pos(x,z,h),pos(x,Z,h),pos(X,Z,h),pos(X,z,h)];
    buf(m,x,z).quad(...p,up,p.map(([x,,z])=>[x*.21,z*.21]),c);
  };
  for(let z=north;z<south;){
    const Z=Math.min(z+1.1,south,...[-255,-227].filter(t=>t>z));
    const start=z>=-255&&z< -227?-168:-166;
    for(let x=start;x< -134;x+=1.12){
      const edge=Math.min(1,(x+168)*.3);
      const t=(.73+.14*edge)+.018*Math.sin(12*x+z);
      slab('lane',x,Math.min(-134,x+1.12),z,Z,.108,[t,t*.993,t*.969]);
    }
    z=Z;
  }
  const colour=lin(paint);
  for(const [x,n] of [[-165.44,10],[-149.39,8]]){
    for(let i=0;i<n;i++){
      const X=x+.828*i;
      slab('plain',X-.21,X+.21,crossZ-1.18,crossZ+1.18,.119,colour);
    }
  }
}

function island(W,north){
  const {ground,buf,solid,box,cyl,lin}=W;
  const x=-142.26,z=north?-253.48:-233.97,w=14.48,d=4.32,r=1.79;
  // A continuous kerb around a rounded bed. The perimeter colour comes
  // from the low, burgundy band below the short bright green hedge.
  const edge=[];
  for(let i=0;i<4;i++){
    const X=x+(i===0||i===3?1:-1)*(w/2-r),Z=z+(i<2?1:-1)*(d/2-r);
    for(let j=0;j<=8;j++){
      const a=(i+j/8)*Math.PI/2;
      edge.push([X+r*Math.cos(a),Z+r*Math.sin(a)]);
    }
  }
  function v([X,Z],h,s=1,t=s){
    const a=x+(X-x)*s,b=z+(Z-z)*t;
    return [a,ground(a,b)+h,b];
  }
  const face=(m,p,n,col)=>buf(m,x,z).quad(...p,n,p.map(([a,y,b])=>[a*.71,(b+y)*.79]),lin(col));
  for(let i=0;i<edge.length;i++){
    const a=edge[i],b=edge[(i+1)%edge.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const n=[dz/l,0,-dx/l];
    face('plain',[v(a,.042),v(a,.244),v(b,.244),v(b,.042)],n,'#a89367');
    face('plain',[v(a,.244),v(a,.244,.969,.923),v(b,.244,.969,.923),v(b,.244)],up,'#dac699');
    face('hedge',[v(a,.219,.969,.923),v(a,.469,.969,.923),v(b,.469,.969,.923),v(b,.219,.969,.923)],n,'#b44d6a');
    face('hedge',[v(a,.469,.969,.923),v(a,.469,.69,.57),v(b,.469,.69,.57),v(b,.469,.969,.923)],up,'#b25575');
  }
  for(let i=0;i<12;i++){
    const X=x+(i-5.5)*.95;
    box('hedge',X,ground(X,z)+.19,z,.96,.65+.04*Math.cos(i),2.64,'#bed374');
  }
  solid(x,z,w-1.5,d);
  solid(x,z,w,d-1.55);
  const X=-136.41,Z=z+(north?.64:-.64),h=ground(X,Z);
  for(let i=0;i<7;i++)cyl('metal',X,h+.13+i*.31,Z,.061,.31,i%2?white:'#a53830',9);
  cyl('metal',X,h+2.3,Z,.052,2.41,white,9);
  box('metal',X,h+1.53,Z,.165,.28,.19,'#a9aaa3');
}

function barriers({ground,cyl,box,beam,V,solid}){
  function post(x,z){
    const h=ground(x,z)+.109;
    box('plain',x,h,z,.405,.084,.402,black);
    for(let i=0;i<5;i++)cyl('metal',x,h+.084+i*.16,z,.067,.16,i%2?yellow:black,10);
    for(const s of [-1,1])box('plain',x+s*.119,h+.085,z,.06,.009,.39,yellow);
    solid(x,z,.407,.407);
    return [x,h+.764,z];
  }
  const points=[post(-167.5,-239.98),post(-167.5,-235.71),post(-167.5,-231.27),post(-162.48,-231.27),post(-159.01,-231.27)];
  for(let i=1;i<points.length;i++){
    const [x,y,z]=points[i-1],[X,Y,Z]=points[i];
    const q=t=>V(x+(X-x)*t,y+(Y-y)*t-.73*t*(1-t),z+(Z-z)*t);
    for(let j=0;j<18;j++)beam('plain',q(j/18),q((j+1)/18),.022,.022,j%2?white:'#b64536');
  }
  for(const x of [-164.22,-159.83]){
    const z=-228.03,h=ground(x,z)+.109;
    for(const s of [-1,1]){
      box('metal',x+.953*s,h,z,.068,.048,.584,black);
      cyl('metal',x+.953*s,h,z,.028,1.04,black);
    }
    for(const dy of [.28,.99])for(let i=0;i<9;i++)
      box('metal',x+(i-4)*.212,h+dy,z,.213,.055,.06,i%2?yellow:black);
    for(let i=-3;i<4;i++)cyl('metal',x+i*.244,h+.28,z,.014,.73,i%2?black:yellow);
    solid(x,z,1.98,.211);
  }
}

// Paired covers at the gate, the circular lid by the portable rail,
// and the transverse inlets just beyond the red and white poles.
function groundDetails(W){
  const {buf,ground,box,drawDrain}=W;
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  for(const [x,z,h] of [[-164.46,-249.74,.118],[-161.92,-250.27,.118],
    [-160.11,-232.06,.118],[-148.31,-245.11,.142],[-144.63,-245.89,.142]]){
    const q=(a,b)=>p(x+a*.45,z+b*.45,h);
    buf('laneIron',x,z).quad(q(-1,-1),q(-1,1),q(1,1),q(1,-1),up,
      [[0,0],[0,1],[1,1],[1,0]],[.86,.87,.88]);
  }
  for(const [x,z] of [[-136.28,-251.1],[-135.12,-235.8],[-148.86,-236.02],[-161.15,-247.08]])
    drawDrain(buf('kerb',x,z),(u,v)=>p(x+v-.315,z+u,.12));
  for(const [X,Z,k] of W.D.items){
    if(k!==0||X< -1675||X> -1578||Z<north*10||Z>south*10)continue;
    const x=X/10,z=Z/10,y=ground(x,z);
    // Exclude the trees immediately west of the paved edge.
    if(x< -166&&(z< -255||z> -227))continue;
    box('plain',x,y+.071,z,1.21,.068,1.28,'#534c36');
    for(const side of [-1,1]){
      box('plain',x+.589*side,y+.084,z,.086,.098,1.32,'#acaa99');
      box('plain',x,y+.084,z+.618*side,1.13,.098,.085,'#bbb8a8');
    }
  }
}

export function qifuCrossing(W){
  if(!W.D.qifuTurn)return;
  paving(W);
  for(const end of [true,false])island(W,end);
  barriers(W);
  groundDetails(W);
}
