// 海晴居 · Watermark. The ring, crescents, scalloped channel and wave
// motif follow the overhead view. The low fan sign, palms, frog finials
// and cream coping are visible at ground level. Heights are estimates.
import * as T from './lib/three.module.min.js';

import {gardenWater,conchBank} from './haiqing-water.js';

const tau=Math.PI*2;
const cream='#e6d8bc',sand='#b69c7c',stone='#a38b77',iron='#303737';
const circle=(x,z,r,n=48)=>Array.from({length:n},(_,i)=>
  [x+r*Math.cos(tau*i/n),z+r*Math.sin(tau*i/n)]);
const pair=(p,i)=>p[(i+1)%p.length];

// The layout map and the in-game water, coping and collision edges all
// use these outlines in world metres. The round fountain is the last one.
const west=[[-759,98],[-754,98],[-754,102],[-750,102],[-750,104],
  [-739,104],[-739,105.6],[-730,105.6],[-730,107.3],[-722.3,107.3],
  [-722.3,112],[-724,115],[-726,118],[-727,123],[-731,125],[-734,129],
  [-742,132],[-739,126],[-739,121],[-741.5,118],[-741.5,115.5],[-746,113.8],
  [-751,113.8],[-759,111.5],[-764,111.5],[-761,108],[-759,105]];
const start=-668;
const first=[[-692,103.5],[-682,103.5],[-677,105],[start,105],
  [start,112],[-671,115],[-674,122],[-678,126],[-683,125],[-688,119],[-692,115]];
const channels=Array.from({length:7},(_,i)=>{
  const a=start+i*21.35+.23,b=a+20.89;
  const offset=Math.max(0,i-1)*.31;
  const north=104.5-offset,south=111.94-offset;
  const p=[];
  for(let j=0;j<=12;j++){
    const t=j/12;
    p.push([a+(b-a)*t,north-.98*Math.sin(t*Math.PI)**2]);
  }
  for(let j=12;j>=0;j--){
    const t=j/12;
    p.push([a+(b-a)*t,south-1.43*Math.sin(t*Math.PI)**2]);
  }
  return p;
});
const ringWater=circle(-706,148.3,3.92);
export const haiqingPools=()=>[west,first,...channels,ringWater];

function gardenKit(env){
  const {buf,ground,lin,walls,box,mats,waterMat}=env;
  // Share the animated lake normals with the much shallower tiled pools.
  mats.haiqingWater=new T.MeshStandardMaterial({normalMap:waterMat?.normalMap??null,
    normalScale:new T.Vector2(.19,.19),vertexColors:true,envMapIntensity:1.05,roughness:.085,metalness:.14});
  gardenWater(env);
  const face=(m,p,q,r,s,n,c,uv=[p,q,r,s].map(([x,,z])=>[x/2,z/2]))=>
    buf(m,p[0],p[2]).quad(p,q,r,s,n,uv,lin(c));
  function area(m,p,y,c){
    const b=buf(m,...p[0]),k=b.nv;
    const triangles=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
    const rgb=lin(c);
    for(const [x,z] of p)b.v(x,y,z,0,1,0,x/5,z/5,...rgb);
    for(const [a,d,e] of triangles)b.tri(k+a,k+d,k+e);
  }
  function rail(m,[x,z],[X,Z],y,w,h,c){
    box(m,(x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z)+.015,h,w,c,Math.atan2(z-Z,X-x));
  }
  // Allow retaining walls to continue into the ground on the low side.
  function rim(p,y,colour,barrier=false){
    for(const [i,a] of p.entries()){
      const b=pair(p,i),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
      const top=([x,z])=>[x,y,z],bottom=([x,z])=>[x,Math.min(y-.36,ground(x,z)-.42),z];
      face('plain',bottom(a),bottom(b),top(b),top(a),[dz/l,0,-dx/l],colour,
        [[0,0],[l/2,0],[l/2,.48],[0,.48]]);
      if(barrier)walls.push([...a,...b]);
    }
  }
  function basin(p,y){
    area(p===ringWater?'haiqingRound':'haiqingWater',p,y,'#387687');
    rim(p,y+.14,sand,true);
    for(const [i,a] of p.entries())rail('plain',a,pair(p,i),y-.04,.36,.23,cream);
  }
  function level(p){
    return Math.max(...p.flatMap((a,i)=>{
      const [x,z]=pair(p,i);
      return [ground(...a),ground((a[0]+x)/2,(a[1]+z)/2)];
    }))+.1;
  }
  // Small enamel ornaments and spray tubes use the same chunk batches.
  function mesh(m,g,x,y,z,c,scale=[1,1,1],turn=0){
    const b=buf(m,x,z),k=b.nv,col=lin(c);
    const {position:p,normal:n}=g.attributes;
    const R=new T.Matrix4().makeRotationY(turn).scale(new T.Vector3(...scale));
    const N=new T.Matrix3().getNormalMatrix(R),pt=new T.Vector3(),nm=new T.Vector3();
    for(let i=0;i<p.count;i++){
      pt.fromBufferAttribute(p,i).applyMatrix4(R);
      nm.fromBufferAttribute(n,i).applyMatrix3(N).normalize();
      b.v(x+pt.x,y+pt.y,z+pt.z,nm.x,nm.y,nm.z,pt.x,pt.y,...col);
    }
    if(g.index)for(const i of g.index.array)b.tri(k+i);
    else for(let j=0;j<p.count;j++)b.tri(k+j);
  }
  const globe=new T.SphereGeometry(1,9,6);
  const bead=(x,y,z,c,a,b,d,turn)=>mesh('white',globe,x,y,z,c,[a,b,d],turn);
  return {...env,area,face,rail,level,basin,mesh,bead,rim};
}

