import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {spatialHash,roadIndex} from '../navigation.js';
import {carAccess,closestCar,seatPath,indexCar,parkedContact} from '../car-access.js';
import {driver} from '../player-drive.js';
import {selectBand,bandBounds} from '../distance.js';
import {duplicateBay} from '../parking-clearance.js';
import {fittedCovers} from '../shan-sunshade.js';
import {Buf} from '../world.js';
import pack from '../models/cars.json' with {type:'json'};

const open=()=>true;
const put=indexCar;
test('a facing change chooses between adjacent bays, including across negative cells',()=>{
  const h=spatialHash(8),p={x:-8,z:-16,h:Math.PI/2};
  const left={x:-10,z:-16,k:4,s:0},right={x:-6,z:-16,k:4,s:0};
  put(h,left);put(h,right);put(h,{...p,k:5});
  const bus={x:-8,z:-16,bus:true,h:1},far={x:-8,z:-12,h:0};
  const pick=can=>closestCar(p,h,[bus,far],null,can);
  assert.equal(pick(open),right);
  p.h=-Math.PI/2;
  assert.equal(pick(open),left);
  assert.equal(pick((_,x)=>x> -8),right);
  assert.equal(pick(()=>false),undefined);
  assert.equal(closestCar(p,h,[{x:null,z:null,h:0}],null,open),left);
});

function context(options={}){
  const S=new T.Scene(),things=spatialHash(8),g=new T.BoxGeometry(2,1,4);
  const CARS={cars:Array(8).fill([g,g]),still:new T.MeshBasicMaterial()};
  const item={x:-8,z:0,s:Math.PI/2,k:4,slot:0,parkModel:7};
  put(things,item);
  const parked={a:[item],m:new T.Matrix4().makeTranslation(-8,0,0).elements,c:[.07,.15,.36]};
  const f={batch:0,i:0,x:0,z:8,h:.6,v:3.4};
  const m=new T.InstancedMesh(g,CARS.still,1);
  m.setColorAt(0,new T.Color(.625,.25,.375));
  g.setAttribute('plate',new T.InstancedBufferAttribute(new Float32Array([39]),1));
  const access=carAccess({S,CARS,compact:false,...options,things,parked,traffic:[f],batches:[m],locals:[],
    refresh(){},reachable:options.reachable??open});
  return {S,access,things,item,m,f};
}

test('the prompt reuses a parked path until a step, floor change or fleet change',()=>{
  let paths=0;
  const {access}=context({reachable:p=>{paths++;return p.y===0}});
  const p={x:-9,y:0,z:0,h:0};
  for(let i=0;i<120;i++){
    p.h+=.05;
    assert.equal(access.available(p),true);
  }
  assert.equal(paths,1);
  p.y=4;
  assert.equal(access.available(p),false);
  p.y=0;p.x=-10;
  assert.equal(access.available(p),true);
  const spec=access.take(access.nearby(p));
  assert.equal(access.available(p),false);
  access.leave({x:-8,y:0,z:0,h:0,pitch:0,bank:0},spec,2.34);
  assert.equal(access.available(p),true);
  p.z=4;
  assert.equal(access.available(p),false);
});

test('a stationary walker sees passing cars and the last car update immediately',()=>{
  const {access,f}=context({reachable:(_,x)=>x>=0});
  const p={x:0,y:0,z:0,h:0};
  assert.equal(access.available(p),false);
  assert.equal(access.available(p,{x:7.99,z:0}),true);
  assert.equal(access.available(p,{x:8,z:0}),false);
  assert.equal(access.available(p,{x:-7,z:0}),false);
  f.z=3.9;
  assert.equal(access.available(p),true);
  f.bus=true;
  assert.equal(access.available(p),false);
  f.bus=false;
  access.take(access.nearby(p));
  assert.equal(access.available(p),false);
});

