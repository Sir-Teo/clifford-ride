import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../lib/three.module.min.js';
import {readCars} from '../car-pack.js';
import * as W from '../world.js';
import {blocksTravelLane,roadIndex,seg} from '../navigation.js';
import {zebraCrossings} from '../tactile.js';
import {yuxiuCars} from '../yuxiu-parking.js';
import {parking} from '../yuxiu-drive.js';
import {carLow,parkedCarSilhouette} from '../models.js';
import {yiyunBed} from '../yiyun-parking.js';
import {lotGround} from '../club-lot.js';
import {parkingGround} from '../horizon-north.js';
import {footprint,parkedModel,poseParkedCars,parkingHeights} from '../parking-pose.js';

const read=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url)));
const cars=readCars(read('models/cars')).map(c=>c.levels);
// Assess each LOD independently at the bottoms of the actual indexed tyres,
// including any asymmetric wheels and the silhouette's wheel planes.
function treadCentres(g){
  const {position:p,kind}=g.attributes;
  const bounds=Array.from({length:4},()=>new T.Box3());
  for(let j=0;j<(g.index?.count??p.count);j++){
    const i=g.index?g.index.getX(j):j;
    if((kind&&kind.getX(i)!==3)||p.getY(i)>.021)continue;
    const v=new T.Vector3().fromBufferAttribute(p,i);
    bounds[(v.x<0?0:1)+(v.z>0?0:2)].expandByPoint(v);
  }
  return bounds.map(b=>{
    assert(!b.isEmpty());
    const point=b.getCenter(new T.Vector3());
    point.y=b.min.y;
    return point;
  });
}

function instances(a,surface){
  const m=new Float32Array(16*a.length);
  a.forEach(({x,z,s},i)=>new T.Matrix4().makeRotationY(s).setPosition(x,surface(x,z),z).toArray(m,16*i));
  return {a,m};
}

test('measures all eight makes and matches the mix of bodies',()=>{
  // The mix follows the shares in docs/vehicles.md.
  const count=Array(8).fill(0);
  for(let i=0;i<8000;i++)count[parkedModel(null,i)]++;
  const share=(...k)=>k.reduce((s,i)=>s+count[i],0)/8000;
  for(const [s,k] of [[.55,[0,5]],[.345,[1,6,7]],[.07,[3]],[.035,[2,4]]])assert(Math.abs(share(...k)-s)<.01,k.join());
  for(const [g] of cars){
    const {front,rear,half}=footprint(g);
    assert(front>1&&front<1.65&&rear<-1.2&&rear>-1.5&&half>.60&&half<.85);
  }
  assert.deepEqual(footprint(carLow().g),{front:1.35,rear:-1.35,half:.82});
});

test('rigid support plane preserves position and heading at arbitrary yaw',()=>{
  const a=Array.from({length:100},(_,i)=>Object.freeze({x:i-50,z:2*i,s:.37*i}));
  for(const models of [cars,Array(8).fill([carLow().g])]){
    const grade=(x,z)=>3+.13*x-.18*z;
    const o=instances(a,grade);
    poseParkedCars(o,models,new T.Scene(),{},grade);
    a.forEach(({x,z,s},i)=>{
      const matrix=new T.Matrix4().fromArray(o.m,16*i);
      assert(Math.abs(matrix.determinant()-1)<1e-6);
      const axes=[0,1,2].map(j=>new T.Vector3().setFromMatrixColumn(matrix,j));
      for(const axis of axes)assert(Math.abs(axis.length()-1)<1e-6);
      assert(Math.abs(axes[2].x*Math.cos(s)-axes[2].z*Math.sin(s))<1e-6);
      assert.equal(matrix.elements[12],x);
      assert.equal(matrix.elements[14],z);
      for(const u of [-.82,.82])for(const v of [-1.35,1.35]){
        const tread=new T.Vector3(u,0,v).applyMatrix4(matrix);
        assert(Math.abs(tread.y-grade(tread.x,tread.z))<1e-5);
      }
    });
  }
});

