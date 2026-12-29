// 祈福大道 where 青怡六街 meets 绿怡十一街. Distances on the two
// one-way carriageways follow their own surveyed polylines.
import {paintRect} from './road-markings.js';

const north=-278.2,south=-206,walk=-269.35;
const slots=[];
function row(x,z,n,s){
  for(let i=0;i<n;i++)slots.push([x,z+29*i,s]);
}
// Coordinates in the parking survey are decimetres. Refit the three
// rows around the opening. Leave a through walk behind both islands.
for(const [x,a] of [[-1628,-123],[-1470,124],[-1377,-124]]){
  row(x,-2768,1,a);
  row(x===-1470?-1460:x,-2250,7,a);
}
row(-1635,-2385,3,-151);
// At the north walk cars stand on two sides of the palm bed and
// against the west end of the low island. Its east side is open.
row(-1469,-2650,2,134);
slots.push([-1628,-2737,-123],[-1628,-2626,-144]);

export function qifuCrossingPlan(data,graded){
  const [a,b]=data.roads?.slice(7,9)??[];
  if(data.qifuTurn||a?.[1]!==7.6||b?.[4]!=='祈福大道'||b[1]!==10.6||
    data.roads[78]?.[5]?.join()!=='-2795,-2429,-1538,-2434,-1293,-2443'||
    data.roads[594]?.[4]!=='绿怡十一街'||!data.bays||!data.items)return data;
  const bay=data.bays.find(t=>t.join()==='-1674,-2463,262');
  const cars=[],moves=new Map(),tips=[];
  for(const t of data.items){
    const [x,z,k]=t;
    if(x===-1216&&z===-2695&&k===1)moves.set(t,[-1192,-2672,...t.slice(2)]);
    if(x===-1222&&z===-2707&&k===2)moves.set(t,[-1209,-2719,...t.slice(2)]);
    if(x< -1680||x> -1340||z< -2782||z> -2060)continue;
    if(k===4){
      if([-1632,-1476,-1372].includes(x)||x===-1566&&z===-2626)cars.push(t);
      if(x===-1674&&z===-2463)moves.set(t,[-1673,-2579,4,0]);
      continue;
    }
    // Reuse the canopy and plant the displaced verge shrubs around
    // the islands, in their original instance slots.
    if(k===1&&x>=-1444&&x<=-1406){
      if(z===-2680)moves.set(t,[x===-1444?-1456:-1391,-2731,...t.slice(2)]);
      else if(z===-2605)moves.set(t,[x===-1444?-1436:-1412,-2733,...t.slice(2)]);
      else if(z===-2530||z===-2380||z===-2305)tips.push(t);
      else moves.set(t,[x===-1444?-1428:-1413,z,...t.slice(2)]);
    }
    if(k===0&&x<=-1592&&x>=-1602){
      if(z<=-2560){
        // Recessed west wall, short stretch of railing and the two
        // shaded edges of the parking shoulder beside the crossing.
        const X=z< -2690?-1665:-1666;
        moves.set(t,[X,z< -2690?-2743:z< -2600?-2633:-2547,...t.slice(2)]);
        continue;
      }
      // Keep the paved space behind the cars free for reversing.
      const X=z< -2430?-1591:z< -2270?-1686:-1667;
      moves.set(t,z===-2519?[-1665,-2639,...t.slice(2)]:[X,z,...t.slice(2)]);
    }
    if(k===0&&x===-1665&&z===-2348)moves.set(t,[-1668,-2409,...t.slice(2)]);
    if(k===2&&x< -1570){
      if(z>=-2550&&z<=-2260)tips.push(t);
      else moves.set(t,[z< -2550?-1667:-1675,z,...t.slice(2)]);
    }
    if(k===3&&x===-1573&&z===-2076)moves.set(t,[-1664,z,3,t[3]]);
    if(k===3&&x===-1582&&z===-2716)moves.set(t,[-1585,-2769,3,t[3]]);
    if(k===3&&x===-1494&&z===-2398)moves.set(t,[-1487,-2355,3,t[3]]);
    if(k===3&&x===-1351&&z===-2305)moves.set(t,[-1358,-2337,3,t[3]]);
  }
  // Only replace this exact survey group. Seventeen consecutive
  // templates formerly occupied the northern crossing and its landings.
  const removed=17;
  if(!bay||cars.length!==slots.length+removed)return data;
  // Reuse the nearest available member of each row first.
  const remaining=cars.slice(removed);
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
      // The open apron north of the gate has no trees. Keep these
      // six palms in the double row beyond the south walk.
      moves.set(t,[i%2?-1413:-1428,-2265+Math.floor(i/2)*75,...t.slice(2)]);
    }else{
      const i=shrub++;
      moves.set(t,i<4?[-1426+i*20,-2640,...t.slice(2)]:[-1468+28*(i-4),-2348,...t.slice(2)]);
    }
  }
  const qifuTurn=[-1673,-2579,0];
  graded.add(qifuTurn);
  const omit=new Set(cars.slice(0,removed));
  // Keep the random colours of parked cars on every subsequent street.
  const qiBays=data.qiBays&&{...data.qiBays,paint:new Map(data.qiBays.paint)};
  if(qiBays)qiBays.paint.set(moves.get(cars[removed]),{samplePaint:removed});
  return {...data,qiBays,qifuTurn,items:data.items.filter(t=>!omit.has(t)).map(t=>moves.get(t)??t),
    bays:data.bays.map(t=>t===bay?qifuTurn:t)};
}