test('a takeover retires the traffic pose and retains the rendered batch, speed, colour and plate',()=>{
  const {access,f,m}=context();
  const spot=access.nearby({x:0,z:6,h:Math.PI});
  assert.equal(spot.k,0);
  assert.equal(spot.v,3.4);
  assert.equal(spot.h,Math.PI-.6);
  const spec=access.take(spot);
  assert.equal(spec.plate,39);
  assert.deepEqual(spec.color.toArray(),[.625,.25,.375]);
  assert.equal(f.x,null);
  assert.equal(f.r,null);
  assert.equal(m.instanceMatrix.array[0],0);
});

test('vacate every cell and LOD, return cars in shared batches, reclaim the exact row',()=>{
  const {S,access,things,item}=context(),p={x:-9,z:1,h:1};
  assert.equal(S.children.length,0);
  const spot=access.nearby(p),spec=access.take(spot);
  assert.equal(spec.k,7);
  assert.deepEqual(spec.plate,{x:-8,z:0});
  assert.equal(access.nearby(p),undefined);
  for(const x of [-9,-7])for(const z of [-1,1])assert(!things.get(x,z).includes(item));
  const a=[item,{x:4,z:1,k:4}],picked=[];
  selectBand({o:{a,bounds:bandBounds(a)},max:1,instances:{add:i=>picked.push(i)}},0,0,0,80,false);
  assert.deepEqual(picked,[1]);
  for(let i=0;i<17;i++)access.leave({x:4*i,y:0,z:0,h:1,pitch:.06,bank:.02},spec,2.34);
  access.update(0,0,false);
  assert.deepEqual(S.children.map(m=>m.count),[16,1]);
  const target=access.nearby({x:64,z:-1,h:Math.PI});
  assert.equal(target.x,64);assert.equal(target.h,1);
  assert.equal(access.take(target),spec);
  access.update(0,0,false);
  assert.equal(S.children.length,2);
  assert.equal(S.children[1].visible,false);
  assert.deepEqual([...S.children[0].geometry.attributes.savedPlate.array.slice(0,3)],[-8,0,-1]);
});

test('the original overlapping generated corners leave the continuous row in place',()=>{
  for(const pair of [[-1622,4753],[4620,-10407],[-3022,-8298],[-1984,-6240],[-1355,4853]])
    assert(duplicateBay(...pair));
  assert(!duplicateBay(-1349,4835));
});

test('road margins skip repeated segment scans while keeping the same steering and stops',()=>{
  function run(variable){
    let calls=0,samples=0;
    const r={p:[[0,50],[0,-200]],L:[0,250],len:250,w:10,c:4};
    const {nearRoad}=roadIndex([r]);
    const model={root:{},lighting:{},halfWidth:.97,halfLength:2.39,update(){}};
    const d=driver({model,clearFoot:open,veh:[],ground:()=>0,lift:()=>0,inWater:()=>false,
      blocked:()=>false,surf(){samples++;return 0},trafficOffset:(r,z,w)=>w,
      nearRoad(...args){
        calls++;
        const n=nearRoad(...args);
        return n&&variable?{...n,r:{...n.r,widths:true}}:n;
      }});
    const player={x:0,z:0,h:0,dist:0};
    assert(d.enter(player,player,0));
    const start=calls;
    let lane;
    for(let i=0;i<80;i++){
      d.move(player,.05,{gas:1,steer:i<25?0:.64,brake:false,wet:0},0);
      if(i===24)lane=calls-start;
    }
    // It scrapes along the edge of the road, then stops on the brakes.
    for(let i=0;i<80;i++)d.move(player,.05,{gas:0,steer:0,brake:true,wet:0},0);
    assert.equal(player.v,0);
    const count=samples;
    for(let i=0;i<30;i++)d.move(player,.05,{gas:0,steer:0,brake:true,wet:0},0);
    assert.equal(samples,count);
    return {calls:lane,car:d.car};
  }
  const exact=run(true),cached=run(false);
  assert.deepEqual(cached.car,exact.car);
  // Count within the lane. Along the edge every step has to be exact.
  assert.ok(cached.calls<exact.calls*.4,[cached.calls,exact.calls]);
});