test('sample actual overlapping triangles and ignore scenery',()=>{
  const scene=new T.Scene(),lane=new T.MeshBasicMaterial();
  function triangle(h,m){
    const g=new T.BufferGeometry().setFromPoints([new T.Vector3(-8,h,-8),new T.Vector3(-8,h+.16,8),new T.Vector3(8,h+.32,-8)]).setIndex([0,1,2]);
    scene.add(new T.Mesh(g,m));
  }
  triangle(.07,lane);triangle(.04,lane);triangle(.15,new T.MeshBasicMaterial());
  const y=parkingHeights([-8,-4,0,8],[-8,-4,0,8],scene,{lane},()=>0);
  assert.deepEqual(Array.from(y,h=>Math.round(h*100)),[7,19,31,0]);
});

for(const fitted of [false,true])test((fitted?'fitted':'original')+' parked fleet settles on generated street and bay surfaces',()=>{
  const source=read('data/world');
  W.setData(source);W.prepRoads();
  const data=fitted?W.D:source;
  const {roadH}=roadIndex(W.roads);
  const bays=data.bays.filter(([x,z,s])=>!W.tunnel.clear(x/10,z/10)&&!blocksTravelLane(x/10,z/10,roadH,s/100));
  const cross=[];
  for(const [r,ds] of zebraCrossings(W.roads))for(const d of ds){
    const [x,z]=W.at(r,d);cross.push([x,z,r.w/2]);
  }
  const carsHere=data.items.filter(t=>t[2]===4).map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})).filter(t=>
    !W.tunnel.clear(t.x,t.z)&&!cross.some(([x,z,r])=>Math.hypot(x-t.x,z-t.z)<r+4.6)&&!blocksTravelLane(t.x,t.z,roadH,t.s));
  const scene=new T.Scene();
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads(bays);W.flush(scene);
  const bed=fitted?yiyunBed(lotGround(parkingGround(W.ground))):W.ground;
  const surface=(x,z)=>{
    let y=0,p=0;
    for(const [a,b,r] of roadH.get(x,z)){
      const d=seg(x,z,a,b)[0];
      if(d<r.w/2)y=Math.max(y,W.roadY(r.c));
      else if(r.s&&d<r.w/2+2.1)p=Math.max(p,W.roadY(r.c)+.11);
    }
    return W.ground(x,z)+(y||p);
  };
  const o=instances(carsHere,surface),original=o.m.slice();
  const start=performance.now();
  poseParkedCars(o,cars,scene,W.mats,bed);
  const elapsed=performance.now()-start;
  const far=treadCentres(parkedCarSilhouette());
  assert(far.every(point=>Math.abs(point.y)<1e-6));
  const treads=cars.map(([near,mid])=>[treadCentres(near),treadCentres(mid),far]);
  function measure(m){
    const X=[],Y=[],Z=[];
    for(let i=0;i<carsHere.length;i++){
      const matrix=new T.Matrix4().fromArray(m,i*16);
      assert(Math.abs(matrix.determinant()-1)<1e-6);
      assert.equal(m[i*16+12],original[i*16+12]);
      assert.equal(m[i*16+14],original[i*16+14]);
      for(const level of treads[parkedModel(null,i)])for(const point of level){
        const p=point.clone();
        // The original distant planes stopped 2 cm above the model origin.
        if(m===original && level===far)p.y=.02;
        p.applyMatrix4(matrix);
        X.push(p.x);Y.push(p.y);Z.push(p.z);
      }
    }
    const H=parkingHeights(X,Z,scene,W.mats,bed);
    const errors=[[],[],[]];
    Y.forEach((y,i)=>errors[Math.floor(i/4)%3].push(Math.abs(y-H[i])));
    return errors.map(gaps=>{
      gaps.sort((a,b)=>a-b);
      return {mean:gaps.reduce((a,b)=>a+b,0)/gaps.length,over5cm:gaps.filter(h=>h>.05).length,
        p95:gaps[Math.floor(gaps.length*.95)],max:gaps.at(-1)};
    });
  }
  const before=measure(original),after=measure(o.m);
  console.log({n:carsHere.length,elapsed,before,after});
  // The old saloon position would cover the new 迎福路 zebra.
  assert.ok(!carsHere.some(t=>t.x===655.3&&t.z===-910.2));
  for(const [x,z] of [[-490.6,-411.1],[-474.2,-273.2],[-490.2,-268.5]])
    assert.ok(!carsHere.some(t=>t.x===x&&t.z===z),'parking clear at both 福怡路 crossings');
  // The colonnade crossings also exclude the two bays on the south kerb.
  for(const x of [1157.5,1182.3])assert.ok(!carsHere.some(t=>t.x===x&&t.z>85&&t.z<86));
  // Three positions cleared at 月明轩. Eleven more around 倚湖湾 7–9.
  // The crossing at 迎风阁 removes two parallel templates in the raw
  // export. The fitted street has 31 perpendicular cars in place of nine.
  // The 山泉居 zebra also clears a former parallel car in the raw export.
  // The unadjusted template beside the College Road crossing is also
  // excluded here. clearTableParking fits it along the same kerb at runtime.
  assert.ok(!carsHere.some(t=>t.x===252.4&&t.z===93));
  // The re-aligned 五街 centreline excludes three templates here.
  // The garden pass removes the other twelve along with the bay pads.
  // 祈福天湖一街 adds 12 south, 22 west, 17 east and 19 north of the garden.
  // The 海晴居 verge car by 463 now clears the lane on 458.
  // The school zebras clear two raw templates. The fitted corner
  // reuses both in its diagonal row and adds the west-facing saloon.
  // The west row on 十街 replaces three eastern templates with seven cars.
  // Forty median spaces and 14 outer slots replace ten visible cars.
  // Clearing the 海晴居 gate zebra uncovers one extra raw template.
  assert.equal(carsHere.some(t=>t.x===-508&&t.z===119.9),!fitted);
  // The 康怡雅园 stripes exclude two former templates. The new
  // paired rows and shoulders add 61 in place of 12.
  for(const [x,z] of [[-488.1,531.2],[-472,532.6]])assert.ok(!carsHere.some(t=>t.x===x&&t.z===z));
  // The detached villa entrance has one parallel saloon in place
  // of 19 oblique templates astride its two one-way drives.
  // The additional northern walk beside 青怡六街 clears 17 templates.
  // Two bays hidden by poles are empty in the restored palm row.
  // Four cars on 457 replace eleven unsupported templates along 473.
  // Six occupied spaces on 457 replace thirteen templates on 471.
  // Six more positions on 457 replace fourteen on the paired tracks.
  // One saloon sits inside the garden fence on 康怡雅园 row B.
  // Fourteen occupied positions at the ends of 468 replace twenty templates.
  // Four inside the private I/J turning court behind the side gate.
  // Nine stalls around the northern bend replace fifteen along path 470.
  // Nineteen transverse stalls replace six templates by the 福怡路 pylon.
  // The 224 zebra clears two original cars at the eastern kerb.
  // Six templates here now occupy eleven marked places.
  assert.ok(!carsHere.some(t=>t.x===-471.8&&t.z===625.6||t.x===-471.7&&t.z===631.8));
  // The paired 5号站 bays reuse one east-side car and add six.
  // Eleven templates around the next opening now occupy thirty bays.
  // Five cars in the first row inside the club side drive.
  // One hatchback at the stepping stones on 467.
  // Clear the overlapping cars at the north gate and the villa tracks.
  if(fitted)for(const [x,z] of [[-312.7,-581],[161.6,860.4]])assert.ok(!carsHere.some(t=>t.x===x&&t.z===z));
  // Five occupied spaces at the bend beyond the 倚云居 booth.
  // The two saloons behind the K/L fence stay on the private side.
  if(fitted)for(const z of [663.4,688.3])assert.ok(carsHere.some(t=>t.x===-506.2&&t.z===z));
  // The southern 环湖北路 crossing covers a generated stall. The fitted
  // model keeps its occupant in an unoccupied space north of the turn.
  assert.ok(!carsHere.some(t=>t.x===548.4&&t.z===547.2));
  if(fitted)assert.ok(carsHere.some(t=>t.x===547.5&&t.z===510.6));
  // Six cars of the villa lane beside 学院路 give way where it was moved.
  // One more stands on the surveyed 鸿福路.
  // The crossings that never stood at the lake roundabout free one stall.
  assert.equal(carsHere.length,fitted?7871:7492);
  for(let i=0;i<3;i++){
    assert(after[i].mean<before[i].mean*.1);
    assert(after[i].over5cm<before[i].over5cm*.1);
  }
});