function fountain({basin,area,rim,mesh,ground,bead,face},plants){
  const x=-706,z=148.3,h=ground(x,z);
  // The parked cars straddle the inside edge of the circular drive.
  // Continue a paved apron under the inner wheels, matching road grade.
  const island=circle(x,z,6.86,48);
  const down=([X,Z])=>[X,ground(X,Z)+.139,Z];
  const apron=circle(x,z,10.88,48);
  for(const [i,p] of island.entries())face('pave',down(p),down(pair(island,i)),
    down(pair(apron,i)),down(apron[i]),[0,1,0],'#af9d88');
  area('pave',island,h+.29,'#c9b7a6');
  rim(island,h+.29,stone,true);
  for(const [r,y,c] of [[5.75,.4,cream],[5.49,.47,'#677741']]){
    const ring=circle(x,z,r);
    area('plain',ring,h+y,c);
    rim(ring,h+y,c);
  }
  basin(ringWater,h+.74);
  for(let i=0;i<38;i++){
    const a=i*tau/38,X=x+Math.cos(a)*4.88,Z=z+Math.sin(a)*4.88;
    plants.push({x:X,z:Z,k:2,s:.96,c:i%3?[.97,1.23,.74]:[1.4,1.42,.86]});
  }
  mesh('plain',new T.CylinderGeometry(.79,1.03,.54,28),x,h+.91,z,cream);
  for(const [r,t,y,c] of [[.955,.075,.805,stone],[.886,.087,1.13,sand],[.84,.068,1.2,cream],[.51,.068,1.244,stone]]){
    mesh('plain',new T.CylinderGeometry(r,r+.027,t,28),x,h+y,z,c);
  }
  bead(x,h+1.42,z,'#e7ede7',.47,.47,.47);
  const splash=new T.TubeGeometry(new T.QuadraticBezierCurve3(
    new T.Vector3(.74,.42,0),new T.Vector3(2.1,2.33,0),new T.Vector3(3.02,-.05,0)),12,.028,5);
  const nozzle=new T.CylinderGeometry(.045,.066,.195,7).rotateZ(-.65);
  const spray=new T.SphereGeometry(1,6,4);
  for(let i=0;i<14;i++){
    const angle=tau*i/14,dx=Math.cos(angle),dz=-Math.sin(angle);
    mesh('haiqingJets',splash,x,h+.74,z,'#badfe9',[1,1,1],angle);
    mesh('metal',nozzle,x+.818*dx,h+1.276,z+.818*dz,'#927552',[1,1,1],angle);
    for(let j=0;j<5;j++){
      const a=j*2.4+i,r=.133*Math.sin(j*4.2+i);
      mesh('haiqingJets',spray,x+2.986*dx+Math.sin(a)*r,h+.75,z+2.986*dz+Math.cos(a)*r,
        '#ccedee',[.046,.042+.049*Math.cos(i+j)**2,.038]);
    }
  }
}