test('parked switches reuse unmodified buffers and batch distant bodies across makes',()=>{
  const proxy=[new T.BoxGeometry(),new T.MeshBasicMaterial()];
  const {S,access}=context({proxy,near:150});
  for(const k of [1,2])access.leave({x:k*8,y:0,z:0,h:0,pitch:0,bank:0},
    {k,plate:k,color:new T.Color(k,0,0)},2);
  access.update(0,0,false);
  const versions=m=>[m.instanceColor.version,m.instanceMatrix.version,m.geometry.attributes.savedPlate?.version];
  const near=S.children.map(versions);
  assert.equal(near.length,2);
  access.update(15,0,false);
  assert.deepEqual(S.children.map(versions),near);
  for(const air of [false,true]){
    access.update(air?0:200,0,air);
    assert.deepEqual(S.children.map(m=>m.count),[0,0,2]);
    const m=S.children[2],version=versions(m);
    assert.equal(m.geometry,proxy[0]);
    assert.equal(m.material,proxy[1]);
    access.update(air?10:220,0,air);
    assert.deepEqual(versions(m),version);
  }
  access.take(access.nearby({x:8,z:1,h:0}));
  access.update(200,0,false);
  assert.equal(S.children[2].count,1);
  assert.equal(S.children[2].instanceMatrix.array[12],16);
  access.update(0,0,false);
  assert.deepEqual(S.children.map(m=>m.count),[0,1,0]);
});

test('compact returned cars recover just the plate faces and share their indices across pages',()=>{
  const full=new T.BoxGeometry(),low=full.clone();
  const kind=new T.BufferAttribute(new Float32Array(24),1);
  for(let i=0;i<8;i++)kind.setX(i,4);
  full.setAttribute('kind',kind);
  low.setIndex(new T.BufferAttribute(full.index.array.slice(12),1));
  const CARS={cars:[[full,low]],still:new T.MeshBasicMaterial()};
  const {S,access}=context({CARS,compact:true});
  for(let i=0;i<17;i++)access.leave({x:i*5,y:0,z:0,h:0,pitch:0,bank:0},
    {k:0,plate:i,color:new T.Color()},2);
  access.update(0,0,false);
  const [a,b]=S.children;
  assert.equal(a.geometry.index,b.geometry.index);
  assert.equal(a.geometry.attributes.position,low.attributes.position);
  assert.equal(low.index.count,24);
  assert.deepEqual([...a.geometry.index.array],[...low.index.array,...full.index.array.slice(0,12)]);
});

test('a direct tap can select the second car and never resolves to a different car on a miss',()=>{
  const {access,item,things}=context();
  const p={x:-8,z:2,h:0};
  const next={x:-5.4,z:0,s:0,k:4,spec:{k:0},matrix:new T.Matrix4().makeTranslation(-5.4,0,0)};
  put(things,next);
  const aim=x=>new T.Raycaster(new T.Vector3(x,5,0),new T.Vector3(0,-1,0));
  assert.equal(access.nearby(p).parked,item);
  assert.equal(access.nearby(p,null,aim(-5.4)).parked,next);
  assert.equal(access.nearby(p,null,aim(-8)).parked,item);
  assert.equal(access.nearby(p,null,aim(-6.7)),undefined);
});

