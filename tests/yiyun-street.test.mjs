import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {yiyunGrade} from '../yiyun-grade.js';
import {yiyunStreet} from '../yiyun-street.js';
import {carLow} from '../models.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';
import {onUpper} from '../yiyun-upper.js';
import {yiyunDrive,yiyunBed,driveCentre,yiyunPlan,yiyunPoint as pos,yiyunStation as station,yiyunCut,yiyunLift,shoulders} from '../yiyun-parking.js';
import {yueStopCars} from '../yue-stop.js';
import {crescentBlocked} from '../crescent-club.js';
import {obstructedParking} from '../parking-clearance.js';
import {roadIndex,blocksTravelLane} from '../navigation.js';
import {speedHumps} from '../speed-humps.js';
import {westernGardens} from '../western-gardens.js';

// Alter just the original road cell before the club shoulder. This
// leaves the earlier pool and apartment cuts intact for comparison.
const k=(560+1900)/12*392+(-1078+2350)/12,h=data.terrain.h;
W.setData({...data,terrain:{...data.terrain,h:h.with(k,h[k]+1)}});
const before=W.terr.H.slice();
before[k]=Math.fround(h[k]/20);
W.setData(data);W.prepRoads();
const {D,roads,ground,terr}=W,current=terr.H;
const r=roads[20],estate=W.pts(D.estate[0]),cars=D.yiyunCourt.cars,{roadH}=roadIndex(roads);
function check(x,z){
  assert.ok(W.inside(estate,x,z),[x,z].join());
}
function clear(x,z,pad=0,ignore){
  for(const row of cars)if(row!==ignore){
    const [X,Z,,a]=row,u=x-X/10,v=z-Z/10,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(Math.abs(u*c-v*s)>1.12+pad||Math.abs(u*s+v*c)>2.52+pad,[X,Z,x,z].join());
  }
}

function grades(H){
  terr.H=H;
  try{
    let cross=0,along=0,drive=0;
    for(let d=620;d<746;d+=.125){
      const [x,z,u,v]=W.at(r,d);
      const at=(p,t)=>ground(x+p*u-t*v,z+p*v+t*u);
      cross=Math.max(cross,Math.abs(at(0,3.8)-at(0,-3.8))/7.6);
      for(const t of [-3.8,0,3.8])along=Math.max(along,Math.abs(at(1,t)-at(-1,t))/2);
    }
    for(let t=-49;t<=-5;t+=.125){
      const at=n=>ground(...pos(driveCentre(t+n),t+n));
      drive=Math.max(drive,Math.abs(at(1)-at(-1))/2);
    }
    return {along,cross,drive};
  }finally{terr.H=current}
}

test('倚云居 grade fixes both the roadway and gate without crossing the estate edge',()=>{
  const H=before.slice(),grid={...terr,H};
  yiyunGrade({...D,buildings:[]},grid,W.box);
  assert.deepEqual(H,before);
  yiyunGrade(D,grid,W.box);
  assert.deepEqual(H,current);
  let changed=0;
  for(let i=0;i<H.length;i++)if(before[i]!==H[i]){
    changed++;
    const x=-2350+i%392*12,z=-1900+Math.floor(i/392)*12;
    assert.ok(z>=524&&z<=668&&x>=-1102&&x<=-1006);
    for(let t=-12;t<=12;t++)for(const s of [-12,12]){check(x+t,z+s);check(x+s,z+t)}
  }
  assert.equal(changed,67);
  const old=grades(before),now=grades(current);
  assert.ok(old.cross>.11&&old.along>.245&&old.drive>.3);
  assert.ok(now.cross<.031&&now.along<.174&&now.drive<.172,JSON.stringify(now));
});

test('the opposed triangles reach both gutter lines and follow the surveyed road only',()=>{
  const matches=roads=>speedHumps(roads,roadH,[]).filter(t=>t.r.i===20&&t.d===649.5);
  assert.equal(matches(roads.with(20,{...r,p:r.p.with(17,[-1059,594.3])})).length,0);
  const [t]=matches(roads);
  assert.ok(t.table&&t.centred&&t.half===3.54&&t.count===12);
  for(const u of [-.94,.94])for(const v of [-3.54,3.54]){
    const p=t.point(u,v);check(...p);clear(...p);
  }
});

