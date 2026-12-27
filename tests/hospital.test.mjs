import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {hospitalSite,hospitalMap,hospitalBlocked,hospitalAxis,courtLift,
  makeHospitalCourts} from '../hospital-courts.js';
import {junctionBlocked,makeHospitalJunction} from '../hospital-junction.js';
import {hospitalSteps,makeHospitalEast,hospitalFanlight} from '../hospital-east.js';
import {litHospital} from '../hospital-lighting.js';
import {MeshStandardMaterial,PerspectiveCamera,Texture,Vector3} from '../lib/three.module.min.js';
import {hospitalTrip,hospitalView,hospitalSpeed,hospitalLook} from '../hospital-ride.js';

W.setData(data);
W.prepRoads();
const {D,roads,ground,roadGap}=W;
const close=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const finite=(...values)=>assert.ok(values.every(Number.isFinite));

// Match the two-metre perimeter sampling in world.makeBuildings.
const [,floors,,,ring,,part]=D.buildings[919],p=W.pts(ring);
let lo=-Infinity;
for(const [i,[x,z]] of p.entries()){
  const [X,Z]=p[(i+1)%p.length],n=Math.ceil(Math.hypot(X-x,Z-z)/2);
  for(let j=0;j<n;j++)lo=Math.max(lo,ground(x+(X-x)*j/n,z+(Z-z)*j/n)+.25);
}
const tower={p,lo,top:lo+part.height,floors,podium:part.podium};
const [east,west]=p.slice(4,6);
const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
const C=(east[0]-west[0])/length,S=(west[1]-east[1])/length;
const point=(u,d)=>[hospitalAxis+u*C-d*S,(east[1]+west[1])/2-u*S-d*C];
const level=(x,z)=>ground(x,z)+hospitalSteps(x,z,ground,lo);

const buffers=new Map(),boxes=[],walls=[],solids=[],signs=[],patches=[];
const contours=[],tiles=[];
const pen={
  fillRect(x,z,w,h){if(w===.162)tiles.push([x,z])},
  beginPath(){this.path=[]},lineTo(x,z){this.path.push([x,z])},
  closePath(){},stroke(){contours.push({path:this.path,width:this.lineWidth})},
  roundRect(){},fill(){}
};
const env={...W,walls,mats:{lobbyGlass:{}},waterMat:{normalMap:null},night:[],cv:()=>[{},pen],tx:()=>({}),
  buf(m){
    if(!buffers.has(m))buffers.set(m,new W.Buf());
    return buffers.get(m);
  },
  box(m,x,y,z,w,h,d,c,yaw=0,tilt=0){
    finite(x,y,z,w,h,d,yaw,tilt);
    assert.ok(Math.min(w,h,d)>0);
    boxes.push({m,x,y,z,w,h,d,yaw});
  },
  solid(x,z,w,d,yaw=0){finite(x,z,w,d,yaw);solids.push({x,z,w,d,yaw})},
  sign(text,x,y,z,yaw,w,h){finite(x,y,z,yaw,w,h);signs.push({text,x,y,z,yaw})},
  cyl(m,x,y,z,r,h,c,n,R=r){finite(x,y,z,r,h,R);assert.ok(h>0&&roadGap(x,z)>Math.max(r,R))},
  ball(m,x,y,z,r){finite(x,y,z,r);assert.ok(roadGap(x,z)>r)},
  patch(x,z,X,Z,scale,draw,lift){
    finite(x,z,X,Z,scale,lift);
    draw(pen,X-x,Z-z);
    patches.push({x,z,X,Z,lift});
  }
};
const plants=makeHospitalCourts(env);
makeHospitalEast(env,tower);

