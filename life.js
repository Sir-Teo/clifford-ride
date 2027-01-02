import {fireLane,onFireWalk} from './fire-corners.js';
import {onFuyiArm} from './fuyi-corners.js';
import {shanLoopWalk,onShanLoop} from './shan-loop-walk.js';
import {outerRoad,outerWalk,onOuterWalk,fountainLane} from './outer-walk.js';
import {fuyiWalk,onFuyiWalk} from './fuyi-walk.js';
import {courtLink,linkPoint} from './court-link.js';
import {courtWalk,fixedSide,fittedLanes,sharedRows,streetRuns} from './court-walk.js';
import {lane498Walk,rowWalk,rowSide} from './lane498-walk.js';
import {bendWalk,advanceBend,gardenLane} from './bend-walk.js';
import {lakeWestApproach} from './lake-west-approach.js';
import {hujingWalk,onAvenueArm} from './hujing-walk.js';
import {westApproachWalk} from './west-approach-walk.js';
import {eastApproachWalk} from './east-approach-walk.js';
import {westWallWalk} from './west-wall-walk.js';
import {edgeWalk} from './edge-walk.js';
import {officeWalk} from './office-walk.js';
import {channelWalk} from './channel-walk.js';
import {luyiWestWalk} from './luyi-west-walk.js';
import {academyWalk} from './academy-footway.js';
import {northAvenueWalk} from './north-avenue-walk.js';
import {southAvenueWalk} from './south-avenue-walk.js';
import {hongfuWalk,eastboundWalk,hongfuApproach} from './hongfu-walk.js';
import {loopWalk} from './west-loop-walk.js';
import {fulinWalk} from './fulin-walk.js';
import {kerbShift,gardenWalk,hillWalk,northernWalk,fuxiangWalk,upperFuning,cquWalk,terraceWalk} from './funing-walk.js';
import {insideWalk,insidePoint} from './tianhu-footway.js';
import {movingRange} from './instance-view.js';
import {passageLayer} from './school-layers.js';
import {lakeFootway} from './lake-footways.js';
import {estateWalkers} from './estate-life.js';
import {whereIs} from './living-places.js';
import {placeOf,arrivalRank} from './living-plan.js';
import {campusWalkers,positionOnPath} from './campus-life.js';
import {eastWalk,shadeWalk,southRow} from './luyi-east-parking.js';
import {eastArmLane} from './qingyi-east.js';
import {onEntry,entryLane} from './qingyi-entry.js';
import {canReverse} from './road-direction.js';
// People on foot and electric scooters. Everyone is one shared figure, posed and coloured on the graphics card.
import * as T from './lib/three.module.min.js';
import {stationWalk,isTerminal} from './transport-site.js';
import {rng} from './world.js';
import {zebraLimit,pedestrianCrossings} from './pedestrian-crossings.js';
import {inJunction} from './fuhua-junction.js';
import {atRefuge,fuhuaWalk} from './fuhua-walk.js';
import {activities,actFrame,gaitOf,manner,regard,shuffle,wardrobe} from './folk-acts.js';
import {alignScooter,riderHelmets} from './scooter-rider.js';
import {scooterLamps} from './scooter-lamps.js';
import {scooterWheels} from './scooter-wheels.js';
import {courierBoxes,courier} from './courier-box.js';
import {passerBy} from './passer-by.js';
import {merge} from './models.js';
import {resident} from './residents.js';
const modelOf=id=>resident(id).model;
const PI=Math.PI,M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
// zones: 0 skin, 1 top, 2 trousers or skirt, 3 hair or helmet, 4 shoes, 5 long hair.  parts: 0 body, 1/2 legs, 3/4 arms
function figure(woman,compact){
  // All parts already have indices. Keep shared vertices through the
  // pose and depth shaders instead of expanding them once per triangle.
  const P=[],N=[],Z=[],K=[],indices=[];
  function add(g,z,part){
    const base=P.length/3;
    for(const i of g.index.array)indices.push(base+i);
    P.push(...g.attributes.position.array);
    N.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++){Z.push(z);K.push(part)}
  }
  const loft=(rows,z,part,n=12)=>{if(compact)n=Math.max(6,Math.round(n/2));const p=[],I=[];for(const[y,x,zz,a,b]of rows)for(let i=0;i<n;i++){const t=i/n*2*PI;p.push(x+Math.cos(t)*a,y,zz+Math.sin(t)*b)}for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;I.push(a,a+n,b,b,a+n,b+n)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();add(g,z,part)};
  // Keep the head silhouette. Millimetre-scale features and the
  // overlapping soles can use much smaller rings, including at startup.
  const orb=(x,y,z,a,b,c,zone,part,rx=0,cut=PI)=>{
    const small=a<.03,shoe=zone===4;
    const sides=compact?(small?5:8):(small?8:shoe?10:14);
    const rows=compact?(small||shoe?4:6):(small?4:shoe||cut<PI?6:10);
    const g=new T.SphereGeometry(1,sides,rows,0,2*PI,0,cut);
    g.applyMatrix4(M(x,y,z,rx,0,0,a,b,c));
    add(g,zone,part);
  };
  const w=woman?.92:1,hip=woman?.165:.155;
  loft([[1.515,0,-.01,.052,.052],[1.49,0,-.01,.09,.064],[1.45,0,-.008,.165*w,.085],[1.38,0,0,.185*w,.108],[1.27,0,.008,.168*w,.112],[1.13,0,.004,.142*w,.098],...(woman?[[1.02,0,0,.146,.1],[.99,0,0,.14,.09]]:[[1.0,0,0,hip+.004,.116],[.9,0,0,hip+.014,.124]])],1,0,16);
  loft([[.97,0,0,hip-.008,.108],[.9,0,0,hip-.004,.11],[.83,0,0,hip*.9,.1]],2,0,16);
  loft([[1.57,0,.004,.05,.052],[1.47,0,-.008,.058,.056]],0,0);
  orb(0,1.638,.012,.081,.112,.096,0,0);orb(0,1.63,.11,.013,.021,.014,0,0);for(const s of[-1,1]){orb(s*.03,1.653,.102,.0085,.005,.005,3,0);orb(s*.031,1.672,.1,.015,.0035,.006,3,0);orb(s*.082,1.635,.008,.012,.027,.018,0,0)}orb(0,1.594,.1,.021,.0045,.006,0,0);
  orb(0,1.655,-.002,.09,.114,.106,3,0,-.36,PI*.55);if(woman)loft([[1.72,0,-.045,.062,.05],[1.64,0,-.062,.087,.054],[1.5,0,-.084,.084,.038],[1.38,0,-.1,.055,.02]],5,0);
  if(woman)loft([[1.04,0,0,.15,.106],[.95,0,0,.172,.122],[.85,0,.008,.19,.16],[.6,0,.015,.215,.215]],2,0,18);
  for(const s of[-1,1]){const p=s<0?1:2,x=s*.082,leg=woman?0:2;loft([[.94,x,0,.086,.096],[.78,x,.004,.078,.084],[.6,x,.004,.062,.068],[.5,x,.002,.054,.06],[.36,x*.98,-.008,.052,.058],[.18,x*.97,-.004,.042,.046],[.07,x*.97,0,.044,.05]],leg,p);
    orb(x*.98,.045,.045,.044,.048,.122,4,p);orb(x*.98,.022,.045,.047,.022,.127,4,p);
    const a=s<0?3:4,X=s*.2*w;loft([[1.455,X*.86,-.005,.04,.045],[1.42,X,-.005,.053,.056],[1.3,X*1.06,-.005,.047,.05],[1.2,X*1.09,-.004,.046,.048]],1,a,10);loft([[1.24,X*1.08,-.004,.037,.038],[1.13,X*1.1,0,.034,.035],[1.0,X*1.12,.006,.032,.031],[.86,X*1.13,.012,.023,.02]],0,a,10);orb(X*1.13,.8,.018,.02,.062,.036,0,a)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('zone',new T.Float32BufferAttribute(Z,1));g.setAttribute('part',new T.Float32BufferAttribute(K,1));g.setIndex(indices);return g}