test('marked spaces respect the 月明轩 row, the club corner and the entire moving lane',()=>{
  assert.equal(yiyunPlan(D),D);
  assert.equal(cars.length,47);
  const blocked=obstructedParking(D.items);
  for(const [a,b,s] of shoulders)for(let d=a+.01;d<b;d+=.112){
    assert.ok(yiyunCut(...pos(d,3.82*s),20));
    assert.equal(yiyunLift(...pos(d,6.17*s)),.171);
    assert.equal(yiyunLift(...pos(d,2.75*s)),0);
    const [u,v]=station(...pos(d,6.1*s));
    assert.ok(Math.hypot(u-d,v-6.1*s)<1e-7);
  }
  for(const {x,z} of yueStopCars())clear(x,z,1.34);
  for(const car of cars){
    const [x,z,,a]=car,c=Math.cos(a/100),s=Math.sin(a/100);
    assert.ok(!blocked(...car)&&!blocksTravelLane(x/10,z/10,roadH,a/100));
    assert.ok(!crescentBlocked({x:x/10,z:z/10,k:4,...D.yiyunCourt.paint.get(car)}));
    for(const v of [-2.54,0,2.54])for(const u of [-1.137,1.137]){
      const X=x/10+u*c+v*s,Z=z/10-u*s+v*c;
      check(X,Z);clear(X,Z,0,car);
      assert.ok(W.roadGap(X,Z)>.19);
      assert.ok(!D.crescent.plan.some(b=>W.inside(W.pts(b[4]),X,Z)));
      assert.equal(yiyunLift(X,Z),.171);
    }
  }
});

test('only the upper of the two gates admits a rider and the blue board faces the road',()=>{
  const B={},signs=[],solids=[],part=(m,x,y,z)=>{check(x,z);assert.ok(Number.isFinite(y))};
  const plants=yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),box:part,cyl:part,
    V:(...p)=>new T.Vector3(...p),beam:(m,a,b)=>{check(a.x,a.z);check(b.x,b.z)},
    solid:(x,z,w,d)=>{check(x,z);clear(x,z,Math.max(w,d)/2);const p=station(x,z);if(p)solids.push([...p,w,d]);else assert.ok(onUpper(x,z,.01))},
    sign:(...t)=>signs.push(t)});
  for(const {x,z} of plants)check(x,z);
  for(const {x,z} of plants.concat(westernGardens(D,roads,D.items,W.rng))){
    clear(x,z,.198);
    const q=station(x,z);
    if(q&&q[1]<-4&&q[1]>-50)assert.ok(Math.abs(q[0]-driveCentre(q[1]))>2.4);
  }
  for(let t=-49.99;t<=-3.77;t+=.071)for(const u of [-1,0,1]){
    const d=driveCentre(t)+u;
    const [x,z]=pos(d,t);check(x,z);
    assert.equal(yiyunLift(x,z),.171);
    assert.ok(!solids.some(([a,b,w,h])=>Math.abs(d-a)<w/2+.42&&Math.abs(t-b)<h/2+.42));
  }
  assert.equal(solids.filter(([a,b,w])=>a>662&&a<670&&b< -13&&w>3).length,2);
  assert.equal(plants.filter(t=>t.k===5).length,11);
  assert.equal(signs[0][0],'129');
  const [text,x,,z,angle]=signs[1];
  assert.deepEqual(text,['消防通道','禁止停车']);
  const [a,b]=pos(665.75,0);
  assert.ok((a-x)*Math.sin(angle)+(b-z)*Math.cos(angle)>4.28);
  for(const b of Object.values(B)){
    assert.ok(b.I.slice(0,b.ni).every(j=>j<b.nv));
    for(let j=0;j<b.nv*3;j+=3){check(b.P[j],b.P[j+2]);assert.ok(Number.isFinite(b.P[j+1]))}
  }
});