test('the north campus requires the profiled towers and both mapped drives',()=>{
  assert.ok(hospitalSite(D)&&D.hospitalNorth);
  assert.ok(!hospitalSite(data));
  for(const i of [919,921]){
    assert.ok(!hospitalSite({...D,buildings:D.buildings.with(i,data.buildings[i])}));
  }
  for(const i of [604,613]){
    const road=D.roads[i],shape=road[5];
    const shifted=road.with(5,shape.with(0,shape[0]+1));
    assert.ok(!hospitalSite({...D,roads:D.roads.with(i,shifted)}));
  }
});

test('portal, fountain and cascade supply finite indexed meshes and north-facing signs',()=>{
  for(const [name,b] of buffers){
    assert.ok(b.ni>0&&b.ni%3===0,name);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite),name);
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite),name);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv),name);
  }
  assert.ok(buffers.get('clinicWater').ni>0&&buffers.get('clinicFlow').nv>0);
  assert.ok(env.mats.clinicFlow.transparent&&!env.mats.clinicFlow.depthWrite);
  assert.ok(env.night.some(([m])=>m===env.mats.clinicLight));
  // From the north, the east half of each split inscription reads first.
  const text=pattern=>signs.filter(s=>pattern.test(s.text)).sort((a,b)=>b.x-a.x)
    .map(s=>s.text.replaceAll(' ','')).join('');
  assert.equal(text(/[祈医]/),'祈福医院');
  assert.equal(text(/[A-Z]/),'CLIFFORDHOSPITAL');
  assert.ok(signs.every(s=>Math.cos(s.yaw)<-.99));
  close(signs.find(s=>!s.text).x,hospitalAxis,.1);
  const door=buffers.get('lobbyGlass'),fan=buffers.get('foyer');
  assert.ok(Math.min(...Array.from({length:door.nv},(_,i)=>door.P[i*3+1]))<lo+.2);
  let crest=0,edge=0;
  for(let i=0;i<fan.nv;i++){
    const x=fan.P[i*3],height=fan.P[i*3+1]-lo;
    if(Math.abs(x-hospitalAxis)>7.9)edge=Math.max(edge,height);
    else crest=Math.max(crest,height);
  }
  assert.ok(edge>14&&crest>edge+1);
  // Keep the full-width stone header from covering the crown of the glass.
  const y=lo+crest-.12;
  assert.ok(!boxes.some(b=>b.w>=16&&b.y<y&&b.y+b.h>y&&b.z-b.d/2<point(0,1.326)[1]));
});

test('the riding surface follows the landing and the eight illuminated stair treads',()=>{
  const treads=boxes.filter(b=>b.w>12&&b.w<13&&b.d<.5&&b.h<.08&&b.m==='plain')
    .sort((a,b)=>b.z-a.z);
  assert.equal(treads.length,8);
  close(level(...point(0,4)),lo+.05);
  const occupied=(x,z)=>solids.some(b=>{
    const u=x-b.x,v=z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
    return Math.abs(u*c-v*s)<=b.w/2&&Math.abs(u*s+v*c)<=b.d/2;
  });
  assert.ok(occupied(...point(0,1.17)));
  for(let d=1.5;d<11.2;d+=.2)
    for(const u of [-5,0,5])assert.ok(!occupied(...point(u,d)));
  for(const [i,t] of treads.entries()){
    const top=t.y+t.h;
    if(i){
      const step=treads[i-1].y+treads[i-1].h-top;
      assert.ok(step>.12&&step<.2);
    }
    // The contact surface is a continuous ramp. At a tread midpoint it
    // is within half a riser of the upper lip, including the marble nose.
    const h=level(t.x,t.z);
    assert.ok(top>=h&&top-h<.10);
    for(const u of [-5,5])close(level(t.x+C*u,t.z-S*u),h);
  }
  let previous=level(...point(0,1));
  for(let d=1.05;d<11;d+=.05){
    const h=level(...point(0,d));
    assert.ok(previous-h>=-1e-6&&previous-h<.025);
    previous=h;
  }
  close(level(...point(0,11.05)),previous,.03);
  close(hospitalSteps(...point(0,12),ground,lo),0);
});