// The west lawn steps down into a shallow blue basin. Low stone piers and
// railings follow the backs of the apartments, leaving the lawn open.
function pools(k,plants){
  const {basin,level,ground,rail,box,bead,mesh,walls}=k;
  const y=level(west);
  basin(west,y);
  conchBank(k,y);
  // White arum sculptures rise at the three projecting coping corners.
  for(const [x,z] of [west[2],west[6],west[8]]){
    bead(x,y+.56,z,'#326c4d',.26,.53,.28);
    for(let i=0;i<3;i++){
      const a=tau*i/3,d=.29;
      bead(x+d*Math.cos(a),y+1.01,z+d*Math.sin(a),'#fffbea',.19,.41,.14,a);
    }
  }
  // A roughly four-metre grade change rules out a single water plane.
  // Join level reaches at the weirs visible from the west end.
  const Y=level(first);
  basin(first,Y);
  for(const x of [-690.6,-687.8]){
    const z=104.75;
    box('plain',x,Y-.45,z-1.24,1.1,1.24,1.1,stone);
    box('pave',x,Y+.79,z-1.24,1.26,.17,1.26,cream);
    for(const [t,w,c] of [[.96,1.12,stone],[1.02,.99,cream],[1.08,.83,sand]])
      box('plain',x,Y+t,z-1.24,w,.068,w,c);
    const green='#286e50';
    bead(x,Y+1.22,z-1.24,green,.28,.2,.32);
    bead(x,Y+1.22,z-1.03,'#cca859',.19,.14,.17);
    bead(x,Y+1.41,z-.99,green,.24,.17,.21);
    for(const sx of [-1,1]){
      bead(x+.186*sx,Y+1.21,z-1.007,green,.06,.155,.068);
      bead(x+.189*sx,Y+1.135,z-.944,green,.065,.039,.141);
      bead(x+.273*sx,Y+1.144,z-1.43,green,.091,.046,.23);
      bead(x+.132*sx,Y+1.56,z-.91,'#d8d292',.066,.065,.064);
      bead(x+.132*sx,Y+1.56,z-.86,iron,.039,.038,.037);
      bead(x+.235*sx,Y+1.18,z-1.29,green,.115,.097,.28);
    }
  }
  const rocks=new T.DodecahedronGeometry(1);
  for(const [i,p] of channels.entries()){
    const a=p[0][0],south=p.at(-1)[1];
    const l=level(p);
    basin(p,l);
    for(let j=0;j<3;j++)if(i%2||j===0)
      mesh('plain',rocks,a+7+j*1.04,l+.115,south-1.35,'#8c8274',[.91,.53,.62],i+j*.7);
  }
  const fence=(a,b)=>{
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);
    for(let j=0;j<=n;j++){
      const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,h=ground(x,z);
      box('plain',x,h-.35,z,.42,2.05,.42,stone);
      box('plain',x,h+1.57,z,.53,.14,.53,cream);
      box('plain',x,h+1.76,z,.48,.092,.48,sand);
      if(j===n)break;
      const end=[x+(b[0]-a[0])/n,z+(b[1]-a[1])/n];
      const base=Math.max(h,ground(...end));
      rail('plain',[x,z],end,base-.44,.26,.81,sand);
      rail('rail',[x,z],end,base+.37,.05,1.11,iron);
      rail('metal',[x,z],end,base+1.46,.069,.065,iron);
      walls.push([x,z,...end]);
    }
  };
  fence([-767,116.4],[-747,116.4]);
  fence([-665,114.8],[-608,113.7]);
  fence([-607,113.2],[-521,112.2]);
}