test('booth 129 drive reaches the 6栋 parking row and supports all twenty tyres',()=>{
  const bed=yiyunBed(ground),mesh={},walls=[];
  yiyunStreet({...W,buf:key=>mesh[key]??=new W.Buf(),box(){},solid:(...args)=>walls.push(args),
    V:(...p)=>new T.Vector3(...p),beam(){},cyl(){},sign(){}});
  const scene=new T.Scene(),mats={};
  assert.equal(mesh.westPaver.ni,6*2*6);
  for(const name of ['lane','westPaver']){
    const lane=mesh[name],surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(lane.P.slice(0,lane.nv*3),3));
    surface.setIndex(Array.from(lane.I.slice(0,lane.ni)));
    mats[name]=new T.MeshBasicMaterial();
    scene.add(new T.Mesh(surface,mats[name]));
  }
  const {upper,paint}=D.yiyunCourt;
  assert.equal(upper.length,5);
  assert.ok(paint.get(upper[1]).c[0]>.8&&paint.get(upper[1]).c[2]<.1);
  const a=upper.map(([x,z])=>({x:x/10,z:z/10})),m=new Float32Array(a.length*16);
  for(const [i,{x,z}] of a.entries()){
    assert.ok(D.items.includes(upper[i]));
    new T.Matrix4().setPosition(x,ground(x,z),z).toArray(m,i*16);
  }
  poseParkedCars({a,m},Array(8).fill([carLow().g]),scene,mats,bed);
  const samples=[];
  for(let i=0;i<a.length;i++)for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
    const {x,y,z}=new T.Vector3(u,0,v).applyMatrix4(new T.Matrix4().fromArray(m,16*i));
    samples.push([x,z,y]);
  }
  const path=[pos(driveCentre(-50),-50),[-1092,653.66],[-1102,654.44],[-1119.4,654.44],[-1131,650.91],[-1144,646.78]];
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[X,Z]=path[j];
    for(let i=0;i<140;i++)for(const delta of [-1.32,0,1.32]){
      const u=x+(X-x)*i/140,v=z+(Z-z)*i/140+delta;
      check(u,v);
      assert.ok(yiyunLift(u,v)>0&&yiyunDrive(u,v),[u,v].join());
      assert.ok(!W.inside(W.pts(D.buildings[1119][4]),u,v));
      assert.ok(!walls.some(([a,b,w,d])=>Math.abs(a-u)<w/2+.45&&Math.abs(b-v)<d/2+.45));
      samples.push([u,v]);
    }
  }
  const heights=parkingHeights(samples.map(t=>t[0]),samples.map(t=>t[1]),scene,mats,bed);
  for(const [i,[x,z,y]] of samples.entries()){
    if(y!=null)assert.ok(Math.abs(heights[i]-y)<.012,[x,z,y,heights[i]].join());
    assert.ok(Math.abs(heights[i]-ground(x,z)-yiyunLift(x,z))<.055,[x,z,heights[i]-ground(x,z)-yiyunLift(x,z)].join());
  }
});

test('the curving drive follows the booth opening and stops short of the fire entrance',()=>{
  for(let t=-49.9;t< -3.8;t+=.18){
    for(const offset of [-1.2,0,1.2])
      assert.ok(yiyunDrive(...pos(driveCentre(t)+offset,t)));
    assert.equal(yiyunDrive(...pos(665.75,t)),false);
  }
  for(const [x,z] of cars)assert.equal(yiyunDrive(x/10,z/10),false);
});

test('booth and fire gates share a two-sided gold crest and the raised boom has three vents',()=>{
  const B={},caps=[],vents=[];
  yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c){
      if(c==='#cc896f')caps.push([x,y,z]);
      if(m==='metal'&&w===.147&&h===.018)vents.push([x,y,z]);
    },solid(){},V:(...p)=>new T.Vector3(...p),beam(){},cyl(){},sign(){}});
  const metal=B.metal,bright=W.lin('#ffcd57').map(x=>Math.floor(x*32768));
  for(const [d,t,lift=0] of [[608.14,-25.63,.33],[617.94,-25.63,.71],[664.006,-14.16],[667.494,-14.16]]){
    const [x,z]=pos(d,t),[X,Z]=pos(d,t+1),y=ground(x,z)+.171+lift;
    const faces=[0,0];
    for(let k=0;k<metal.nv;k+=4){
      if(!bright.every((v,j)=>metal.C[k*4+j]===v))continue;
      const [u,h,v]=metal.P.subarray(k*3,k*3+3);
      if(Math.hypot(u-x,v-z)>.7)continue;
      assert.ok(h>y+.6&&h<y+2);
      faces[+(metal.N[k*4]*(X-x)+metal.N[k*4+2]*(Z-z)>0)]++;
    }
    assert.deepEqual(faces,[0,32]);
  }
  assert.equal(caps.length,1);
  assert.equal(vents.length,3);
  for(const [x,y,z] of vents)assert.ok(Math.hypot(x-caps[0][0],z-caps[0][2])<.22&&y<caps[0][1]);
});

test('the two parked grilles clear the bank and meet the lodge piers below their caps',()=>{
  const rails=[],caps=[],B={};
  yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),
    box(m,x,y,z,w,h,t){
      const p=station(x,z);
      if(!p||Math.abs(p[1]+25.7)>.15)return;
      if(m==='metal'&&h===.071)rails.push([p[0],p[1],y,w,t]);
      if(w===.741)caps.push([p[0],y]);
    },solid(){},V:(...p)=>new T.Vector3(...p),beam(){},cyl(){},sign(){}});
  assert.equal(rails.length,2);
  assert.equal(caps.length,2);
  for(const [i,[d,t,y,w,b]] of rails.entries()){
    const [j,cap]=caps[i];
    assert.ok(Math.abs(d-j)<w/2+.1&&cap>y+2.1);
    for(const s of [-1,1])for(const r of [-1,1])
      assert.ok(y>ground(...pos(d+s*w/2,t+r*b/2))+.03);
    assert.ok(Math.abs(d+(i?-1:1)*w/2-(i?616.625:609.455))<.001);
  }
});

