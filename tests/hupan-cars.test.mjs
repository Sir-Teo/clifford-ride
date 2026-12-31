import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import pack from '../models/cars.json' with {type:'json'};
import {footprint,parkedModel,parkingHeights,poseParkedCars} from '../parking-pose.js';
import {hupanSites,fitHupan,laneX} from '../hupan-site.js';
import {apronHeight,apronSurface} from '../hupan-paving.js';
import {makeHupan} from '../hupan.js';
import {hupanTrees} from '../hupan-trees.js';
import {hupanCars} from '../hupan-cars.js';
import {compactStreets} from '../compact-streets.js';
import {hupanEastDoor} from '../hupan-east.js';
import {hupanWestDoor} from '../hupan-west.js';

W.setData(data);
W.prepRoads();
const sites=hupanSites.map(s=>fitHupan(s,W.ground)),cars=hupanCars(sites);
const tops=[],fullWalls=[],layers={},mats={pave:new T.MeshBasicMaterial()},scene=new T.Scene();
// Take the driveway triangles from the villa builder. Wheels must land
// directly on these, without support from steps, kerbs or the carriageway.
makeHupan({box(){},buf:m=>layers[m]??=new W.Buf(),ground:W.ground,rng:W.rng,lin:W.lin,
  mats,waterMat:{normalMap:null},tops,walls:fullWalls,roads:[]},hupanSites);
scene.add(new T.Mesh(layers.pave.geo(),mats.pave));

// Retain the tyre tags for parking-pose and the entire model, including
// mirrors, when bounding the car on its cross slope.
const bytes=Buffer.from(pack.data,'base64');
const models=pack.head.cars.map(({geo:g})=>{
  const p=new T.Float32BufferAttribute(new Float32Array(g.n*3),3);
  const kind=new T.Float32BufferAttribute(new Float32Array(g.n),1);
  for(let i=0;i<g.n;i++){
    for(let j=0;j<3;j++)p.array[i*3+j]=g.mn[j]+g.s[j]*bytes.readUInt16LE(g.p[0]+8*i+2*j)/65535;
    kind.setX(i,bytes[g.nn[0]+4*i+3]);
  }
  const shape=new T.BufferGeometry().setAttribute('position',p).setAttribute('kind',kind);
  shape.computeBoundingBox();
  return [shape];
});
const m=new Float32Array(16*cars.length);
for(const [i,t] of cars.entries())new T.Matrix4().makeRotationY(t.s).setPosition(t.x,0,t.z).toArray(m,16*i);
poseParkedCars({a:cars,m},models,scene,mats,W.ground);
const parked=cars.map((t,i)=>{
  const [model]=models[parkedModel(t,i)],matrix=new T.Matrix4().fromArray(m,i*16);
  const bounds=model.boundingBox.clone().applyMatrix4(matrix);
  return {t,model,matrix,bounds};
});

test('the ride passes varied parked models with all four tyres supported on the sloping approaches',()=>{
  assert.ok(cars.every(t=>t.k===4&&parkedModel(t,0)===parkedModel(t,7)));
  assert.equal(cars.length,44);
  assert.equal(new Set(cars.map(t=>t.parkModel)).size,8);
  for(const z of [450,540,790])assert.ok(cars.some(t=>Math.abs(t.z-z)<5));
  const points=[];
  for(const {model,matrix} of parked){
    const {front,rear,half}=footprint(model);
    for(const z of [front,rear])for(const x of [-half,half])
      points.push(new T.Vector3(x,0,z).applyMatrix4(matrix));
  }
  const Y=parkingHeights(points.map(p=>p.x),points.map(p=>p.z),scene,mats,W.ground);
  for(const [i,p] of points.entries()){
    const apron=apronHeight(tops.map(t=>t.hupan),p.x,p.z);
    assert.ok(Math.abs(apron-Y[i])<.0001,[p.x,p.z,apron-Y[i]]);
    assert.ok(Y[i]-W.ground(p.x,p.z)>.1,[p.x,p.z]);
    assert.ok(Math.abs(Y[i]-p.y)<.035,[p.x,p.z,Y[i]-p.y]);
  }
});

test('full vehicle envelopes stay within individual aprons and clear of doors, lane, plants and paths',()=>{
  const trees=hupanTrees(sites);
  for(const [i,{t,bounds}] of parked.entries()){
    const {min,max}=bounds;
    const s=sites.find(s=>(laneX(t.z)-t.x)*s.front>0&&Math.abs(t.z-s.z)<s.pitch/2);
    const west=s.front>0,door=s.z+s.front*(west?hupanWestDoor(s):hupanEastDoor(s));
    assert.ok(min.z>s.z-s.pitch/2+.22&&max.z<s.z+s.pitch/2-.22);
    assert.ok(max.z<door-1.15);
    assert.ok(west?min.x>s.facade+.3:max.x<s.facade-.82);
    assert.ok(west?max.x<laneX(min.z)-2.9:min.x>laneX(max.z)+2.9);
    assert.ok(!parked.slice(i+1).some(o=>bounds.intersectsBox(o.bounds)));
    for(const p of trees){
      const gap=Math.hypot(Math.max(min.x-p.x,p.x-max.x,0),Math.max(min.z-p.z,p.z-max.z,0));
      assert.ok(gap>(p.hupanPlanter?.73:p.k===2?p.s:1));
    }
  }
});