test('parked scooter contacts account for the scan offset and the grade at any heading',()=>{
  const a=Array.from({length:80},(_,i)=>({x:2*i,z:i-10,s:i*.16}));
  for(const ground of [()=>0,(x,z)=>4+.13*x-.07*z]){
    const group=instances(a,ground);
    poseParkedCars(instances([],ground),[],new T.Scene(),{},ground,group);
    a.forEach(({x,z,s},i)=>{
      const matrix=new T.Matrix4().fromArray(group.m,i*16);
      assert(Math.abs(matrix.determinant()-1)<1e-6);
      assert.equal(matrix.elements[12],x);
      assert.equal(matrix.elements[14],z);
      for(const [y,d] of [[0,.662],[.027075,-.570]]){
        const p=new T.Vector3(0,y,d).applyMatrix4(matrix);
        assert(Math.abs(p.y-ground(p.x,p.z))<.0001);
        assert(Math.abs((p.x-x)*Math.cos(s)-(p.z-z)*Math.sin(s))<1e-6);
      }
    });
  }
});

test('Yuxiu cars sit across the sloping grass blocks and ignore the cut-out corners',()=>{
  W.setData(read('data/world'));W.prepRoads();
  const cut=W.kerbCuts([]);
  for(const z of [99,103,107]){
    assert.ok(cut(-1114.34,z,W.roads[20],-.05));
    assert.ok(!cut(-1121.94,z,W.roads[20],-.05));
  }
  const scene=new T.Scene(),g=new T.PlaneGeometry(61,17,21,6).rotateX(-Math.PI/2);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)-1069.5,z=p.getZ(i)+117.5;
    p.setXYZ(i,x,W.ground(x,z)+.125,z);
  }
  const mesh=new T.Mesh(g);
  mesh.userData.parkingSurface=(x,z)=>W.inside(parking,x,z);
  scene.add(mesh);
  const a=yuxiuCars(),group=instances(a,W.ground);
  poseParkedCars(group,cars,scene,{},W.ground);
  assert.equal(a.length,12);
  assert.equal(parkingHeights([-1099],[125],scene,{},W.ground)[0],W.ground(-1099,125));
  let roll=0,largest=0;
  a.forEach(({s,parkModel},i)=>{
    const matrix=new T.Matrix4().fromArray(group.m,16*i);
    assert.ok(Math.cos(s)<-.96&&Math.sin(s)>.12);
    roll=Math.max(roll,Math.abs(matrix.elements[1]));
    for(const point of treadCentres(cars[parkModel][0])){
      const {x,y,z}=point.applyMatrix4(matrix);
      assert.ok(W.inside(parking,x,z));
      const h=parkingHeights([x],[z],scene,{},W.ground)[0];
      largest=Math.max(largest,Math.abs(h-y));
    }
  });
  assert.ok(roll>.011&&roll<.018,`car roll ${roll}`);
  assert.ok(largest<.04,largest);
});