test('all basin rims have collision edges and stay clear of the drives and both entrances',()=>{
  assert.equal(hospitalMap.pools.length,3);
  const water=buffers.get('clinicWater');
  for(let i=0;i<water.nv;i++){
    const [x,y,z]=water.P.subarray(i*3,i*3+3);
    assert.ok(y>ground(x,z)+courtLift(x,z));
  }
  for(const ring of hospitalMap.pools){
    for(const [i,[x,z]] of ring.entries()){
      const [X,Z]=ring[(i+1)%ring.length];
      assert.ok(walls.some(([a,b,c,d])=>x===a&&z===b&&X===c&&Z===d));
      const n=Math.ceil(Math.hypot(X-x,Z-z)/.3);
      for(let j=0;j<n;j++){
        const u=x+(X-x)*j/n,v=z+(Z-z)*j/n;
        assert.ok(roadGap(u,v)>.38);
        if(u< -340)assert.ok(Math.abs(u+377.7)>6);
        else assert.ok(v< -742.62);
      }
    }
  }
  for(const {x,z,w,d,yaw} of solids){
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2]){
      const X=x+u*Math.cos(yaw)+v*Math.sin(yaw),Z=z-u*Math.sin(yaw)+v*Math.cos(yaw);
      assert.ok(roadGap(X,Z)>.1);
    }
  }
  for(const {x,z,X,Z,lift} of patches){
    for(const u of [x,X])for(const v of [z,Z])assert.ok(roadGap(u,v)>0);
    // Sample the exposed paving beside the raised stair and basin.
    const a=x+.85,b=(z+Z)/2;
    if(hospitalMap.decks.some(p=>W.inside(p,a,b)))
      close(Math.max(courtLift(a,b),hospitalSteps(a,b,ground,lo)),lift);
  }
  for(const {x,z} of plants){
    assert.ok(roadGap(x,z)>1);
    assert.ok(Math.abs(x-hospitalAxis)>7.5);
    assert.ok(!hospitalMap.pools.some(p=>W.inside(p,x,z)));
  }
  const masks=[...hospitalMap.pools,...hospitalMap.decks];
  for(const [a,b,k] of D.items){
    const x=a/10,z=b/10;
    if(masks.some(p=>W.inside(p,x,z)))assert.ok(hospitalBlocked({x,z,k}),[x,z,k].join());
  }
});

test('the hospital guide follows drive 613 past No. 1 to the No. 2 fountain axis',()=>{
  const trip=hospitalTrip(roads),r=roads[613];
  assert.ok(trip&&hospitalSpeed>1&&hospitalSpeed<=2.1);
  for(const stale of [null,{...r,one:1},{...r,len:230},{...r,p:r.p.map(([x,z])=>[x+1,z])}])
    assert.equal(hospitalTrip(roads.with(613,stale)),null);
  close(trip.length,197,.05);
  for(const leg of trip.segments)assert.ok(leg.r===r&&leg.dir===1);
  let prev=hospitalView(0,trip.length);
  for(let d=.25;d<trip.length;d+=.25){
    const [x,z]=trip.point(d),[X,Z]=W.at(r,103.2+d);
    close(x,X);close(z,Z);
    close(courtLift(x,z),0);
    close(hospitalSteps(x,z,ground,lo),0);
    const view=hospitalView(d,trip.length-d);
    assert.ok(Math.abs(view.pan-prev.pan)*4*hospitalSpeed<.13);
    assert.ok(Math.abs(view.tilt-prev.tilt)*4*hospitalSpeed<.06);
    prev=view;
  }
  for(const [d,X,Z] of [[62,-377.7,-746.2],[trip.length,hospitalAxis,-724.65],
    [trip.length,-241.6,-758.6]]){
    const [x,z]=trip.point(d),view=hospitalView(d,trip.length-d);
    const yaw=trip.segments.find(s=>s.to>=d).heading-view.pan;
    assert.ok(Math.cos(yaw-Math.atan2(X-x,z-Z))>.99);
    assert.ok(view.tilt>.2&&view.tilt<.6);
  }
});