test('underbody contact is baked into the driveway and small props follow the same surface',()=>{
  const {position,color}=scene.children[0].geometry.attributes;
  const P=position.array,C=color.array,nv=position.count,sites=tops.map(t=>t.hupan);
  for(const {x,z} of cars){
    let contacts=0;
    for(let i=0;i<nv;i++){
      if(Math.abs(P[3*i]-x)>.46||Math.abs(P[3*i+2]-z)>.55)continue;
      assert.ok(C[i*4]<6500);
      contacts++;
    }
    assert.ok(contacts>0);
  }
  assert.equal(apronHeight(sites,laneX(465),465),undefined);
  assert.equal(apronHeight(sites,168,443),undefined);
  assert.ok(apronHeight(sites,168.3,456)>W.ground(168.3,456)+.14);
});

test('the compact street supports the same 176 tyre contacts and includes the ten paths',()=>{
  const mats={pave:new T.MeshBasicMaterial()},cells={},walls=[],scene=new T.Scene();
  compactStreets({D:{hupan:W.D.hupan},buf:k=>cells[k]??=new W.Buf(),roads:W.roads,
    ground:W.ground,lin:W.lin,box:()=>{},walls,mats,rng:W.rng});
  // Compact shells own the house footprints. Paths, garden partitions,
  // rear walls and water edges should match the detailed mode exactly.
  const houseEdges=new Set(sites.flatMap(({p})=>p.map((a,i)=>[...a,...p[(i+1)%p.length]].join())));
  const gardenWalls=fullWalls.filter(w=>!houseEdges.has(w.join()));
  assert.deepEqual(walls.map(w=>w.join()).sort(),gardenWalls.map(w=>w.join()).sort());
  assert.equal(walls.filter(([x,,X])=>Math.abs(X-x)>30).length,20);
  assert.ok(cells.rail.nv>0&&cells.hupanStone.nv>0);
  scene.add(new T.Mesh(cells.pave.geo(),mats.pave));
  const poses=m.slice(),points=[];
  for(const [i,t] of cars.entries())new T.Matrix4().makeRotationY(t.s).setPosition(t.x,0,t.z).toArray(poses,16*i);
  poseParkedCars({a:cars,m:poses},models,scene,mats,W.ground);
  for(const [i,{model}] of parked.entries()){
    const {front,rear,half}=footprint(model),matrix=new T.Matrix4().fromArray(poses,i*16);
    for(const z of [front,rear])for(const x of [-half,half])
      points.push(new T.Vector3(x,0,z).applyMatrix4(matrix));
  }
  const heights=parkingHeights(points.map(p=>p.x),points.map(p=>p.z),scene,mats,W.ground);
  for(const [i,p] of points.entries()){
    assert.ok(heights[i]-W.ground(p.x,p.z)>.1,JSON.stringify(p));
    assert.ok(Math.abs(heights[i]-p.y)<.035,JSON.stringify(p));
  }
});

test('parked driveway strips preserve both contact planes and the soft edges of the shadow',()=>{
  const mesh=new W.Buf();
  const area=([x,,z],[u,,v],[a,,b])=>Math.abs((u-x)*(b-z)-(a-x)*(v-z))/2;
  const point=k=>mesh.P.subarray(3*k,3*k+3);
  const white=[1,1,1];
  let total=0,error=0,peak=0;
  for(const {hupan:s} of tops){
    const [car]=hupanCars([s]);
    if(!car)continue;
    const ca=Math.cos(car.s),sa=Math.sin(car.s);
    // Replay the measured drive corners in white to isolate the baked shade.
    const draw=apronSurface({point:(...p)=>p,buf:()=>mesh,lin:()=>white,
      quad:(m,p,c,uv)=>mesh.quad(...p,[0,1,0],uv,white)},{...s});
    for(let i=0;i<s.apronFaces.length;i+=2){
      const a=s.apronFaces[i],b=s.apronFaces[i+1],first=mesh.ni;
      draw([...a,b[2]]);
      let covered=0;
      for(let j=first;j<mesh.ni;j+=3){
        const [k,l,m]=mesh.I.subarray(j,j+3),p=point(k),q=point(l),r=point(m);
        const weight=area(p,q,r);
        assert.ok(weight>1e-9);
        covered+=weight;
        const x=(p[0]+q[0]+r[0])/3,z=(p[2]+q[2]+r[2])/3;
        const y=(p[1]+q[1]+r[1])/3;
        peak=Math.max(peak,Math.abs(apronHeight([s],x,z)-y));
        const dx=x-car.x,dz=z-car.z;
        const side=dx*ca-dz*sa,along=dx*sa+dz*ca;
        const target=1-.88*Math.exp(-((side/1.035)**4+(along/2.19)**6));
        const tone=(mesh.C[k*4]+mesh.C[l*4]+mesh.C[m*4])/(3*32768);
        assert.ok(Math.abs(tone-target)<.023);
        total+=weight;
        error+=weight*(tone-target)**2;
      }
      assert.ok(Math.abs(covered-area(...a)-area(...b))<.001);
    }
  }
  // Allow sub-millimetre rounding of Float32 coordinates on steep strips.
  assert.ok(peak<.0002);
  assert.ok(Math.sqrt(error/total)<.0055);
  assert.ok(mesh.ni/3<67000&&mesh.nv<46000);
});