test('roof spaces keep their level parking surface above the graded truck yard',()=>{
  const grade=(x,z)=>17.2-.063*x+.033*z;
  const a=[{x:1,z:3,s:.483,deckY:32.26},{x:-3,z:1,s:-1.22,deckY:32.26},
    {x:9,z:5,s:.483}];
  for(const models of [cars,Array(8).fill([carLow().g])]){
    const o=instances(a,grade),before=o.m.slice();
    poseParkedCars(o,models,new T.Scene(),{},grade);
    for(let i=0;i<2;i++){
      before[16*i+13]=a[i].deckY;
      assert.deepEqual(o.m.slice(16*i,16*i+16),before.slice(16*i,16*i+16));
    }
    assert.notDeepEqual(o.m.slice(32),before.slice(32));
    assert.ok(Math.abs(o.m[45]-grade(a[2].x,a[2].z))<1e-5);
  }
});

test('both LODs of the school cars rest on grass blocks with space for walkers on both sides',async()=>{
  const {academyFront}=await import('../academy-front.js');
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const pavers=new W.Buf(),other=new W.Buf(),noop=()=>{};
  const items=academyFront({...W,V:(...p)=>new T.Vector3(...p),at:noop,solid:noop,fence:noop,sign:noop,
    put:noop,box:noop,cyl:noop,ball:noop,beam:noop,buf:m=>m==='westPaver'?pavers:other});
  assert.equal(items.length,55);
  checkPads(items,pavers,'westPaver',b=>b.min.x>246.45&&b.max.x<251.8);
});