test('the two flared frames keep kerbs clear and the roadside name faces the turn',()=>{
  const pillars=[],inscriptions=[],mesh=new W.Buf();
  makeHospitalJunction({...env,buf:()=>mesh,solid:(...a)=>pillars.push(a),sign:(...a)=>inscriptions.push(a)});
  assert.equal(pillars.length,3);
  assert.ok(mesh.ni>0&&mesh.ni<12000);
  assert.ok(mesh.P.subarray(0,mesh.nv*3).every(Number.isFinite));
  for(const [x,z,w,d,a=0] of pillars){
    for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){
      const X=x+u*Math.cos(a)+v*Math.sin(a),Z=z-u*Math.sin(a)+v*Math.cos(a);
      assert.ok(roadGap(X,Z)>.75);
      assert.ok(junctionBlocked({x:X,z:Z,k:0}));
      assert.ok(!junctionBlocked({x:X,z:Z,k:4}));
    }
  }
  assert.equal(inscriptions.length,3);
  const [title,x,y,z,angle]=inscriptions[1];
  assert.equal(title.replaceAll(' ',''),'祈福医院');
  assert.equal(inscriptions[2][0],'CLIFFORD HOSPITAL');
  const dx=-167.5-x,dz=-863-z;
  assert.ok((dx*Math.sin(angle)+dz*Math.cos(angle))/Math.hypot(dx,dz)>.7);
  assert.ok(y>ground(x,z)+2);
});

test('the hospital gate view frames the flared crown, split inscription and both tower crests',()=>{
  const {x,z,yaw,p,d,focus,fov}=hospitalLook('#hospitalgate'),y=ground(x,z)+focus;
  const cam=new PerspectiveCamera(fov,404/256,.05,500);
  cam.position.set(x+d*Math.sin(yaw)*Math.cos(p),y+d*Math.sin(p),z+d*Math.cos(yaw)*Math.cos(p));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();
  const screen=([x,y,z],u,v)=>{
    const a=new Vector3(x,y,z).project(cam);
    assert.ok(a.z<1&&Math.hypot((1+a.x)*202-u,(1-a.y)*128-v)<15,[a.x,a.y,u,v]);
  };
  const inscriptions=[],frames=[],flowers=new W.Buf();
  makeHospitalJunction({...env,sign:(text,...p)=>inscriptions.push(p),buf:(material,x,z)=>{
    if(material==='white')return flowers;
    const mesh=new W.Buf();
    frames.push({x,z,mesh});
    return mesh;
  }});
  assert.equal(frames.length,2);
  for(const {x,z,mesh} of frames){
    let top=-Infinity;
    for(let i=0;i<mesh.nv;i++){
      const [a,y,b]=mesh.P.subarray(3*i,3*i+3);
      top=Math.max(top,y);
      if(roadGap(a,b)<=0)assert.ok(y>ground(a,b)+5);
    }
    if(x< -150)screen([x,top,z],48,127);
  }
  // Measured in the hospital's 404 × 256 daytime photograph.
  screen(inscriptions[0],94,216);
  screen(inscriptions[1],151,210);
  screen(inscriptions[2],151,225);
  screen([hospitalAxis,tower.top,-724.65],152,55);
  const west=W.pts(D.buildings[920][4]);
  const high=Math.max(...west.map(p=>ground(...p)))+.25+D.buildings[920][6].height;
  screen([west[3][0],high,west[3][1]],280,126);
  assert.ok(flowers.nv>0);
  for(let i=0;i<flowers.nv;i++){
    const [a,y,b]=flowers.P.subarray(i*3,i*3+3);
    const lift=y-ground(a,b);
    assert.ok(lift>.25&&lift<.47&&roadGap(a,b)>1);
  }
});