// Keep colouring tied to each figure’s fixed clothing attributes. The gait
// phase changes every step and would make skin and shoe colours flicker.
const HEAD=`attribute float zone,part;attribute vec4 iA;attribute vec3 iTop,iBot,iHair;uniform float life;varying vec3 vC;
void turn(inout vec3 p,inout vec3 n,float y,float a){float c=cos(a),s=sin(a);p.y-=y;p.yz=vec2(p.y*c+p.z*s,p.z*c-p.y*s);p.y+=y;n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s);}
void pose(inout vec3 p,inout vec3 n){float ph=iA.x,am=iA.y,sit=iA.z,el=iA.w,o=(part==2.||part==3.)?3.14159:0.;
 if(part>.5&&part<2.5){float a=mix(sin(ph+o)*.48*am,1.32,sit),k=mix(max(0.,cos(ph+o))*.72*am+.05,1.3,sit);turn(p,n,.5,-k*smoothstep(.57,.43,position.y));turn(p,n,.92,a*smoothstep(1.,.86,position.y));if(sit>.5)p.x*=1.35;}
 else if(part>2.5){float a=mix(sin(ph+o)*.42*am,.62,sit),b=mix(.22+.25*am+(part>3.5?el:0.),.5,sit);turn(p,n,1.17,b*smoothstep(1.24,1.1,position.y));turn(p,n,1.42,a);}
 else p.x+=sin(life*.9+ph)*.012*(1.-am)*smoothstep(.9,1.6,position.y)*(1.-sit);
 p.y+=abs(cos(ph))*.022*am;}
`,COL='vC=zone>4.5?vec3(.006,.0045,.004):zone<.5?vec3(.56,.33,.215)*(.82+.3*fract(dot(iTop,vec3(7.13,3.17,2.71)))):zone<1.5?iTop:zone<2.5?iBot:zone<3.5?iHair:(fract(dot(iBot,vec3(3.7,6.2,11.9)))<.5?vec3(.62):vec3(.03));';
const time={value:0};
function posed(){const m=new T.MeshStandardMaterial({roughness:.82,envMapIntensity:.7,side:T.DoubleSide}),d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  m.onBeforeCompile=s=>{s.uniforms.life=time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <beginnormal_vertex>','vec3 lp=position,objectNormal=normal;pose(lp,objectNormal);'+COL).replace('#include <begin_vertex>','vec3 transformed=lp;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>','diffuseColor.rgb=vC;')};
  m.customProgramCacheKey=()=>'walker-pose';
  d.onBeforeCompile=s=>{s.uniforms.life=time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <begin_vertex>','vec3 transformed=position,ln=vec3(0.,1.,0.);pose(transformed,ln);vC=ln;')};
  d.customProgramCacheKey=()=>'walker-pose-depth';
  return[m,d]}
export function scooterModel(compact=false){const b=(x,y,z)=>new T.BoxGeometry(x,y,z),c=(r,h,n=10)=>new T.CylinderGeometry(r,r,h,n),o=(n=14)=>new T.SphereGeometry(1,compact?8:n,compact?6:10),L=[],q=(g,m,k)=>L.push([g,m,k]);
  for(const z of[.62,-.56]){q(new T.TorusGeometry(.185,.05,compact?5:8,compact?14:22),M(0,.235,z,0,PI/2),'#131415');q(c(.13,.06,14),M(0,.235,z,0,0,PI/2),'#4c5053')}
  q(b(.3,.05,.5),M(0,.31,.12),'#1c1e1f');q(b(.32,.1,.46),M(0,.25,.12),'#fff');q(o(),M(0,.52,-.38,.12,0,0,.165,.2,.42),'#fff');q(o(),M(0,.78,-.22,.04,0,0,.15,.075,.38),'#17181a');
  q(o(),M(0,.62,.44,-.3,0,0,.2,.36,.09),'#fff');q(o(),M(0,.42,.62,0,0,0,.075,.1,.24),'#fff');q(c(.028,.62),M(0,.68,.5,-.25),'#2a2c2e');q(o(),M(0,.98,.42,0,0,0,.13,.1,.1),'#fff');q(o(10),M(0,.96,.51,0,0,0,.075,.055,.03),'#dfe6ff');
  q(c(.014,.62,8),M(0,1.03,.36,0,0,PI/2),'#26282a');for(const s of[-1,1]){q(c(.021,.12,8),M(s*.29,1.03,.36,0,0,PI/2),'#111');q(c(.006,.17,6),M(s*.2,1.12,.38,0,0,-s*.4),'#222');q(o(8),M(s*.24,1.2,.38,0,0,0,.05,.035,.012),'#1b1d1e')}
  q(b(.18,.05,.03),M(0,.6,-.79),'#c01616');q(b(.2,.13,.01),M(0,.44,-.8,.2),'#1f8a58');q(c(.012,.3,6),M(-.12,.15,.0,0,0,.5),'#333');return merge(L)}
const PAINT=['#e9e9e6','#1d1f21','#b3262b','#2f5f8f','#7fb8a8','#d9c9a8','#5a5d60','#e0a0a8'],TOP=['#e8e6e0','#24272b','#6f8fb0','#b7473c','#d8c48a','#4f6f57','#c98f9f','#8b8f94','#f2f0ea','#2f4468'],BOT=['#1d2126','#2c3a52','#4a4d50','#6d6250','#20262e','#8a8577'],SK=['#2a2e38','#7d3c46','#c9b89a','#3f5a6b','#1e2024'],HR=['#0b0a0a','#120d0b','#1b1310','#0b0a0a','#5c5a58'];
// Every active crowd row is rewritten in order each tick. Replace any
// pending prefix, including when several simulation ticks precede a draw.
function uploadPeople(attr,count){
  if(!count)return;
  const pending=attr.updateRanges[0];
  if(pending)pending.count=count*attr.itemSize;
  else attr.addUpdateRange(0,count*attr.itemSize);
  attr.needsUpdate=true;
}

function distanceSq(dx,dz){return dx*dx+dz*dz}

export function makeLife({S,touch,compact=false,camera,sunDirection,W,advance,dodge,surf,veh,blocked,clearFoot,scoot,lift=()=>0,gates=[],sites=new Map()}){
  const view=camera&&sunDirection?new T.Frustum():null;
  const projection=new T.Matrix4(),bounds=new T.Sphere();
  const junction=W.fuhuaJunction;
  const zebras=pedestrianCrossings(sites,W.at,junction);
  // Both one-way survey lines have their outer pavement on side +1.
  const walkSide=(r,x)=>{
    if(r.i===120)return 1; // Open concrete to the palm island on the other side.
    if(W.tunnel&&(r.i===11||r.i===568)&&x>310&&x<586)return 1;
    if((r.i===333||r.i===724)&&x>628&&x<711.5)return 1;
    return 0;
  };
  const r=rng(77),NP=touch?26:70,NS=touch?6:14,TOT=NP+NS,mx=new T.Matrix4(),q0=new T.Quaternion(),p0=new T.Vector3(),s0=new T.Vector3(),UP=new T.Vector3(0,1,0),kc=h=>{const k=new T.Color(h);return[k.r,k.g,k.b]};
  const campus=W.D?.academy?campusWalkers(W.ground,kc):[];
  const estate=estateWalkers(W.D,kc),locals=campus.concat(estate);
  const all=[];for(let i=0;i<TOT;i++){const rider=i>=NP,w=r()<.5?1:0,kid=!rider&&r()<.12;all.push({i,rider,w,s:kid?.66+r()*.12:w?.93+r()*.05:.98+r()*.07,chat:!rider&&i%7<2,top:kc(TOP[r()*TOP.length|0]),bot:kc((w?SK:BOT)[r()*(w?SK:BOT).length|0]),hair:kc(rider&&r()<.8?PAINT[r()*8|0]:HR[r()*HR.length|0]),sp:rider?4.6+r()*2.2:.95+r()*.5,side:r()<.5?1:-1,ph:r()*50,el:r()<.3?1.5:0,road:null});if(rider){
      const o=all[i];
      o.paint=new T.Color(PAINT[r()*8|0]);
      o.shell=new T.Color().fromArray(o.hair);
      o.hair=kc(HR[i%HR.length]);
    }
  }
  // Each person keeps the same rig through respawns. Size the fallback
  // buffers once per rig, including the fixed campus and estate groups.
  const capacity=[0,0];
  for(const o of all)capacity[o.w]++;
  for(const o of locals)capacity[o.w]++;
  const[mat,dep]=posed(),kinds=[0,1].map(w=>{const g=figure(w,compact),n=capacity[w],A=(k,z)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*z),z);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a},o={iA:A('iA',4),iTop:A('iTop',3),iBot:A('iBot',3),iHair:A('iHair',3)};const m=o.m=new T.InstancedMesh(g,mat,n);m.customDepthMaterial=dep;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;S.add(m);return o});
  // The initial selection includes long shadows. Trim each camera's
  // trailing off-screen instances independently, retaining the same slots.
  for(const k of kinds)movingRange(k.m,3);
  // Moving and parked scooters share a scan, but only moving instances
  // need brake and wheel attributes and a stable plate across draw slots.
  const body=scoot.scoot[0],geometry=new T.BufferGeometry(),moving=scoot.scootM.clone();
  for(const [key,attr] of Object.entries(body.attributes))geometry.setAttribute(key,attr);
  geometry.setIndex(body.index);
  moving.onBeforeCompile=scoot.scootM.onBeforeCompile;
  moving.customProgramCacheKey=scoot.scootM.customProgramCacheKey;
  const bikes=new T.InstancedMesh(geometry,moving,NS),helmets=riderHelmets(NS);
  bikes.name='Moving scooters';
  const setBrake=scooterLamps(bikes),spin=scooterWheels(bikes);
  const axles=bikes.userData.axles||{front:.62,rear:.56,frontLift:0,rearLift:0};
  const fleet=[bikes,helmets],angle=new T.Euler(),offset=new T.Vector3();
  const ground=W.ground||surf,head=new T.Vector3(0,1.64,.012);
  let folk=null,ids;
  if(scoot.trim){
    const trim=new T.InstancedMesh(scoot.trim.g.clone(),scoot.trim.m,NS);
    trim.name='Moving scooter trim';
    trim.instanceMatrix=bikes.instanceMatrix;
    ids=new T.InstancedBufferAttribute(new Float32Array(NS),1);
    trim.geometry.setAttribute('scooterID',ids);
    fleet.push(trim);
  }
  const boxes=courierBoxes(Math.ceil(NS/5)+1);
  boxes.mesh.castShadow=boxes.mesh.receiveShadow=true;
  boxes.mesh.frustumCulled=boxes.mesh.matrixAutoUpdate=false;
  boxes.mesh.count=0;S.add(boxes.mesh);
  for(const mesh of fleet){
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.frustumCulled=false;
    mesh.matrixAutoUpdate=false;
    mesh.count=0;
    S.add(mesh);
  }
  for(const k of kinds)k.m.matrixAutoUpdate=false;
  const perimeter=W.D?.estate?.[0]&&W.pts(W.D.estate[0]);
  const walk=q=>!q.ramp&&q.c>=2&&q.c<=9&&q.len>10,roll=q=>!q.ramp&&q.c>=3&&q.c<=7&&q.len>12,PT=[];
  const PT_GRID=new Map(),GATE_GRID=new Map();
  const addGrid=(grid,x,z,item)=>{
    const key=(Math.floor(x/64)*8192)+Math.floor(z/64);
    let bucket=grid.get(key);
    if(!bucket){bucket=[];grid.set(key,bucket)}
    bucket.push(item);
  };
  const queryGrid=(grid,x,z,radius,out)=>{
    out.length=0;
    const r2=radius*radius,gx0=Math.floor((x-radius)/64),gx1=Math.floor((x+radius)/64),gz0=Math.floor((z-radius)/64),gz1=Math.floor((z+radius)/64);
    for(let gx=gx0;gx<=gx1;gx++)for(let gz=gz0;gz<=gz1;gz++){
      const bucket=grid.get(gx*8192+gz);
      if(!bucket)continue;
      for(let i=0;i<bucket.length;i++){
        const a=bucket[i];
        if(distanceSq(a[0]-x,a[1]-z)<r2)out.push(a);
      }
    }
    return out;
  };
  // The survey extends into neighbouring parcels. Filter once, before
  // drawing nearby spawn locations from the shared pool.
  const _atTmp=[0,0,0,0];
  for(const q of W.roads)if(walk(q))for(let d=6;d<q.len-3;d+=14){
    const a=W.at(q,d,_atTmp),x=a[0],z=a[1];
    if(!blocked(x,z)&&(!perimeter||W.inside(perimeter,x,z))){
      const item=[x,z,q,d];
      PT.push(item);
      addGrid(PT_GRID,x,z,item);
    }
  }
  for(let i=0;i<gates.length;i++)addGrid(GATE_GRID,gates[i][0],gates[i][1],gates[i]);
  // Gate residents animate but their feet stay on the same static paving.
  // Cache only the nearby transforms, renewing them with the local set.
  const gateMatrices=[],neighbours=new Map();
  // Scooter candidates share the placement pool with pedestrians, but
  // only scooters can travel between the two reservoir barriers.
  // Split streets are entered at fitted kerbs, never at a vehicle node.
  const footRoute=q=>walk(q)&&!q.bankBarrier&&!streetRuns[q.i]&&q.i!==12&&q.i!==13&&!outerRoad(q.i)&&q.i!==648&&q.i!==455&&q.i!==649&&q.i!==224;
  let gs=[],near=[],nx=1e9,nz=1e9,first=true,tick=0;
  const tianhu=insideWalk(W.roads?.[687]);
  const shade=W.D?.equ&&southRow(W.roads);
  const terminal=isTerminal(W.D?.buildings?.[38]);
  const off=(q,o)=>o.rider?q.w*.3:q.s?q.w/2+1.25:q.c>7?Math.min(.5,q.w*.2):q.w/2-.5;
  const place=(o,x,z,min)=>{
    zebras.release(o);
    if(o.rider){o.travel=o.bank=o.braking=0;o.v=null}
    if(zebras.place(o,x,z,min,all))return true;
    for(let k=0;k<30;k++){
      const a=near[r()*near.length|0];
      if(!a)break;
      const [X,Z,road,d]=a;
      if(o.rider?!roll(road):road.bankBarrier||o.chat&&!road.s)continue;
      // Keep both stationary neighbours clear of the zebra landing.
      // Their centres straddle d by 52 cm and other walkers sidestep
      // within 70 cm. A pair here can pin the final step indefinitely.
      if(o.chat&&sites.get(road)?.some(mark=>Math.abs(mark-d)<1.5))continue;
      // One conversation to a spot, or two pairs stand inside one another.
      if(o.chat&&all.some(u=>u.chat&&u.i!==o.i&&u.i!==o.i+1&&u.r===road&&Math.abs(u.d-d)<4))continue;
      if(o.chat&&road.i===230&&d<756)continue;
      if(!o.rider&&(!onFuyiArm(road.i,d,o.side)||!onFireWalk(road.i,d)))continue;
      if(!o.rider&&(road.i===12||road.i===13)&&!onShanLoop(road.i,d,o.side))continue;
      if(!o.rider&&outerRoad(road.i)&&!onOuterWalk(road.i,d,o.side))continue;
      if(!o.rider&&(road.i===649||road.i===224)&&!onFuyiWalk(road.i,d))continue;
      const row=sharedRows[road.i];
      const runs=streetRuns[road.i];
      if(!o.rider&&runs&&!runs.some(([a,b])=>d>=a&&d<=b))continue;
      if(!o.rider&&row&&(d<row.start||d>row.end))continue;
      if(!o.rider&&!onAvenueArm(road.i,d,o.side))continue;
      if(!o.rider&&road.i===78&&d>115)continue;
      if(!o.rider&&W.tunnel&&road.i===188&&d<415)continue;
      if(Math.hypot(X-x,Z-z)<min)continue;
      if(junction&&!o.rider){
        if(inJunction(X,Z,1.35)||atRefuge(road.i,d,o.side))continue;
        o.side=walkSide(road,X)||o.side;
      }
      o.r=road;o.d=d;o.dir=o.rider&&!canReverse(road,d)?1:r()<.5?1:-1;o.x=null;o.out=0;
      return true;
    }
    o.r=null;
  };
  // swaps the plain figures for the detailed ones: everyone gets a person of the same build
  const recast=(o,w)=>{
    o.who=w;o.gait=gaitOf(w,'walk');o.wear=null;
    // Statures are ordinary ones for the age, give or take three per cent.
    o.S=w.stature/w.height*(.97+((o.i??0)*37%11)*.006);
    if(w.age>62&&o.sp&&!o.rider&&!o.slowed){o.sp*=.8;o.slowed=true}
  };
  const dress=P=>{
    folk=P;
    const ride=[false,true].map(f=>P.who.filter(w=>w.f===f&&w.fit));
    for(const w of P.who)for(const l of w.lod)movingRange(l.m,3);
    const A=[P.who.filter(w=>!w.f&&!w.kid),P.who.filter(w=>w.f),P.who.filter(w=>w.kid)];
    for(const o of all.concat(locals)){
      let L=o.s<.8&&A[2].length?A[2]:A[o.w];
      if(o.rider)L=ride[o.w].length?ride[o.w]:L;
      // An invented resident keeps the figure of their card.
      const own=o.path?.person?folk.who.find(w=>w.name===modelOf(o.path.person)):o.path?.cast&&folk.who.find(w=>w.id===o.path.cast);
      recast(o,own||L[(L.k=(L.k||0)+1)%L.length]);
    }
    for(const k of kinds)k.m.visible=false;
  };
  // One figure of the detailed crowd: its level, pose, look and clothes.
  const sky={rain:0,sun:0,morning:false,beat:0};
  function drawFolk(o,w,matrix,d2,lead,dx,dz){
    const l=folk.level(w,d2,touch),n=l.m.count;
    if(n>=l.iF.count)return false;
    l.m.instanceMatrix.array.set(matrix,16*n);
    const wear=o.wear?.who===w?o.wear:wardrobe(o,w),[g,t,b,m]=l.extra,f=o.frame,how=manner(o,w,time.value);
    const gaze=o.rider?0:regard(o,dx,dz,time.value,o.chat)+how[4];
    l.iF.setXYZW(n,f[0],f[1],f[2],o.rider?0:lead+gaze);
    g.setXYZW(n,wear.seed,o.voice,o.rider?0:o.tilt,wear.tone);
    t.setXYZW(n,wear.top[0],wear.top[1],wear.top[2],wear.top[3]);
    b.setXYZW(n,wear.low[0],wear.low[1],wear.low[2],wear.low[3]);
    m.setXYZW(n,how[0],how[1],how[2],how[3]);
    l.m.count=n+1;
    if(o.prop==='dog')folk.props.lead(matrix,o.gone||0,o.stepping?1:0);
    else if(o.prop&&d2<2500)folk.props.add(o.prop,w.f,matrix,f,wear.carry);
    return true;
  }
  // The grounds share draw calls, animated models and shadow casters
  // with the existing crowd, without entering the road traffic pool.
  // Detail follows the lens, which can be metres from the player.
  const eye=(a,b,x,z)=>camera?distanceSq(a-camera.position.x,b-camera.position.z)+(camera.position.y-p0.y-1.5)**2:distanceSq(a-x,b-z);
  function drawPerson(o,cnt,size,x,z,d2){
      // Behind the closed walls of the lower classroom only the lesson shows.
      if(notice.shut&&o.path?.area!=='lesson')return false;
      const K=kinds[o.w],c=cnt[o.w]++;
      if(folk){
        const f=o.frame=actFrame(o,o.who,time.value,o.am,sky);
        p0.y-=f[3]*size-(activities[o.act]?.sit&&o.path?.seat?o.path.seat-.47*size:0);
        return drawFolk(o,o.who,mx.compose(p0,q0,s0.setScalar(size)).elements,eye(p0.x,p0.z,x,z),o.look||0,x-p0.x,z-p0.z);
      }
      K.m.instanceMatrix.array.set(mx.compose(p0,q0,s0.setScalar(o.s)).elements,16*c);
      K.iA.setXYZW(c,o.ph,o.rider?0:o.am*(o.w?.74:1),o.rider?1:0,o.el);K.iTop.setXYZ(c,o.top[0],o.top[1],o.top[2]);K.iBot.setXYZ(c,o.bot[0],o.bot[1],o.bot[2]);K.iHair.setXYZ(c,o.hair[0],o.hair[1],o.hair[2])
    return true;
  }
  const notice=passerBy(),roomy=(a,b)=>!blocked(a,b)&&(!clearFoot||clearFoot(a,b,.32));
  const range=compact?65:98;
  function nearby(path,x,z,margin=0){
    const reach=range+margin+(path.r||0),half=(path.straight||0)*.5;
    if(path.eastWest)return Math.abs(x-path.x)<=reach+half&&Math.abs(z-path.z)<=reach;
    if(path.diagonal)return Math.max(Math.abs(x-path.x),Math.abs(z-path.z))<=reach+half*Math.SQRT1_2;
    return Math.abs(x-path.x)<=reach&&Math.abs(z-path.z)<=reach+half;
  }
  // Keep a padded local set separate from traffic. The survey camera
  // can move independently, including jumping between neighbourhoods.
  const candidates=[];
  let localX=Infinity,localZ=Infinity;
  function refreshLocals(x,z){
    if(Math.max(Math.abs(x-localX),Math.abs(z-localZ))<=20)return;
    localX=x;localZ=z;
    candidates.length=0;
    for(const o of locals){
      if(nearby(o.path,x,z,20))candidates.push(o);
      else{o.visible=false;o.side=0}
    }
  }
  // Distance from the camera to the nearest figure of one model, including
  // those behind it. The picture is then ready when the camera turns.
  function closest(w){
    let d=Infinity;
    const {x,z}=camera.position,ask=o=>{if(o.who===w&&o.x!=null)d=Math.min(d,distanceSq(o.x-x,o.z-z))};
    all.forEach(ask);candidates.forEach(ask);
    if(folk.adults?.includes(w))for(const g of gates)d=Math.min(d,distanceSq(g[0]-x,g[1]-z));
    return Math.sqrt(d)-.5;
  }
  const cnt=[0,0];
  // The hour's plan from living-plan.js. With `live` set the whole crowd
  // follows the clock. Without it only the timed groups do.
  let plan=null,when=null,asked='';
  function setPlan(next,time,live=false,played=''){
    const jump=!plan||plan.live!==live||Math.abs(plan.hour-next.hour)>.2&&Math.abs(plan.hour-next.hour)<23.8;
    plan=next;plan.live=live;when=time;asked=played;
    for(const o of estate)if(o.path.person){
      const at=o.path.person===asked?null:whereIs(o.path.person,when,plan.rain)?.path??null;
      if(at===o.spot)continue;
      // Nobody appears or leaves in plain sight.
      if(!jump&&(o.visible||at&&!hidden(at)))continue;
      o.spot=at;
      o.path={...(at??{x:0,z:0,h:0,speed:0,away:true}),person:o.path.person,area:'living'};
      o.visible=false;o.side=0;o.ground=undefined;localX=Infinity;
    }
  }
  let eyeX=1e9,eyeZ=1e9;
  const hidden=p=>distanceSq(p.x-eyeX,p.z-eyeZ)>45**2;
  // How full a local group's place is, against its own fixed rank.
  function shown(o,night,water){
    const path=o.path;
    if(path.person)return !path.away;
    if(path.place)return !!plan&&path.rank<plan.places[path.place];
    if(path.area==='lesson')return !plan?.live||Math.max(plan.places.school,plan.places.study)>.1;
    const wet=water>.5&&(path.dry||path.deck||path.area==='track');
    if(wet)return false;
    if(plan?.live){
      const p=placeOf(path);
      o.rank??=arrivalRank(o);
      return o.rank<plan.places[p];
    }
    const indoors=night&&(path.day||path.area==='track'||(path.area==='stop'?o.chat:o.i%3));
    return !(indoors||path.evening&&!night);
  }
  return{people:all,setPlan,get plan(){return plan},estate,campus,closest,dress,recast,sky,folk:()=>folk,zebras,notice,update(dt,x,z,on,n,bike,night=false,water=0,preview=false){
    // At low survey heights show the local groups without moving the
    // traffic simulation to the camera or spawning road users there.
    let show=!!on;
    if(!on&&preview&&camera){
      x=camera.position.x;z=camera.position.z;
    }
    if(on||preview&&camera)refreshLocals(x,z);
    if(!on&&preview&&camera){
      for(const o of candidates)if(nearby(o.path,x,z)){show=true;break}
    }
    for(const k of kinds)k.m.visible=show&&!folk;
    if(folk){for(const l of folk.levels()){l.m.visible=show;l.m.count=0;l.m.layers.enable(passageLayer)}folk.props.begin(show)}
    for(const mesh of fleet)mesh.visible=!!on;
    boxes.draw(0);
    if(!on){
      // A paused route has no previous passing side on re-entry.
      for(const o of candidates){o.visible=false;o.side=0}
      if(!first)for(const o of all)if(o.cross||o.plan){
        zebras.release(o);
        o.r=null;
        o.x=null;
      }
      first=true;
      if(!show)return;
    }
    time.value+=dt;
    eyeX=x;eyeZ=z;
    // The pool never grows. Quiet hours leave part of it at home, and a
    // seventh makes room for the timed groups.
    let riding=NS;
    if(plan?.live){n=Math.round(NP*Math.min(.85*plan.walkers,night?.6:1));riding=Math.round(NS*plan.riders)}
    if(folk){
      folk.time.value=time.value%3600;
      sky.rain=water;sky.sun=night?0:Math.max(0,Math.min(1,(sunDirection?.y??.5)*1.35));
      if(plan?.live)sky.morning=plan.hour>=6.5&&plan.hour<11;
      sky.beat=(water>.3?1:0)+(sky.sun>.75?2:0);
    }
    if(on)tick++;
    notice.track(x,z,on?dt:0);
    if(view){
      camera.updateMatrixWorld();
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      view.setFromProjectionMatrix(projection);
      // Allow for a scooter, limbs, and a long shadow at sunset. The entire
      // crowd still walks, yields and participates in traffic outside the view.
      bounds.radius=3+3/Math.max(.1,sunDirection.y);
    }
    if(on&&distanceSq(x-nx,z-nz)>25**2){
      nx=x;nz=z;
      queryGrid(PT_GRID,x,z,150,near);
      gateMatrices.length=0;
      const radius=touch?60:115;
      queryGrid(GATE_GRID,x,z,radius,gs);
    }
    cnt[0]=cnt[1]=0;let sc=0,parcels=0;
    if(on)for(const o of all){
      if(o.rider?o.i-NP>=riding:o.i>=n&&!o.cross){
        if(!plan?.live)continue;
        // Walk on until out of the way.
        if(o.x==null||first||distanceSq(o.x-x,o.z-z)>70**2){zebras.release(o);o.r=null;o.x=null;continue}
      }
      if(!o.r||o.x!=null&&distanceSq(o.x-x,o.z-z)>175**2){const mate=o.chat&&o.i%7===1?all[o.i-1]:null;if(mate){if(!mate.r||mate.x==null)continue;o.r=mate.r;o.d=mate.d;o.dir=mate.dir;o.side=mate.side;o.out=0;o.x=null}else if(!place(o,x,z,first?9:80))continue}
      if(!o.chat){
        let v=o.rider&&night?Math.min(o.sp,4.1):o.sp,signalLimit=Infinity;
        if(o.rider)v+=(Math.min(v,3.65)-v)*water;
        if(o.rider&&o.x!=null){
          const ox=o.x,oz=o.z,fx=Math.sin(o.h),fz=Math.cos(o.h);
          {const dx=x-ox,dz=z-oz,a=dx*fx+dz*fz;if(a>0&&a<9&&Math.abs(dx*fz-dz*fx)<1.1)v=Math.min(v,Math.max(0,(a-2.6)*.9))}
          const junction=W.fuhuaJunction&&ox>545&&ox<667&&oz> -955&&oz< -851;
          const cR=junction?14:9;
          for(let ci=0;ci<veh.length;ci++){
            const c=veh[ci];
            if(c.x==null)continue;
            const dx=c.x-ox,dz=c.z-oz,a=dx*fx+dz*fz;
            if(a>0&&a<cR&&Math.abs(dx*fz-dz*fx)<1.1){
              const gap=junction?(c.bus?7.25:4.45):2.6;
              const lim=(a-gap)*.9;
              if(lim<v)v=lim>0?lim:0;
            }
          }
          if(junction)for(let oi=0;oi<all.length;oi++){
            const other=all[oi];
            if(other.rider&&other!==o&&other.x!=null&&other.r===o.r&&other.dir===o.dir){
              const dx=other.x-ox,dz=other.z-oz,a=dx*fx+dz*fz;
              if(a>0&&a<8&&Math.abs(dx*fz-dz*fx)<1.1){
                const lim=(a-2.12)*.9;
                if(lim<v)v=lim>0?lim:0;
              }
            }
          }
          v=Math.min(v,zebraLimit(zebras.active,o,fx,fz,.85,.36,2.8));
          if(junction){
            signalLimit=W.fuhuaJunction.limit(o,.85);
            v=Math.min(v,signalLimit);
          }
        }
        if(o.rider)o.braking=v<.15||v<o.v-.1?.25:Math.max(0,(o.braking||0)-dt);
        o.v=(o.v??v)+(v-(o.v??v))*Math.min(1,dt*3);
        // Ease acceleration but keep the braking bound authoritative.
        // A lagging scooter must not re-evaluate amber as a late pass.
        if(o.v>signalLimit)o.v=signalLimit;
        const step=o.v*dt;
        const crossing=!o.rider&&zebras.update(o,dt,step,veh,all,bike);
        const bend=!crossing&&!o.rider&&step>0&&advanceBend(o,step,W.roads,r);
        if(!crossing&&!bend&&!advance(o,step,o.rider?roll:footRoute,r)){
          zebras.release(o);
          o.r=null;o.x=null;continue;
        }
      }
      // The paired one-way survey lines have separate outer footways.
      // The median parking rows cannot carry through pedestrians.
      if(!o.rider&&!o.cross&&!o.plan){
        const id=o.r.i;
        // The west strip of 青怡路 ends at the first angled parking row.
        // Arrivals turn back. New walkers south of it use the east edge.
        if(id===85&&o.side<0&&o.d<236){
          if(o.x==null||o.chat||o.d<235)o.side=1;
          else o.dir=1;
        }
        if(fixedSide[id])o.side=fixedSide[id];
        if(id===21)o.side=-1;
        if(id===688&&o.d>303||id===230&&o.d<83)o.side=1;
        if(sharedRows[id])o.side=sharedRows[id].side;
        if(id===619)o.side=1;
        if(id===620&&o.d>240)o.side=-1;
        if(id>=482&&id<=497)o.side=rowSide(id)||o.side;
        if(id===645||id===646||id===455||id===474||id===649||id===224||id===120||id===7||id===8||id===17||id===18||id===11||id===282||id===568||id===722||id===333||id===724)o.side=1;
        // The eastern walk of 332 ends where the opposing carriageway
        // begins. Turn back to the north zebra without crossing traffic.
        if(id===332&&o.side<0&&o.d>=72){
          if(o.x==null||o.chat||o.d>73)o.side=1;
          else o.dir=-1;
        }
      }
      const inner=tianhu&&!o.rider&&o.r.i===687&&!o.cross&&!o.plan;
      if(inner)o.side=-1;
      const a=W.at(o.r,o.d,_atTmp);
      // Stop at the last intact pavement. A pedestrian arriving on the
      // old median from the east turns back instead of cutting across.
      if(!o.rider&&W.tunnel&&o.r.i===188&&o.d<414&&o.dir<0)o.dir=1;
      if(junction&&!o.rider&&!o.chat&&!o.cross&&atRefuge(o.r.i,o.d,o.side))o.dir=1;
      else if(junction&&!o.rider&&!o.chat&&!o.cross&&
        (inJunction(a[0],a[1],1.35)||o.side*walkSide(o.r,a[0])<0))o.dir*=-1;
      const split=!o.cross&&W.D?.eastArm&&o.r.i===78?eastArmLane:onEntry(o.r)?entryLane:null;
      const hillside=!o.rider&&o.r.i===48&&o.side<0&&o.d>=35&&o.d<=99&&W.D?.innerFuning&&!o.cross&&!o.plan;
      const lane=o.r.i===648&&!o.rider?fireLane(o.d,o.dir):o.r.i===455&&!o.rider&&!o.cross&&!o.plan?fountainLane(a,o.dir):hillside?hillWalk(o.d,o.dir):inner?insidePoint(tianhu,o.d,o.dir):split?.(o.r,o.d,o.dir,o.rider?o.dir:o.side,!o.rider);
      const tx=lane?lane[2]:a[2]*o.dir,tz=lane?lane[3]:a[3]*o.dir,sd=o.rider?1:o.side*o.dir;
      const walking=!o.rider&&!o.cross&&!o.plan;
      const link=walking&&courtLink(o.r.i,o.d,o.side);
      const footway=link||walking&&(
        (o.r.i===14||o.r.i===119||o.r.i===120)&&bendWalk(o.r.i,o.d,o.side)||
        (o.r.i===457||o.r.i===458)&&channelWalk(o.r.i,o.d,o.side)||
        (o.r.i===268||o.r.i===705)&&eastApproachWalk(o.r.i,o.d,o.side)||
        (o.r.i===67||o.r.i===459)&&westApproachWalk(o.r.i,o.d,o.side)||
        o.r.i===647&&hujingWalk(o.d,o.side)||
        o.r.i===622&&lakeWestApproach(o.d,o.side)||
        o.r.i===243&&westWallWalk(o.d,o.side)||
        o.r.i===1049&&edgeWalk(o.d,o.side)||
        junction&&o.r.i===245&&fuhuaWalk(o.d,o.side)||
        officeWalk(o.r.i,o.d,o.side)||
        o.r.i===6&&luyiWestWalk(o.d,o.side)||
        o.r.i===192&&academyWalk(o.d,o.side)||
        (o.r.i===7||o.r.i===8)&&northAvenueWalk(o.r.i,o.d)||
        (o.r.i===17||o.r.i===18)&&southAvenueWalk(o.r.i,o.d)||
        o.r.i===11&&eastboundWalk(o.d)||
        o.r.i===569&&hongfuApproach(o.d,o.side)||
        o.r.i===568&&hongfuWalk(o.d)||
        o.r.i===20&&W.D?.breeze&&loopWalk(o.d,o.side)||
        (o.r.i===12||o.r.i===13)&&shanLoopWalk(o.r.i,o.d,o.side)||
        outerRoad(o.r.i)&&outerWalk(o.r.i,o.d,o.side)||
        (o.r.i===649||o.r.i===224)&&fuyiWalk(o.r.i,o.d)||
        o.r.i===698&&W.D?.aqu&&W.D.bqu&&fulinWalk(o.d,o.side)||
        o.r.w===5.5&&W.D?.cqu&&terraceWalk(o.r.i,o.d,o.side)||
        (o.r.i===9||o.r.i===230||o.r.i>=694&&o.r.i<=697)&&W.D?.cqu&&cquWalk(o.r.i,o.d,o.side)||
        (o.r.i===689||o.r.i===692||o.r.i===693||o.r.i===672)&&W.D?.aqu&&upperFuning(o.r.i,o.d,o.side)||
        (o.r.i===690||o.r.i===691)&&W.D?.innerFuning&&fuxiangWalk(o.r.i,o.d,o.side)||
        o.r.i===48&&W.D?.funingGarden&&(gardenWalk(a[1],o.side)||northernWalk(o.d,o.side))||
        o.r.i===4&&shade&&shadeWalk(a[0],o.side)||
        o.r.i===580&&W.D?.luyiEastCars&&eastWalk(o.r,a[1],o.side)||
        (o.r.i===253||o.r.i===85||o.r.i>=482&&o.r.i<=497)&&rowWalk(o.r.i)||
        o.r.i===498&&lane498Walk(o.d,o.side)||
        courtWalk(o.r.i,o.d,o.side)||
        gardenLane(o.r.i,o.d,o.side)||
        lakeFootway(o.r,o.d,o.side,a[1]));
      // where a wall comes right up to the pavement, walk on the road side of it
      if(!o.rider&&!o.cross&&!o.plan&&!inner&&footway?.mix!==1&&(o.x==null||(tick+o.i)%12===0)){const w=off(o.r,o)+.35;o.wall=0;for(const e of[0,1.6,3.2])for(const f of[w,w+.4])if(blocked(a[0]+tx*e-tz*f*sd,a[1]+tz*e+tx*f*sd))o.wall=1;if(o.wall&&!o.chat&&blocked(a[0]+tx*2.2,a[1]+tz*2.2)){o.dir*=-1;continue}}
      const nominal=o.cross?o.cross.offset*o.dir:(o.wall?Math.max(0,o.r.w/2-.6):off(o.r,o)+(o.chat?.35:0))*sd+(o.out||0)*Math.sign(sd);
      const O=o.rider&&W.tunnel?W.tunnel.jinshanOffset(o.r,a[1],nominal):
        footway?nominal+(footway.offset*sd-nominal)*footway.mix:
        nominal;
      let X=a[0]-tz*O,Z=a[1]+tx*O;
      if(footway?.along){X+=a[2]*footway.along;Z+=a[3]*footway.along}
      if(footway&&!lane&&(o.r.i===12||o.r.i===13||footway.kerb||outerRoad(o.r.i)||o.r.i===620||o.r.i===649||o.r.i===224||o.r.i===689||o.r.i===48||o.r.i===698)){
        const along=kerbShift(o.r,o.d,o.side*footway.offset);
        X+=a[2]*along;Z+=a[3]*along;
      }
      if(link)[X,Z]=linkPoint(o.r,o.d,o.side,a,link,W.roads);
      else if(lane){X=lane[0];Z=lane[1]}
      else if(o.cross?.far){
        X=o.cross.x-o.cross.tz*o.cross.offset;Z=o.cross.z+o.cross.tx*o.cross.offset;
      }
      if(o.chat){
        // Turn a pair slightly across the pavement so they face one
        // another without lining up exactly along the rider’s sightline.
        const v=o.i%7?1:-1,offset=inner?.025:footway?footway.turn:o.wall?0:.16;
        const dx=tx*.52-tz*offset,dz=tz*.52+tx*offset;
        // On an unfitted pavement, test both feet of the conversation
        // together. Move the midpoint only on arrival, keeping the pair
        // aligned and leaving at least 60 cm to the traffic edge.
        if(o.x==null&&!footway&&!lane&&!o.wall&&o.r.s&&clearFoot){
          const free=(x,z)=>!blocked(x,z)&&clearFoot(x,z,.39);
          if(!free(X+dx,Z+dz)||!free(X-dx,Z-dz)){
            for(const step of [.35,.65,.85]){
              const x=X+tz*sd*step,z=Z-tx*sd*step;
              if(free(x+dx,z+dz)&&free(x-dx,z-dz)){X=x;Z=z;break}
            }
          }
        }
        X+=v*dx;Z+=v*dz;
        o.h=Math.atan2(tx*.52-tz*offset,tz*.52+tx*offset)+(v>0?PI:0);
      }else if(o.rider||!o.r.s||link)[X,Z]=dodge(X,Z,tx,tz,a[0],a[1],o.rider?1.75:1.5,6.5,!!link||!o.rider&&(!!fittedLanes[o.r.i]||o.r.i===12||o.r.i===13||o.r.i===474));
      if(terminal&&!o.rider&&!o.cross){
        const shift=stationWalk(o.r.i,X,Z);
        X-=a[3]*shift;Z+=a[2]*shift;
      }
      if(o.x==null){o.x=X;o.z=Z;if(!o.chat)o.h=Math.atan2(tx,tz)}
      if(!o.rider){
        // Give a runner or a slow car room, but never on a crossing and
        // never off the edge of what the pavement allows.
        notice.react(o,dt);
        const room=notice.step(o,dt,!o.chat&&!o.cross&&!o.plan,roomy);
        if(room){X+=o.stepX*room;Z+=o.stepZ*room}
      }
      // Most pairs are streets apart. Keep the sequential pushes for
      // neighbours within sqrt(.5) metres, including across a hash edge.
      if(!o.chat&&!o.rider)for(const u of all)if(u!==o&&u.x!=null&&!u.rider){
        const dx=o.x-u.x;
        if(Math.abs(dx)>.71)continue;
        const dz=o.z-u.z,d=dx*dx+dz*dz;
        if(d<.5&&d>1e-6){const e=Math.sqrt(d),k=(.7-e)*Math.min(1,dt*5)/e;o.x+=dx*k;o.z+=dz*k}
      }
      // Keep the sidestep clear of shelters and kerb furniture. When the
      // direct push is blocked, slip along the pavement instead.
      if(!o.rider){
        const dx=o.x-x,dz=o.z-z,d2=distanceSq(dx,dz);
        o.out=(o.out||0)+((d2<49&&!o.r.s?.55:0)-(o.out||0))*Math.min(1,dt*3);
        if(d2<.49){
          const k=.7/(Math.sqrt(d2)||1);
          let a=x+dx*k,b=z+dz*k;
          if(clearFoot&&(d2===0||blocked(a,b)||!clearFoot(a,b,.32))){
            const lateral=dx*tz-dz*tx;
            const along=Math.sqrt(Math.max(0,.49-lateral*lateral));
            const sign=dx*tx+dz*tz<0?-1:1;
            for(const dir of [sign,-sign]){
              a=x+tz*lateral+dir*tx*along;
              b=z-tx*lateral+dir*tz*along;
              if(!blocked(a,b)&&clearFoot(a,b,.32))break;
              a=o.x;b=o.z;
            }
          }
          o.x=a;o.z=b;
        }
      }
      const px=o.x,pz=o.z,k=o.chat?0:1-Math.exp(-dt*(o.rider?4:2.6)),lx=X-o.x,lz=Z-o.z,lag=Math.hypot(lx,lz),cap=(o.rider?8:2)*dt,f=lag?Math.min(k,cap/lag):0;o.x+=lx*f;o.z+=lz*f;if(!o.rider&&blocked(o.x,o.z)){const e=Math.min(1,dt*3);o.x+=(a[0]-o.x)*e;o.z+=(a[1]-o.z)*e;o.wall=1}if(lag>9){zebras.release(o);o.r=null;o.x=null;continue}
      const oldHeading=o.h,gx=o.x-px,gz=o.z-pz,g=Math.hypot(gx,gz);if(!o.chat&&g>.1*dt&&(!o.cross||o.cross.started)){const t=Math.atan2(gx,gz);o.h+=Math.atan2(Math.sin(t-o.h),Math.cos(t-o.h))*Math.min(1,dt*(o.rider?5:4))}
      const am=o.chat?0:Math.min(1,g/dt/.9||0);
      o.am=(o.am??am)+(am-(o.am??am))*Math.min(1,dt*6);
      o.ph+=o.rider?0:g/o.s*4.6;
      if(folk&&!o.rider){
        // Follow actual progress after avoidance and smoothing, in model metres.
        const stride=(o.gait?.stride??o.who.step)*o.S;
        o.gone=(o.gone??o.i*.31)+g/stride;
      }
      if(view&&!o.rider){
        const r0=bounds.radius;
        bounds.radius=r0+3;
        bounds.center.set(o.x,ground(o.x,o.z)+1.5,o.z);
        const maybe=view.intersectsSphere(bounds);
        bounds.radius=r0;
        if(!maybe)continue;
      }
      const y=surf(o.x,o.z);
      if(view)bounds.center.set(o.x,y+1,o.z);
      const visible=!view||view.intersectsSphere(bounds);
      if(!visible&&!o.rider)continue;
      p0.set(o.x,y,o.z);
      // The shoulders follow the head a little, which also shows on plain figures.
      q0.setFromAxisAngle(UP,o.h+(o.rider?0:o.look||0)*.25);
      const fit=o.rider&&folk?o.who.fit:null,size=fit?.scale??(folk?o.S:o.s);
      if(o.rider){
        const travel=Math.max(0,gx*Math.sin(o.h)+gz*Math.cos(o.h));
        o.travel=(o.travel||0)+travel;
        alignScooter(o,dt,o.h-oldHeading,travel,axles,ground,lift,p0,q0,angle);
        if(!visible)continue;
        bikes.instanceMatrix.array.set(mx.compose(p0,q0,s0.setScalar(1)).elements,16*sc);
        bikes.setColorAt(sc,o.paint);
        if(courier(o.i-NP))boxes.put(parcels++,o.i,mx);
        ids?.setX(sc,o.i-NP);
        setBrake(sc,o.braking>0);
        spin(sc,o.travel);
        p0.add(offset.set(0,fit?.y??-.05,fit?.z??-.24).applyQuaternion(q0));
        offset.copy(fit?.helmet??head).multiplyScalar(size).applyQuaternion(q0).add(p0);
        helmets.instanceMatrix.array.set(mx.compose(offset,q0,s0.setScalar(size)).elements,16*sc);
        helmets.setColorAt(sc,o.shell);
        sc++;
      }
      drawPerson(o,cnt,size,x,z);
    }
    for(const o of candidates){
      const path=o.path;
      o.visible=false;
      // Reject distant circuits before sampling turns or ground height.
      // Nobody opens an umbrella at the reception desks or in class.
      const lesson=path.area==='lesson';
      o.roof=lesson||path.area==='reception';
      if(!shown(o,night,water)||!nearby(path,x,z)){
        o.side=0;
        continue;
      }
      // The detailed figures have a routine of their own and keep their place.
      const danced=!!folk&&!!path.square;
      o.act=danced?'dance':path.sway?'taichi':path.act??null;
      if(danced){o.x=path.x;o.z=path.z;o.h=0}
      else if(path.speed)positionOnPath(path,time.value,o);
      else{
        o.x=path.x;o.z=path.z;
        o.h=folk&&!o.chat&&!o.act&&!path.sway?shuffle(o,o.who,path.h,time.value):path.h;
        o.el=o.chat?.46+.38*Math.sin(time.value*2.3+o.i*3):path.sway?.9+.5*Math.sin(time.value*.9):.15;
      }
      const d2=distanceSq(x-o.x,z-o.z);
      if(d2>(lesson?900:range*range)||on&&!path.speed&&d2<.48**2){
        o.side=0;
        continue;
      }
      // Keep a passing side through the encounter. Sample the actual
      // foot position on slopes instead of the centre of the lane.
      let px=o.x,pz=o.z;
      const wide=notice.room;
      if(on)notice.react(o,dt);
      if(on&&path.speed&&d2<wide*wide){
        const c=Math.cos(o.h),s=Math.sin(o.h);
        if(!o.side)o.side=(x-px)*c-(z-pz)*s>0?-1:1;
        const offset=Math.min(1,(wide-Math.sqrt(d2))/(wide*.575))*o.side*(path.dodge??(path.r<1?.4:.68));
        px+=offset*c;
        pz-=offset*s;
      }else o.side=0;
      const cached=(!path.speed?o.ground:null)??path.height??(path.lift!=null?ground(px,pz)+path.lift:path.deck?o.deck:null);
      if(view&&cached==null){
        const r0=bounds.radius;
        bounds.radius=r0+3;
        bounds.center.set(px,ground(px,pz)+1.5,pz);
        const maybe=view.intersectsSphere(bounds);
        bounds.radius=r0;
        if(!maybe)continue;
      }
      // Stationary residents never sidestep and stand on fixed paving.
      const y=cached??surf(px,pz);
      o.ground=y;
      if(view){
        bounds.center.set(px,y+1,pz);
        if(!view.intersectsSphere(bounds))continue;
      }
      p0.set(px,y,pz);
      q0.setFromAxisAngle(UP,o.h+(o.rider?0:o.look||0)*.25);
      const travel=time.value*path.speed;
      o.ph=travel/o.s*4.6+o.i;
      o.am=path.speed&&!danced?1:o.turning?.5:0;
      if(folk)o.gone=travel/((o.gait?.stride??o.who.step)*o.S)+o.i*.31+(o.shuffles??0);
      o.visible=!!drawPerson(o,cnt,folk?o.S:o.s,x,z,d2);
    }
    // neighbours at their gates; they stay where they are, and fewer are out at night
    if(on&&folk&&!notice.shut)for(let j=0;j<gs.length;j++){
      const g=gs[j],d2=distanceSq(g[0]-x,g[1]-z),e=g[4]>>(g[3]==='talk'?0:1);
      if(d2<.6**2||(plan?.live?(g[4]*.618034)%1>.12+.88*plan.places.stroll:(n<30&&!touch||touch&&n<20)&&e%3))continue;
      const L=folk.adults,w=L[(g[4]*7+(g[4]>>3))%L.length];
      if(!gateMatrices[j]){
        p0.set(g[0],surf(g[0],g[1]),g[1]);
        q0.setFromAxisAngle(UP,g[2]);
        gateMatrices[j]=new Float32Array(mx.compose(p0,q0,s0.setScalar(w.stature/w.height*(.98+(g[4]%5)*.01))).elements);
      }
      if(view){
        bounds.center.set(g[0],gateMatrices[j][13]+1,g[1]);
        if(!view.intersectsSphere(bounds))continue;
      }
      const o=neighbours.get(g)??neighbours.set(g,{i:g[4],chat:g[3]==='talk',h:g[2],act:g[3]==='phone'?'phone':null}).get(g);
      o.frame=actFrame(o,w,time.value,0,sky);
      p0.set(g[0],gateMatrices[j][13],g[1]);
      drawFolk(o,w,gateMatrices[j],eye(g[0],g[1],x,z),0,x-g[0],z-g[1]);
    }
    if(folk){
      for(const l of folk.levels())if(l.m.count){
        uploadPeople(l.m.instanceMatrix,l.m.count);
        uploadPeople(l.iF,l.m.count);
        for(const a of l.extra)uploadPeople(a,l.m.count);
      }
      folk.props.end(uploadPeople);
    }
    kinds.forEach((k,i)=>{
      const n=k.m.count=folk?0:cnt[i];
      uploadPeople(k.m.instanceMatrix,n);
      uploadPeople(k.iA,n);
      uploadPeople(k.iTop,n);
      uploadPeople(k.iBot,n);
      uploadPeople(k.iHair,n);
    });
    // Trim shares the body transform. Only the body and helmet have paint.
    for(const mesh of fleet){
      mesh.count=sc;
      if(sc&&mesh.instanceColor){
        uploadPeople(mesh.instanceMatrix,sc);
        uploadPeople(mesh.instanceColor,sc);
      }
    }
    if(ids)uploadPeople(ids,sc);
    boxes.draw(parcels);
    first=!on;
  }}
}