export function crossingCut(x,z,i){
  if(z<north||z>south)return false;
  return i===7||i===8&&(x< -130||Math.abs(z-walk)<3.2)||i===78&&x> -168;
}

export function crossingLift(x,z){
  if(z<north||z>south||x< -168)return 0;
  if(x> -133)return rampLift(x,z);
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
  const col=lin(paint).map(v=>v*32768);
  // Centre each stripe on the same world Z on both carriageways.
  // Project onto the actual road triangles, including the crown.
  const east=r.i===8,i=east?r.p.findIndex(([x,z])=>x===-129.4&&z===-276.5):1;
  if(i>0){
    const batch=buf('plain',r.p[i][0],walk);
    const t=(walk-r.p[i-1][1])/(r.p[i][1]-r.p[i-1][1]);
    const station=r.L[i-1]+t*(r.L[i]-r.L[i-1]);
    const n=east?6:4;
    for(let k=-n;k<=n;k++){
      const start=batch.nv,v=.828*k;
      paintRect(batch,surface,station-1.18,station+1.18,v-.21,v+.21);
      for(let j=start;j<batch.nv;j++)batch.C.set(col,j*4);
    }
  }
  if(east)return;
  const b=buf('plain',-153,crossZ);
  const d=r.L[1]+(crossZ-r.p[1][1])*Math.hypot(1,6.5/284.2);
  for(let i=-4;i<=4;i++){
    const j=b.nv,t=.828*i;
    paintRect(b,surface,d-1.18,d+1.18,t-.21,t+.21);
    for(let k=j;k<b.nv;k++)b.C.set(col,k*4);
  }
}

const up=[0,1,0],white='#e8e6d9',black='#2d3034',yellow='#f2b329';
// The northbound road ends at X ≈ −124.08. Meet the original
// paving at each end and the lower asphalt across the opening.
function rampLift(x,z){
  const d=Math.abs(z-walk);
  if(x< -124.08||x> -121.96||d>5.3)return 0;
  const edge=Math.min(1,Math.max(0,(d-1.27)/1.48));
  return .267-(1-edge)*(.111-(x+124.08)*.049);
}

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
  // The yellow walk spans both aprons and finishes between the
  // two planted noses. Fit the middle run between the road seams.
  for(const [x,n,pitch] of [[-158.03,10,-.828],[-149.77,19,.809]])for(let i=0;i<n;i++){
    const X=x+pitch*i;
    slab('plain',X-.21,X+.21,walk-1.18,walk+1.18,.119,colour);
  }
  const ramp=buf('pave',-123,walk);
  const point=(x,z)=>pos(x,z,rampLift(x,z));
  for(let j=0;j<20;j++){
    const a=walk+(j-10)*.52,b=a+.52;
    const x=-124.075,X=-121.97;
    ramp.quad(point(x,a),point(x,b),point(X,b),point(X,a),up,
      [[0,j*.49],[0,(j+1)*.49],[2,(j+1)*.49],[2,j*.49]],lin('#c5c5b8'));
  }
  for(const [x,n] of [[-165.44,10],[-149.39,8]]){
    for(let i=0;i<n;i++){
      const X=x+.828*i;
      slab('plain',X-.21,X+.21,crossZ-1.18,crossZ+1.18,.119,colour);
    }
  }
}

