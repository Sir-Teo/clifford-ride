// North forecourts at 祈福医院. Positions in game metres, see docs/hospital.md.
import {MeshStandardMaterial,DoubleSide,RepeatWrapping,Vector2,ShapeUtils} from './lib/three.module.min.js';

const hash=p=>p?.reduce((h,x)=>Math.imul(h,31)+x|0,0);
export function hospitalSite(d){
  return d.buildings?.[919]?.[6]?.podium===6&&d.buildings?.[921]?.[6]?.height===20&&
    hash(d.roads?.[613]?.[5])===-1019288446&&hash(d.roads?.[604]?.[5])===327751802;
}
export const hospitalAxis=-242.35;
const cx=-241.6,cz=-758.6,pi=Math.PI;
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const arc=(x,z,r,s,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n;
  return [x+r*Math.cos(t),z+s*Math.sin(t)];
});
// Four round lobes separated by paired square shoulders.
function clover(){
  const p=[];
  for(let i=0;i<4;i++){
    const a=pi*i/2,co=Math.cos(a),si=Math.sin(a);
    for(const [x,z] of [[2.56,-2.56],[2.56,-1.88],...arc(2.27,0,1.83,1.88,-pi/2,pi/2,18),
      [2.56,1.88]])p.push([cx+x*co-z*si,cz+x*si+z*co]);
  }
  return p;
}
const lobes=clover();
// Keep the curved water features between the two mapped drives. The axial
// opening continues to the glass entrance on the older wing.
const west=[
  [[-411,-765.55],[-384.72,-765.55],[-384.72,-759.2],[-389,-759.42],[-394,-760.12],[-400,-761.4],[-406.5,-763.2]],
  [[-369.1,-759.2],[-369.1,-765.55],[-345,-765.55],[-350.8,-763.1],[-357,-761.3],[-363,-759.94]]
];
const decks=[rect(-249,-767.42,-234.6,-742.62),rect(-262,-735.92,-223,-724.65),
  rect(-382.7,-766.78,-371.2,-758.6)];
const beds=[rect(-272,-765.95,-249,-747.3),rect(-234.6,-765.95,-208.5,-747.3),
  rect(-259.7,-735.24,-249.8,-728.9),rect(-234.9,-735.24,-225,-728.9)];
const trees=[];
for(const s of [-1,1]){
  for(let i=0;i<3;i++)trees.push({x:hospitalAxis+s*(9.6+3.2*i),z:-732.35,k:1,s:.72+.08*(i%2),lift:1.13});
  for(let i=0;i<12;i++)trees.push({x:hospitalAxis+s*(8.1+.8*i),z:-734.81,k:2,s:.6+.08*Math.cos(i),lift:1.05});
}
export const hospitalMap={pools:[lobes,...west],decks,beds,trees,courts:[]};
// Perpendicular parking visible across the north drive from the pools.
// Keep the middle walk and the return to the side lane open.
const courtRows=[[-400.3,6,1],[-369.9,6,4]],stall=2.84;
const edgeOfBay=x=>x< -380?-772.62:-772.76;
const onNorthBay=(x,z)=>z>=-779.31&&z<=edgeOfBay(x)&&
  courtRows.some(([start,n])=>x>=start&&x<=start+n*stall);