test('cars along both kerbs of 绿怡南路 stand on its slabs in both LODs',async()=>{
  const {surfaces}=await import('../college-front.js'),{frontCars}=await import('../college-front-plan.js');
  W.setData(JSON.parse(readFileSync(new URL('../data/world.json',import.meta.url))));
  W.prepRoads();
  const lane=new W.Buf(),other=new W.Buf();
  surfaces({...W,buf:m=>m==='lane'?lane:other});
  // The slabs meet the mapped road at z 84.1, where the painted bays end.
  const items=frontCars().filter(t=>t.x>252&&t.z<84);
  assert.equal(items.length,9);
  checkPads(items,lane,'lane',b=>b.min.z>80&&b.max.z<84.2);
});

function checkPads(items,pavers,mat,inside){
  const group=instances(items,W.ground),scene=new T.Scene(),mats={[mat]:new T.MeshBasicMaterial()};
  scene.add(new T.Mesh(pavers.geo(),mats[mat]));
  poseParkedCars(group,cars,scene,mats,W.ground);
  let worst=0;
  for(const [i,{parkModel}] of items.entries()){
    const pose=new T.Matrix4().fromArray(group.m,16*i);
    for(const model of cars[parkModel]){
      for(const p of treadCentres(model)){
        const {x,y,z}=p.applyMatrix4(pose);
        const [h]=parkingHeights([x],[z],scene,mats,W.ground);
        assert.ok(h-W.ground(x,z)>.128,[parkModel,x,z,items[i].x,items[i].z,h-W.ground(x,z)].join());
        worst=Math.max(worst,Math.abs(h-y));
      }
      const bounds=new T.Box3().setFromBufferAttribute(model.attributes.position).applyMatrix4(pose);
      assert.ok(inside(bounds),JSON.stringify(bounds));
    }
  }
  assert.ok(worst<.021,'largest wheel gap '+worst);
}

test('both LODs of all 118 山泉居 cars stand on the grass blocks along the internal drives',async()=>{
  const {shanCars,shanBays}=await import('../shan-parking.js');
  const {paveShanBay}=await import('../shan-pavers.js');
  W.setData(read('data/world'));
  W.prepRoads();
  const pavers=new W.Buf(),walls=new W.Buf(),mats={},scene=new T.Scene();
  const buf=k=>k==='shanPaver'?pavers:walls;
  const pads=shanBays().filter(b=>paveShanBay(b,W.ground,buf,mats));
  const items=shanCars().filter(t=>pads.some(([x,z])=>x===t.x*10&&z===t.z*10));
  assert.equal(items.length,118);
  const group=instances(items,W.ground);
  scene.add(new T.Mesh(pavers.geo(),mats.shanPaver));
  poseParkedCars(group,cars,scene,mats,W.ground);
  const tyres=[];
  for(const [i,{parkModel}] of items.entries()){
    const pose=new T.Matrix4().fromArray(group.m,16*i);
    for(const model of cars[parkModel])
      for(const t of treadCentres(model))tyres.push(t.applyMatrix4(pose));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,mats,W.ground);
  const max=Math.max(...tyres.map((t,i)=>Math.abs(t.y-y[i])));
  assert.ok(max<.02,'largest wheel gap '+max);
});