function island(W,bed){
  const {ground,buf,solid,box,cyl,lin}=W;
  const palm=bed===2;
  const [x,z,w,d,r]=[
    [-142.26,-233.97,14.48,4.32,1.79],
    [-139.52,-264.33,8.97,5.41,2.17],
    [-142.36,-273.15,11.22,3.11,1.51]
  ][bed];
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
  const blocks=bed===1?6:palm?9:12;
  for(let i=0;i<blocks;i++){
    const X=x+(i-(blocks-1)*.5)*.95;
    box('hedge',X,ground(X,z)+.19,z,.96,.65+.04*Math.cos(i),palm?1.95:2.64,palm?'#9d3d53':'#bed374');
  }
  solid(x,z,w-1.5,d);
  solid(x,z,w,d-1.55);
  if(palm){
    // Narrow back of the palm bed between the first angled parking spaces.
    for(let j=0;j<5;j++){
      const Z=-274.36-.85*j,y=ground(x,Z);
      box('plain',x,y+.046,Z,3.26,.196,.85,'#a89367');
      box('hedge',x,y+.227,Z,3.13,.315,.85,'#759844');
      box('hedge',x,y+.464,Z,2.57,.399,.85,'#9d3d53');
    }
    solid(x,-276.29,3.26,3.82);
    return;
  }
  if(!bed){
    // Narrow palm row down the middle of the south parking island.
    const X=-141.93;
    for(let i=0;i<22;i++){
      const Z=-227.5+i,y=ground(X,Z);
      box('plain',X,y+.046,Z,2.37,.198,1,'#ad9b78');
      box('hedge',X,y+.233,Z,2.26,.32,1,'#839f49');
      box('hedge',X,y+.514,Z,1.92,.337,1,'#b04566');
    }
    solid(X,-217,2.37,22);
  }
  const X=-136.41,Z=z+(bed?1.91:-.64),h=ground(X,Z);
  for(let i=0;i<7;i++)cyl('metal',X,h+.13+i*.31,Z,.061,.31,i%2?white:'#a53830',9);
  cyl('metal',X,h+2.3,Z,.052,2.41,white,9);
  box('metal',X,h+1.53,Z,.165,.28,.19,'#a9aaa3');
}

function barriers({ground,cyl,box,beam,V,solid},upper=false){
  function post(x,z){
    const h=ground(x,z)+.109;
    box('plain',x,h,z,.405,.084,.402,black);
    for(let i=0;i<5;i++)cyl('metal',x,h+.084+i*.16,z,.067,.16,i%2?yellow:black,10);
    for(const s of [-1,1])box('plain',x+s*.119,h+.085,z,.06,.009,.39,yellow);
    solid(x,z,.407,.407);
    return [x,h+.764,z];
  }
  const points=upper?[post(-165.46,-258.14),post(-161.85,-258.14),post(-159.18,-259.69),
    post(-159.18,-260.88),post(-159.18,-267.41)]:[post(-167.5,-239.98),post(-167.5,-235.71),post(-167.5,-231.27),post(-162.48,-231.03),post(-159.01,-231.03)];
  for(let i=1;i<points.length;i++){
    // Leave an opening between the portable posts for the covered bay.
    if(upper&&i===points.length-1)continue;
    const [x,y,z]=points[i-1],[X,Y,Z]=points[i];
    const q=t=>V(x+(X-x)*t,y+(Y-y)*t-.73*t*(1-t),z+(Z-z)*t);
    for(let j=0;j<18;j++)beam('plain',q(j/18),q((j+1)/18),.022,.022,j%2?white:'#b64536');
  }
  for(const x of [-164.22,-159.83]){
    const z=upper?-267.68:-228.03,h=ground(x,z)+.109;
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
  // Both lids are south of the east landing, on the carriageway.
  for(const [x,z,r] of [[-127.32,-266.81,.426],[-129.34,-264.55,.381]]){
    const q=(u,v)=>p(x+u*r,z+v*r,.162);
    buf('iron',x,z).quad(q(-1,-1),q(-1,1),q(1,1),q(1,-1),up,
      [[0,0],[0,1],[1,1],[1,0]],[.83,.83,.81]);
  }
  for(const [x,z] of [[-136.28,-261.29],[-135.12,-235.8],[-148.86,-236.02],[-161.15,-247.08]])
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
  for(const bed of [0,1,2])island(W,bed);
  barriers(W);
  barriers(W,true);
  groundDetails(W);
}