function northBays({buf,ground}){
  const cars=[],pave=buf('pave',-377,-776),lines=buf('white',-377,-776);
  function slab(b,a,c,l,r,h,col){
    const q=[[a,l],[a,r],[c,r],[c,l]].map(([x,z])=>[x,ground(x,z)+h,z]);
    b.quad(...q,[0,1,0],q.map(([x,,z])=>[x/3,z/3]),col);
  }
  for(const [x,n,gap] of courtRows){
    for(let j=0;j<n;j++){
      const a=x+j*stall,c=a+stall,step=(edgeOfBay(x)+779.31)/4;
      for(let k=0;k<4;k++){
        const z=-779.31+k*step;
        slab(pave,a,c,z,z+step,.102,j%3?[.42,.416,.38]:[.45,.44,.414]);
        slab(lines,a+.032,a+.115,z,z+step,.117,[.78,.74,.62]);
      }
      slab(lines,a,c,-779.24,-779.14,.117,[.78,.74,.62]);
      if(j!==gap)cars.push({x:a+stall/2,z:-776.2+.12*Math.cos(j*3),
        k:4,s:j%3===2?Math.PI:0,parkModel:[0,2,1,3,6,0][(gap+j)%6]});
    }
    const b=x+n*stall;
    slab(lines,b-.104,b-.024,-779.31,edgeOfBay(x),.117,[.78,.74,.62]);
  }
  return cars;
}
export function hospitalBlocked({x,z,k}){
  if(k<3&&onNorthBay(x,z))return true;
  if(k>=3||x< -414||x> -206||z< -767.54||z> -723.9)return false;
  if(x< -341)return z< -758.32;
  return (x> -263&&x< -222&&z> -736.52)||(x> -273&&x< -207&&z< -744);
}
export function courtLift(x,z){
  if(onNorthBay(x,z))return .102;
  if(z< -767.42||z> -724.65)return 0;
  if(z<= -742.62&&x>=-249&&x<=-234.6||
     z<= -758.6&&z>=-766.78&&x>=-382.7&&x<=-371.2)return .105;
  return 0;
}
const marble='#d7c5a9',granite='#928571',gold='#eac893',foam='#a7dfd8';
function material(W){
  if(!W.mats||W.mats.clinicWater)return;
  const {mats,night}=W;
  mats.clinicWater=new MeshStandardMaterial({color:'#369eaa',normalMap:W.waterMat?.normalMap,
    normalScale:new Vector2(.32,.32),roughness:.14,metalness:.1,emissive:'#ffffff',emissiveIntensity:0});
  mats.clinicLight=new MeshStandardMaterial({color:'#fff0cc',roughness:.5,emissive:'#ffbd69',emissiveIntensity:.12});
  const [c,g]=W.cv(128,128),r=W.rng(919);
  // The same streak wraps over the lip and down the sheet. UV motion is
  // linear in fall time, so the water accelerates as it drops.
  for(let i=0;i<128;i++){
    const a=.074+.35*r()+.125*Math.sin(i*.31),phase=r()*pi*2;
    for(let j=0;j<128;j++){
      g.fillStyle='rgba(223,239,231,'+(Math.max(.016,a+.086*Math.sin(phase+pi*j/32)+.107*r()))+')';
      g.fillRect(i,j,1,1);
    }
  }
  const t=W.tx(c);t.wrapS=t.wrapT=RepeatWrapping;
  mats.clinicFlow=new MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:DoubleSide,
    roughness:.19,normalMap:W.waterMat?.normalMap,normalScale:new Vector2(.33,.34),emissive:'#ffefce',emissiveIntensity:.05});
  mats.clinicBowl=new MeshStandardMaterial({vertexColors:true,map:mats.plain?.map??null,
    normalMap:mats.plain?.normalMap??null,roughness:.63,emissive:'#ffdb98',emissiveIntensity:0});
  // The entrance photograph shows warm light shining up through the
  // broken curtain, picking out both stone dishes. The same submerged
  // lamps cast short pools of light into the four lobes. Use world
  // positions so the surface, rim and falling sheets agree at the lip.
  const centre=[cx,W.ground(cx,cz)+.49,cz];
  function poolLight(m,fragment){
    m.customProgramCacheKey=()=>fragment;
    m.onBeforeCompile=s=>{
      s.uniforms.poolCentre={value:centre};
      s.vertexShader='varying vec3 fountainPoint;\n'+s.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nfountainPoint=position;');
      s.fragmentShader='varying vec3 fountainPoint; uniform vec3 poolCentre;\n'+s.fragmentShader.replace(
        '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        vec3 localPool=fountainPoint-poolCentre;
        vec2 basin=abs(localPool.xz);
        float radius=length(basin);
        vec2 q=vec2(max(basin.x,basin.y),min(basin.x,basin.y));
        vec2 delta=q-vec2(1.95,.64);
        float lamp=exp(-2.8*dot(delta,delta));
        float glint=.5+.5*cos(radius*23.+sin(q.x*11.)+cos(q.y*14.));
        ${fragment}`);
    };
  }
  poolLight(mats.clinicWater,`
    float band=exp(-8.*(radius-1.56)*(radius-1.56));
    vec3 wet=vec3(.026,.16,.152)+vec3(1.,.66,.28)*(1.33*lamp+.24*band);
    totalEmissiveRadiance*=radius>6.?vec3(.003,.247,.22):wet*(.91+.18*glint);
  `);
  poolLight(mats.clinicFlow,`
    float spray=1.-smoothstep(.0,.39,abs(localPool.y));
    float spill=1.-smoothstep(.19,.59,q.y);
    diffuseColor.a*=1.-.65*spill;
    totalEmissiveRadiance*=.39+1.38*lamp+.21*spray+.19*glint;
  `);
  poolLight(mats.clinicBowl,`
    float pedestal=1.-smoothstep(1.44,2.41,radius);
    float dish=exp(-9.*(localPool.y-1.)*(localPool.y-1.));
    float glow=.058+.46*lamp+.014*glint+pedestal*(.088+.27*dish);
    totalEmissiveRadiance*=glow*diffuseColor.rgb;
  `);
  night.push([mats.clinicLight,2.2,.12],[mats.clinicWater,.93,0],
    [mats.clinicFlow,.76,.05],[mats.clinicBowl,1.02,0]);
}
function surface(W,p,level){
  const b=W.buf('clinicWater',...p[0]),k=b.nv;
  for(const [x,z] of p)b.v(x,level,z,0,1,0,x/5,z/5,1,1,1);
  for(const tri of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))b.tri(...tri.map(i=>i+k));
}
// Sweep a bevelled stone profile around the four lobes. Use the miter
// shared by adjacent segments so the coping has no gaps or overlapping
// horizontal faces. Omit the short turnbacks hidden under the shoulders.
function coping(W,level){
  const path=lobes.filter((_,i)=>![2,3,19,20].includes(i%22)),n=path.length;
  const mesh=W.buf('clinicBowl',cx,cz);
  const normal=path.map(([x,z],i)=>{
    const [X,Z]=path[(i+1)%n],d=Math.hypot(X-x,Z-z);
    return [(Z-z)/d,(x-X)/d];
  });
  const stoneShadow='#79654e';
  const profile=[[-.15,-.035,granite],[-.15,.08,stoneShadow],[-.214,.09,marble],
    [-.214,.187,marble],[-.188,.222,'#b7a17e'],[.188,.222,marble],
    [.214,.187,marble],[.214,.09,stoneShadow],[.156,.078,granite],
    [.156,.003,stoneShadow],[.143,-.026,granite],[.167,-.058,granite],[.167,-1]];
  const ribs=path.map(([x,z],i)=>{
    const [a,b]=normal[i],[c,d]=normal[(i+n-1)%n],k=1/(1+a*c+b*d);
    return profile.map(([r,h])=>[x+(a+c)*k*r,level+h,z+(b+d)*k*r]);
  });
  for(let i=0;i<n;i++){
    const a=ribs[i],b=ribs[(i+1)%n],[x,z]=normal[i];
    for(let j=1;j<profile.length;j++){
      const [r,h,c]=profile[j-1],[R,H]=profile[j],k=1/Math.hypot(H-h,R-r);
      const q=[a[j-1],b[j-1],b[j],a[j]];
      mesh.quad(...q,[x*(h-H)*k,(R-r)*k,z*(h-H)*k],q.map(([u,v,w])=>[u*.78+v,w*.78+v]),W.lin(c));
    }
  }
}
function rim(W,p,level,fountain){
  surface(W,p,level);
  p.forEach(([x,z],i)=>{
    const [X,Z]=p[(i+1)%p.length],u=(x+X)/2,v=(z+Z)/2;
    const yaw=Math.atan2(z-Z,X-x),len=Math.hypot(X-x,Z-z);
    W.walls.push([x,z,X,Z]);
    if(fountain){
      if(i%22===11)W.box('clinicLight',u-(Z-z)*.159/len,level+.022,v+(X-x)*.159/len,.18,.045,.023,gold,yaw);
      return;
    }
    const bottom=Math.min(W.ground(x,z),W.ground(X,Z))-.24;
    W.box('plain',u,bottom,v,len+.092,level+.092-bottom,.316,granite,yaw);
    W.box('plain',u,level+.092,v,len+.13,.098,.438,marble,yaw);
    W.box('plain',u,level+.19,v,len+.12,.043,.39,'#b7a17e',yaw);
    if(len>4){
      // Separate the capstones and break the high retaining wall into
      // individual panels down the falling side of the northern drive.
      const nx=(Z-z)/len,nz=(x-X)/len;
      const n=Math.round(len/1.26);
      for(let j=1;j<n;j++){
        const a=x+(X-x)*j/n,b=z+(Z-z)*j/n;
        const y=W.ground(a,b)-.12;
        W.box('plain',a+nx*.157,y,b+nz*.157,.024,level+.092-y,.014,'#6f6455',yaw);
        W.box('plain',a,level+.09,b,.019,.146,.445,'#887966',yaw);
      }
      W.box('plain',u+nx*.164,level-.027,v+nz*.164,len,.087,.034,'#695f53',yaw);
    }
  });
}
function sheet(W,y,Y,r,R,phase){
  const b=W.buf('clinicFlow',cx,cz);
  // Uneven spill over a round stone edge. The launch speed varies
  // along the circumference. All streams still meet the same water level.
  const landing=a=>R+.062*Math.sin(11*a+phase)+.027*Math.cos(27*a+phase);
  const P=(a,t)=>{
    const d=r+(landing(a)-r)*t;
    return [cx+d*Math.cos(a),y-(y-Y)*t*t,cz+d*Math.sin(a)];
  };
  for(let i=0;i<64;i++){
    const a=i*pi/32,A=a+pi/32;
    const spread=landing((a+A)/2)-r;
    const u=i/8+.021*Math.cos(5*a),v=(i+1)/8+.021*Math.cos(5*A);
    for(let j=0;j<6;j++){
      const t=j/6,T=(j+1)/6,h=(y-Y)*(t+T),d=Math.hypot(spread,h);
      b.quad(P(a,t),P(A,t),P(A,T),P(a,T),[h*Math.cos(a+pi/64)/d,spread/d,h*Math.sin(a+pi/64)/d],
        [[u,t],[v,t],[v,T],[u,T]],[1,1,1]);
    }
    // A low, feathered splash at each impact, avoiding intersecting boxes.
    const froth=(a,t)=>{
      const d=landing(a)+t*(.13+.056*Math.cos(23*a));
      return [cx+d*Math.cos(a),Y+.024+.064*(1-Math.abs(t)),cz+d*Math.sin(a)];
    };
    for(const side of [-1,1])
      b.quad(froth(a,0),froth(A,0),froth(A,side),froth(a,side),[0,1,0],
        [[u,0],[v,0],[v,.16],[u,.16]],[1,1,1]);
  }
}
function cascade(W){
  const y=W.ground(cx,cz)+.49;
  rim(W,lobes,y,true);
  coping(W,y);
  const lathe=(h,r,H,R,c)=>W.cyl('clinicBowl',cx,y+h,cz,r,H-h,c,48,R);
  for(const row of [[-.1,.41,.12,.48,granite],[.12,.48,.59,.28,marble],[.59,.28,.83,.52,granite],
    [.83,.52,1.13,1.26,marble],[1.13,1.26,1.24,1.30,granite],
    [1.23,.32,1.61,.17,marble],[1.61,.17,1.78,.33,granite],[1.78,.33,2.02,.69,marble],
    [2.02,.69,2.11,.71,granite],[2.11,.18,2.39,.10,marble]])lathe(...row);
  W.ball('clinicBowl',cx,y+2.41,cz,.153,marble,1.23);
  for(const [h,r,R,H,phase] of [[1.24,1.31,1.56,0,3],[2.11,.72,.94,1.25,11]]){
    W.cyl('clinicWater',cx,y+h,cz,r,.019,foam,48);
    sheet(W,y+h+.019,y+H,r,R,phase);
  }
}
// Clipped shrubs along the curved stone return seen beside the fountain.
// Keep the opening above the tactile strips free through to the inner drive.
function gardenReturns(W){
  const planting=[];
  for(const sign of [-1,1]){
    const path=[[8.22,-751.97],...arc(11.04,-750.56,2.82,2.82,pi,pi/2,9),[16.2,-747.74]]
      .map(([u,z])=>[hospitalAxis+sign*u,z]);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[X,Z]=path[i];
      const span=Math.hypot(X-x,Z-z),yaw=Math.atan2(z-Z,X-x),n=Math.ceil(span/.89);
      const mix=(a,b,t)=>a+(b-a)*t;
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=mix(x,X,t),v=mix(z,Z,t),h=W.ground(u,v);
        W.box('plain',u,h-.052,v,span/n+.03,.37,.79,'#96816c',yaw);
        W.box('plain',u,h+.318,v,span/n+.025,.086,.86,marble,yaw);
        W.box('hedge',u,h+.404,v,span/n+.066,.24,.68,'#526c32',yaw);
        planting.push({x:u,z:v,k:2,s:.61+.043*Math.cos(i+j*2),lift:.365,c:[1.15,1.08,.79]});
      }
      W.walls.push([x,z,X,Z]);
    }
  }
  return planting;
}

export function makeHospitalCourts(W){
  material(W);
  for(const [i,[[x,z],,[X,Z]]] of decks.entries()){
    const pavement=W.patch(x,z,X,Z,22,(g,w,h)=>{
      g.fillStyle='#d5c9b9';g.fillRect(0,0,w,h);
      const r=W.rng(613);
      for(let a=0;a<w;a+=.87)for(let b=0;b<h;b+=.58){
        g.fillStyle='rgba(103,93,82,'+(.085+.14*r())+')';g.fillRect(a,b,.83,.54);
      }
      for(const a of [1.32,w-1.62]){
        g.fillStyle='#d8ab54';g.fillRect(a,0,.31,h);
        g.fillStyle='#b79044';
        for(let b=0;b<h;b+=.42)for(let i=0;i<4;i++)g.fillRect(a+.031+i*.073,b,.032,.351);
      }
    },i===1?.071:.105,.86);
    if(i<2&&pavement?.material){
      // Reuse the paving map for the warm spill from the doorway. The gold
      // guide remains visible on the lit stone without an extra canvas.
      const m=pavement.material;
      m.emissiveMap=m.map;
      m.emissive.set('#ffdcac');
      m.emissiveIntensity=0;
      W.night.push([m,i===0?.105:.33,0]);
    }
  }
  for(const [[x,z],,[X,Z]] of beds.slice(0,2)){
    W.patch(x,z,X,Z,10,(g,w,h)=>{
      g.fillStyle='#c4b5a3';g.beginPath();g.roundRect(0,0,w,h,2.96);g.fill();
      g.fillStyle='#5e7e43';g.beginPath();g.roundRect(.38,.38,w-.76,h-.76,2.64);g.fill();
      const r=W.rng(619);
      for(let i=0;i<4100;i++){
        const a=.57+(w-1.14)*r(),b=.57+(h-1.14)*r();
        if(Math.hypot(Math.max(0,3.12-Math.min(a,w-a)),Math.max(0,3.12-Math.min(b,h-b)))>2.47)continue;
        g.fillStyle=i%2?'#acba6836':'#26392840';
        g.fillRect(a,b,.19,.11);
      }
    },.079,.93,false);
  }
  cascade(W);
  for(const p of west){
    const y=Math.max(...p.map(q=>W.ground(...q)))+.127;
    rim(W,p,y,false);
  }
  return trees.concat(northBays(W),gardenReturns(W));
}