test('the near crown retains an open sightline above the low roadside planting',()=>{
  for(const [x,z] of [[-175.9,-852.8],[-172.3,-847]]){
    assert.ok(junctionBlocked({x,z,k:0}));
    assert.ok(!junctionBlocked({x,z,k:2}));
  }
  assert.ok(!junctionBlocked({x:-168,z:-844,k:0}));
});

test('two short parking rows leave the axial walk and existing bays open',()=>{
  const parked=plants.filter(t=>t.k===4);
  assert.equal(parked.length,10);
  for(const {x,z} of parked){
    assert.ok(x< -383||x> -370);
    assert.ok(D.bays.every(([X,Z])=>Math.hypot(X/10-x,Z/10-z)>4.8));
    for(const dx of [-1.12,1.12])for(const dz of [-2.6,2.6]){
      assert.equal(courtLift(x+dx,z+dz),.102);
      assert.ok(roadGap(x+dx,z+dz)>.38);
      assert.ok(hospitalBlocked({x:x+dx,z:z+dz,k:2}));
    }
  }
  assert.equal(courtLift(-377,-776),0);
});

test('the fountain crest closes at each miter and both spillways land inside their bowls',()=>{
  const x=-241.6,z=-758.6,y=ground(x,z)+.49;
  const bowl=buffers.get('clinicBowl'),flow=buffers.get('clinicFlow');
  const crest=new Map();
  for(let i=0;i<bowl.nv*3;i+=3){
    if(Math.abs(bowl.P[i+1]-y-.222)>.001)continue;
    const key=[bowl.P[i],bowl.P[i+2]].join(',');
    crest.set(key,(crest.get(key)??0)+1);
  }
  assert.ok(crest.size>128);
  for(const n of crest.values())assert.equal(n,4,'each crest corner joins four faces');
  for(const [h,R] of [[0,1.56],[1.25,.94]]){
    const hits=new Set();
    for(let i=0;i<flow.nv*3;i+=3){
      if(Math.abs(flow.P[i+1]-y-h)>.001)continue;
      const r=Math.hypot(flow.P[i]-x,flow.P[i+2]-z);
      assert.ok(Math.abs(r-R)<.093);
      hits.add(r.toFixed(2));
    }
    assert.ok(hits.size>10,'uneven spread over the lip');
  }
  for(const m of [env.mats.clinicWater,env.mats.clinicFlow,env.mats.clinicBowl])
    assert.ok(env.night.some(([mat,bright,day])=>m===mat&&bright>day));
});

test('two curved planted walls stop short of the guide strips and the inner drive',()=>{
  const ends=walls.filter(([,z,,Z])=>z>=-752&&Z>=-752&&z< -747&&Z< -747);
  assert.ok(ends.length>=18);
  for(const [x,z,X,Z] of ends){
    assert.ok((x-hospitalAxis)*(X-hospitalAxis)>0);
    for(const [u,v] of [[x,z],[X,Z]]){
      assert.ok(roadGap(u,v)>5);
      assert.ok(Math.abs(u-hospitalAxis)>8);
    }
  }
  for(const sign of [-1,1]){
    const shrubs=plants.filter(t=>t.k===2&&t.z>=-752&&t.z< -747&&sign*(t.x-hospitalAxis)>0);
    assert.ok(shrubs.length>10);
    assert.ok(shrubs.every(t=>t.lift>.31&&t.lift<.41));
  }
});

test('the dark paving border tracks the four-lobed basin clear of both guide strips',()=>{
  const [[x,z],,[X]]=hospitalMap.decks[0];
  assert.ok(tiles.length>400);
  assert.ok(contours.length>=2);
  for(const {path,width} of contours){
    assert.equal(path.length,hospitalMap.pools[0].length);
    for(const [i,[u,v]] of path.entries()){
      const [a,b]=hospitalMap.pools[0][i];
      close(u+x,a);close(v+z,b);
      assert.ok(u-width/2>1.63&&u+width/2<X-x-1.63);
    }
  }
});