// Palms run along the long channel and gather in smaller clumps behind
// the fan and along the inside banks. Break the canopy at the coping.
export function haiqingBanks(){
  const plants=Array.from({length:20},(_,i)=>({
    x:-686+i*8.45,z:99.15-i*.076,k:1,s:1.03+(i%3)*.069
  }));
  for(const [x,z,s] of [
    [-719.6,103.3,1.18],[-723.2,103.1,1.3],[-726.4,101.5,1.02],
    [-732.7,100.8,1.16],[-739.3,100.6,.96],[-746.6,99.4,1.09],
    [-719.6,111.9,1.24],[-720.6,117.9,1.08],[-724.1,123.8,1.22],
    [-729.2,129.2,1.18],[-734.5,133.3,1.03],[-695.3,105.8,1.21],
    [-695.6,112.3,1.16],[-693.4,119.8,1.01],[-688.7,124.2,1.28],
    [-685.2,128.6,.98],[-711,171.8,1.14],[-718.5,185.2,1.3],
    [-701.7,169.4,1.27],[-693.2,174,1.08],[-693.7,193.2,1.18]
  ])plants.push({x,z,k:1,s});
  for(const [x,z,s] of [
    [-723.5,130.2,.85],[-730.4,133.5,.7],[-693.1,128.7,.91],
    [-682.1,133.8,.83],[-695.6,168.8,.87],[-706,170.2,.66],[-724.6,188.2,.59]
  ])plants.push({x,z,k:0,s});
  // Low foliage along the water, with gaps for the white sculptures.
  const line=(x,z,X,Z,n)=>{
    for(let i=0;i<=n;i++){
      const t=i/n,s=.72+.19*Math.sin(1.17*i+x);
      plants.push({x:x+(X-x)*t,z:z+(Z-z)*t,k:2,s,c:i%4?[1.12,1.44,.88]:[1.77,1.7,.67]});
    }
  };
  line(-720,108,-721.5,114,7);
  line(-721.5,114,-725.6,121.8,10);
  line(-727.5,124.7,-732.2,129.1,8);
  line(-694,104,-693.8,115,12);
  line(-693.8,115,-689.6,121.8,9);
  line(-689.6,121.8,-683.9,127,8);
  line(-695.7,166.2,-689.3,175.8,14);
  line(-730.4,186.1,-722.1,186.2,10);
  // Narrow planted median between the two entrance lanes.
  line(-707.91,98,-707.65,125.6,35);
  return plants;
}

// A low, fluted fan on the planted west bank. The two faces share one
// cutout. Offset blue lettering picks out the relief against its ribs.
function gate({cv,tx,mats,night,face,ground,box,walls},plants){
  const [c,g]=cv(768,576);
  const tips=[[29,517],[74,401],[93,313],[172,273],[198,142],[267,42],
    [365,60],[483,108],[578,171],[662,258],[717,362],[742,469],[702,535]];
  const base=[339,543];
  g.lineJoin='round';g.lineCap='round';
  g.beginPath();
  g.moveTo(...base);
  g.lineTo(...tips[0]);
  for(let i=1;i<tips.length;i++){
    const [x,y]=tips[i],[u,v]=tips[i-1];
    g.quadraticCurveTo((x+u-678)*.584+339,(y+v-1086)*.584+543,x,y);
  }
  g.closePath();
  g.fillStyle='#92afa3';g.fill();
  g.lineWidth=15;g.strokeStyle='#fffdeb';g.stroke();
  for(const [x,y] of tips.slice(1,-1)){
    g.beginPath();g.moveTo(...base);
    g.quadraticCurveTo(285+(x-339)*.26,380+(y-355)*.29,x,y);
    g.stroke();
  }
  g.shadowColor='#234e52';g.shadowBlur=4;g.shadowOffsetX=4;g.shadowOffsetY=6;
  g.fillStyle='#2686b1';g.textAlign='center';
  g.font='bold 84px "Noto Sans CJK SC","PingFang SC",sans-serif';
  [...'海晴居'].forEach((s,i)=>g.fillText(s,306,156+91*i));
  g.font='bold italic 86px Georgia,serif';g.fillText('Watermark',521,441,399);
  const map=tx(c);
  const mat=mats.haiqingFan=new T.MeshStandardMaterial({alphaTest:.46,map,roughness:.57,
    emissiveMap:map,emissive:0xffffff,emissiveIntensity:0});
  night.push([mat,.43]);
  const X=-722.4,Z=100,b=ground(X,Z);
  box('plain',X,b-.27,Z,3.55,.71,.67,stone);
  box('pave',X,b+.44,Z,3.67,.13,.78,cream);
  walls.push([X-1.8,Z,X+1.8,Z]);
  for(const sign of [-1,1]){
    const pt=(u,v)=>[X+u*sign,b+.34+v,Z+sign*.081];
    face('haiqingFan',pt(-2,0),pt(2,0),pt(2,3),pt(-2,3),[0,0,sign],
      '#ffffff',[[0,0],[1,0],[1,1],[0,1]]);
  }
  for(const [z,colour,size] of [[101.25,[1.72,.62,.53],.92],
    [98.93,[1.11,1.38,.77],.68],[97.93,[1.84,1.71,.46],.61]]){
    for(let i=-5;i<=5;i++)plants.push({x:X+i*.84,z,k:2,c:colour,s:size});
  }
}