test('the fitted sheet stops a tap through to the next SUV but leaves the bare body selectable',()=>{
  const bytes=Buffer.from(pack.data,'base64'),still=new T.MeshStandardMaterial();
  // Decode just the real high-detail positions and indices for picking.
  const cars=pack.head.cars.slice(0,3).map(({geo:g})=>{
    const p=new T.BufferAttribute(new Float32Array(3*g.n),3);
    for(let i=0;i<g.n;i++)for(let j=0;j<3;j++)
      p.array[i*3+j]=g.mn[j]+g.s[j]*bytes.readUInt16LE(g.p[0]+8*i+2*j)/65535;
    const [offset,count]=g.lod[0];
    const index=new Uint16Array(bytes.buffer,bytes.byteOffset+offset,count);
    return [new T.BufferGeometry().setAttribute('position',p).setIndex(new T.BufferAttribute(index,1))];
  });
  const cover=fittedCovers({Buf,mats:{white:still}});
  for(const details of [{parkModel:0,silverCover:true},{parkModel:2,silverCover:'orange'},
      {parkModel:2,silverCover:'lime'},{parkModel:2,sunshade:true}]){
    const t={x:0,z:0,s:0,k:4,slot:0,...details};
    const suv={x:2.5,z:0,s:0,k:4,parkModel:1,slot:1};
    const things=spatialHash(8),body=cover(t);
    indexCar(things,suv);indexCar(things,t);
    const parked={m:[...new T.Matrix4().elements,...new T.Matrix4().makeTranslation(suv.x,0,0).elements]};
    const access=carAccess({CARS:{cars,still},things,traffic:[],locals:[{car:t,body}],parked,reachable:open});
    const p={x:-1.36,y:0,z:0,h:Math.PI/2};
    const ray=slope=>new T.Raycaster(new T.Vector3(p.x,1.62,0),new T.Vector3(1,-slope,0).normalize());
    // At this angle the ray just clears the roof but meets the fabric.
    const graze=ray(t.sunshade ? .11 : .09);
    assert.ok(graze.intersectObject(body).length);
    assert.equal(access.nearby(p,null,graze)?.parked,t);
    body.visible=false;
    assert.equal(access.nearby(p,null,graze)?.parked,suv);
    const low=ray(2);
    assert.equal(access.nearby(p,null,low)?.parked,t);
    body.visible=true;
    // Half covers expose the door. The full hatch sheet extends lower.
    if(t.sunshade||t.parkModel===0)assert.equal(low.intersectObject(body).length,0);
    assert.equal(access.nearby(p,null,low)?.parked,t);
    assert.equal(access.nearby(p,null,ray(-.5)),undefined);
  }
});

test('door checks include walls outside the midpoint cell at either end of the return shortcut',()=>{
  const h=spatialHash(12),clear=()=>false;
  h.put(9,-3,11,3,[10,-2,10,2]);
  assert.equal(seatPath({x:9,z:0},16,0,h,clear),false);
  assert.equal(seatPath({x:16,z:0},9,0,h,clear),false);
  assert.equal(seatPath({x:9,z:3},16,3,h,clear),true);
  assert.equal(seatPath({x:9,z:3},16,3,h,x=>x>14),false);
});

test('a bumper through the cell edge blocks walking and a single tap tests that car once',()=>{
  const t={k:4,x:-2.1,z:1.8,s:Math.PI/2};
  const grid=spatialHash(8);
  indexCar(grid,t);
  const p={x:.23,z:1.8,h:-Math.PI/2};
  assert(grid.get(p.x,p.z).includes(t));
  assert(parkedContact(t,p.x-t.x,p.z-t.z,.3));
  assert(parkedContact(t,2.91,1.49,.91));
  assert(!parkedContact(t,3.11,1.64,.91));
  let reads=0,hits=0;
  const things={get(...args){reads++;return grid.get(...args)}};
  assert.equal(closestCar(p,things,[],null,open,()=>++hits),t);
  assert.equal(reads,1);
  assert.equal(hits,1);
  assert(!closestCar({...p,x:1.81},grid,[],null,open));
});

test('the long returned pickup leaves no middle or bumper cell behind',()=>{
  const {access,things,item}=context();
  const spec=access.take({parked:item,k:item.parkModel});
  access.leave({x:4,y:0,z:4,h:Math.PI/2,pitch:0,bank:0},spec,3.284);
  const target=access.nearby({x:4,z:6,h:0});
  assert(parkedContact(target.parked,4.21,0,1.1));
  for(const x of [-.21,4,8.21])assert(things.get(x,4).includes(target.parked));
  assert.equal(access.take(target),spec);
  for(const x of [-.21,4,8.21])for(const z of [-.21,4,8.21])
    assert(!things.get(x,z).includes(target.parked));
});