test('Two silver covers clear every indexed roof, window and mirror vertex on both car meshes',async()=>{
  const {fittedCovers}=await import('../shan-sunshade.js');
  const fitted=fittedCovers(W,cars);
  const {shanCars}=await import('../shan-parking.js');
  const painted=shanCars().filter(t=>t.silverCover);
  assert.deepEqual(painted.map(t=>[t.silverCover,t.parkModel]),[['orange',2],['lime',2],['glass',0]]);
  const origin=new T.Vector3(),down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
  for(const [id,cover] of [[2,fitted({parkModel:2,silverCover:'lime'})],[0,fitted({parkModel:0,silverCover:true})]]){
    const mat=cover.material;
    cover.material=new T.MeshBasicMaterial({side:T.DoubleSide});
    for(const g of cars[id]){
      let checks=0;
      for(const i of new Set(g.index.array)){
        const {x,y,z}=origin.fromBufferAttribute(g.attributes.position,i);
        if(id===2?y<.68:y<.85||z< -1.695||z>1.2)continue;
        ray.set(origin.set(x,2,z),down);
        const h=ray.intersectObject(cover)[0]?.point.y;
        assert.ok(h>y+.003,[id,x,y,z,h].join());
        checks++;
      }
      // The street-length level has far fewer corners to check.
      assert.ok(checks>(g===cars[id][2]?30:100),id+" "+checks);
    }
    cover.geometry.dispose();cover.material.dispose();
    if(id===0)mat.dispose();
  }
});

for(const compact of [true,false])test('Climb parking keeps all four tyres on the sloping concrete, compact='+compact,async()=>{
  const {starCars}=await import('../shan-star-parking.js');
  const {climbCars}=await import('../shan-climb-parking.js');
  W.setData(read('data/world'));
  W.prepRoads();
  const scene=new T.Scene(),items=climbCars(W.roads[13]).concat(starCars());
  for(const key of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[key]=new T.MeshBasicMaterial();
  W.makeRoads([],compact);W.flush(scene);
  const group=instances(items,W.ground);
  poseParkedCars(group,cars,scene,W.mats,W.ground);
  const tyres=[];
  for(const [i,{parkModel}] of items.entries()){
    const pose=new T.Matrix4().fromArray(group.m,16*i);
    for(const model of cars[parkModel])
      for(const t of treadCentres(model))tyres.push(t.applyMatrix4(pose));
  }
  const y=parkingHeights(tyres.map(t=>t.x),tyres.map(t=>t.z),scene,W.mats,W.ground);
  assert.equal(tyres.length,72);
  for(const [i,p] of tyres.entries()){
    assert.ok(y[i]>W.ground(p.x,p.z)+.085,[i,p.x,p.z,y[i]].join());
    assert.ok(Math.abs(p.y-y[i])<.02,[i,p.x,p.z,p.y-y[i]].join());
  }
});

test('parked covers share four cloth patterns but retain individual poses and culling',async()=>{
  const {fittedCovers}=await import('../shan-sunshade.js');
  const cover=fittedCovers(W);
  const row=[{sunshade:true},{parkModel:0,silverCover:true},
    {parkModel:2,silverCover:'orange'},{parkModel:2,silverCover:'lime'}];
  const first=row.map(cover);
  assert.equal(new Set(first.map(m=>m.geometry)).size,4);
  for(const [i,car] of row.entries()){
    const a=first[i],b=cover(car);
    assert.equal(a.geometry,b.geometry);
    assert.equal(a.material,b.material);
    a.visible=false;
    a.matrix.makeTranslation(12,0,37);
    assert.ok(b.visible&&b.matrix.equals(new T.Matrix4()));
  }
});