// Only the curving pale roof edge is legible from above. Treat the
// structure as an open shelter. The seats and posts are inferred.
function shelter({ground,face,box,walls,rail,area,mesh}){
  const X=-729,Z=181.6,y=ground(X,Z)+3.59;
  const pt=(i,r)=>[X+r*Math.sin(i*Math.PI/48),Z-r*Math.cos(i*Math.PI/48)];
  const at=([x,z],y)=>[x,y,z];
  const ring=[];
  for(let i=0;i<=24;i++)ring.push(pt(i,16.7));
  for(let i=24;i>=0;i--)ring.push(pt(i,8.1));
  area('plain',ring,y,'#9f6a52');
  area('white',ring,y-.27,'#f3ebdb');
  for(const [i,a] of ring.entries()){
    const b=pair(ring,i),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    face('plain',at(a,y-.27),at(b,y-.27),at(b,y),at(a,y),[dz/l,0,-dx/l],sand);
    rail('white',a,b,y-.06,.29,.23,cream);
  }
  for(let i=1;i<=23;i+=5.5){
    for(const r of [8.95,15.92]){
      const [x,z]=pt(i,r),h=ground(x,z);
      box('plain',x,h-.3,z,.45,y-h+.04,.45,'#eadfcc');
      box('plain',x,h-.2,z,.59,.79,.59,stone);
      box('white',x,y-.52,z,.63,.25,.63,cream);
      walls.push([x-.29,z,x+.29,z]);
    }
    if(i===23)continue;
    const [x,z]=pt(i+2.75,15.1),h=ground(x,z),turn=-(i+2.75)*Math.PI/48;
    for(const s of [-1,1])box('plain',x+s*Math.cos(turn),h-.24,z-s*Math.sin(turn),.25,.67,.58,stone,turn);
    box('plain',x,h+.43,z,2.76,.12,.59,cream,turn);
  }
  // Keep the planter outside the inner colonnade, with a clear gap for
  // walkers between the cap and the column bases.
  const x=-726.3,z=178.3,h=ground(x,z);
  mesh('plain',new T.CylinderGeometry(3.18,3.18,.89,32),x,h+.23,z,sand);
  mesh('plain',new T.CylinderGeometry(3.29,3.29,.16,32),x,h+.71,z,cream);
  const planter=circle(x,z,3.23,20);
  planter.forEach((a,i)=>walls.push([...a,...pair(planter,i)]));
  return {x,z,s:1.27,k:1};
}

function waves({ground,face}){
  // The pale ribbons read as paving from above. Drape the bands in
  // metre-wide strips, with no underlying slab to poke through a slope.
  const n=30;
  function col(i){
    const t=i/n,a=t*Math.PI,x=-712.5+23.5*t;
    const z=183.38+Math.sin(3*a-.82)*.93;
    const spread=3.88+Math.sin(a)*4.22;
    const point=h=>[x,ground(x,h)+.098,h];
    return [-1,-.94,-.44,-.365,.03,.115,.44,.52,.95,1]
      .map((v,j)=>point(z+v*spread+(j>1&&j<8?Math.sin(a*3.21+j*.1)*1.15:0)));
  }
  const palette=['#cbb08e','#85b6bf','#f1ede1','#81b2bf','#f4f3e6','#72a0ac','#f5f0dc','#8eb5b8','#cbb08e'];
  for(let i=0;i<n;i++){
    const a=col(i),b=col(i+1);
    palette.forEach((c,j)=>face('pave',a[j],a[j+1],b[j+1],b[j],[0,1,0],c));
  }
}

export function makeHaiqingPark(env,sites){
  if(!sites.length)return [];
  const kit=gardenKit(env),plants=haiqingBanks();
  fountain(kit,plants);
  pools(kit,plants);
  gate(kit,plants);
  plants.push(shelter(kit));
  waves(kit);
  return plants;
}