test('the fire gate closes on the slope and its striped rail dips in front of the sign',()=>{
  const B={},ends=[],bars=[];
  yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c,yaw,rx,tilt){
      if(h!==.071||w<3.5||m!=='metal')return;
      const u=(ends.length?-1:1)*w/2*Math.cos(tilt);
      ends.push(new T.Vector3(x+u*Math.cos(yaw),y+u*Math.tan(tilt),z-u*Math.sin(yaw)));
    },solid(){},V:(...p)=>new T.Vector3(...p),
    beam:(m,a,b,w,h,c)=>bars.push([a,b,c]),cyl(){},sign(){}});
  assert.equal(ends.length,2);
  assert.ok(ends[0].distanceTo(ends[1])<.001);
  assert.equal(bars.length,7);
  for(const [j,[a,b,c]] of bars.entries()){
    if(j)assert.ok(a.equals(bars[j-1][1])&&c!==bars[j-1][2]);
    for(const {x,y,z} of [a,b]){
      const [,t]=station(x,z);
      assert.ok(t< -4.4&&t> -4.56&&y-ground(x,z)>.51);
    }
  }
  assert.ok(bars[3][0].y<(bars[0][0].y+bars[6][1].y)/2-.09);
});

test('booth 129 scooter rail seats both feet and leaves the driveway open',()=>{
  const B={},feet=[],bars=[],marks=[],walls=[];
  yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),
    box(m,x,y,z,w,h,d,c){
      const p=station(x,z);
      if(!p||Math.abs(p[1]+26.15)>.01||m!=='metal')return;
      if(c==='#c78639')feet.push([x,y,z,h]);
      if(c==='#e0ddd0')bars.push([p[0],y,w,h,d]);
      if(c==='#9c302a')marks.push([p[0],y,w,h,d]);
    },solid(x,z,w,d){
      const p=station(x,z);
      if(p&&Math.abs(p[1]+26.15)<.01)walls.push([p[0],w,d]);
    },V:(...p)=>new T.Vector3(...p),beam(){},cyl(){},sign(){}});
  assert.equal(feet.length,2);
  assert.equal(bars.length,1);
  assert.equal(marks.length,3);
  const [[mid,base,width,height,thickness]]=bars;
  assert.deepEqual(walls,[[mid,width,.113]]);
  assert.ok(mid-width/2>driveCentre(-26.15)+1.5);
  for(const [x,y,z,h] of feet){
    assert.ok(Math.abs(y-ground(x,z)-yiyunLift(x,z))<.005);
    assert.ok(y+h>base&&y+h<base+height);
  }
  for(const [d,y,w,h,t] of marks){
    assert.ok(Math.abs(d-mid)+w/2<width/2+.01&&y>base&&y+h<base+height&&t>thickness);
  }
});

test('booth 129 pivot sits below its lid and both faces carry five inset strips',()=>{
  const B={},blocks=[];
  yiyunStreet({...W,buf:key=>B[key]??=new W.Buf(),
    box:(...args)=>blocks.push(args),solid(){},V:(...p)=>new T.Vector3(...p),beam(){},cyl(){},sign(){}});
  const arm=blocks.find(b=>b[5]===3.851),pivot=blocks.find(b=>b[7]==='#554333');
  const cap=blocks.find(b=>b[7]==='#cc896f');
  assert.ok(pivot[2]<cap[2]&&pivot[2]+pivot[5]>arm[2]);
  const [,x,y,z,w,h,d,,a]=arm;
  const ink=W.lin('#af3424').map(v=>Math.floor(v*32768)),m=B.metal;
  const faces=[0,0];
  for(let i=0;i<m.nv;i+=4){
    if(!ink.every((v,k)=>m.C[4*i+k]===v))continue;
    const positions=[];
    for(let j=i;j<i+4;j++){
      const [X,Y,Z]=m.P.subarray(j*3,j*3+3);
      const u=(X-x)*Math.cos(a)-(Z-z)*Math.sin(a);
      const v=(X-x)*Math.sin(a)+(Z-z)*Math.cos(a);
      assert.ok(Math.abs(u)<w/2&&Y>cap[2]+cap[5]&&Y<y+h);
      assert.ok(Math.abs(v)>d/2&&Math.abs(v)<d/2+.004);
      positions.push([Y,v]);
    }
    assert.ok(Math.abs(positions[0][0]-positions[1][0])>.03);
    faces[+(positions[0][1]>0)]++;
  }
  assert.deepEqual(faces,[5,5]);
});