test('the fluted pedestal narrows above the pool and carries outward-facing normals',()=>{
  const bowl=buffers.get('clinicBowl'),y=ground(-241.6,-758.6)+.49;
  const row=h=>{
    const radii=[];
    for(let i=0;i<bowl.nv;i++){
      const [x,Y,z]=bowl.P.subarray(i*3,i*3+3);
      if(Math.abs(Y-y-h)>.001)continue;
      const u=x+241.6,v=z+758.6;
      assert.ok(bowl.N[i*4]*u+bowl.N[i*4+2]*v>0);
      radii.push(Math.hypot(u,v));
    }
    assert.ok(radii.length>60);
    return radii;
  };
  const base=row(.24),top=row(.58);
  assert.ok(Math.min(...base)>Math.max(...top));
  assert.ok(Math.max(...base)-Math.min(...base)>.03);
});

test('the paired windows carry the same glazing through their semicircular heads',()=>{
  const r=1.8,point=(x,y,z)=>[x,y,z],args=[point,0,0,r,0,0,[0,0,1]];
  assert.equal(hospitalFanlight(env,...args),false);
  const panels=new W.Buf(),bars=new W.Buf();
  assert.equal(hospitalFanlight({mats:{clinicHall:{}},
    lin:W.lin,buf:m=>m==='clinicHall'?panels:bars},...args),true);
  assert.ok(panels.ni>32&&bars.ni>panels.ni);
  let peak=0,left=0,right=0;
  for(let i=0;i<panels.nv;i++){
    const [x,y,z]=panels.P.subarray(3*i,3*i+3);
    assert.ok(Math.hypot(x,y)<r+.001&&y>=0);
    if(y>.001)close(Math.hypot(x,y),r);
    close(z,.446);
    left=Math.min(left,x);right=Math.max(right,x);peak=Math.max(peak,y);
  }
  close(left,-r);close(right,r);close(peak,r);
  assert.ok(panels.U.subarray(0,panels.nv*2).every(v=>v>=0&&v<=1));
});

test('door and transom exposures remain local to the north facades',()=>{
  const mats={plain:{map:null,normalMap:null},clinicDoors:new MeshStandardMaterial({emissiveMap:new Texture()}),
    foyer:new MeshStandardMaterial({map:new Texture()}),hedge:new MeshStandardMaterial({map:new Texture()})};
  const night=[];
  litHospital({mats,night});
  assert.equal(mats.clinicNorth.emissiveMap,mats.clinicDoors.emissiveMap);
  assert.equal(mats.clinicTransom.emissiveMap,mats.foyer.map);
  assert.equal(mats.clinicTopiary.emissiveMap,mats.hedge.map);
  for(const original of [mats.foyer,mats.clinicDoors,mats.hedge]){
    assert.ok(!night.some(([m])=>m===original));
  }
  const level=mat=>night.find(([m])=>m===mat)[1];
  assert.ok(level(mats.clinicNorth)>level(mats.clinicTransom));
  assert.ok(level(mats.clinicTopiary)>0);
});

test('the oblique gallery pose frames the fountain, doorway and crest together',()=>{
  const cam=new PerspectiveCamera(64,404/256,.05,500);
  cam.position.set(-237,ground(-237,-765.7)+1.61,-765.7);
  cam.rotation.set(13*Math.PI/180,-209*Math.PI/180,0,'YXZ');
  cam.updateMatrixWorld();
  const screen=(point,x,y)=>{
    const v=new Vector3(...point).project(cam);
    assert.ok(v.z<1&&Math.hypot((1+v.x)*202-x,(1-v.y)*128-y)<16);
  };
  const emblem=signs.find(s=>!s.text);
  screen([emblem.x,emblem.y,emblem.z],133,76);
  screen([hospitalAxis,lo+5.1,-735.14],127,134);
  const y=ground(-241.6,-758.6)+.49;
  screen([-241.6,y,-758.6],224,211);
  screen([-241.6,y+2.52,-758.6],224,150);
});
