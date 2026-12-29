import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {hedgeLift,hedgeWalk,hedgeBlocked,hedgeLook,walkFurniture} from '../hedge-walk.js';

W.setData(data);
W.prepRoads();
const walls=[],batches={};
const items=hedgeWalk({...W,walls,buf:k=>batches[k]??=new W.Buf()});
const offset=(x,z)=>z+555.3-(x+84)*.7/183.7;

test('hedge walk looks uphill from eye level over the flags',()=>{
  const v=hedgeLook('#hedgewalk',W.ground);
  const x=v.x+Math.sin(v.yaw)*Math.cos(v.p)*v.d;
  const z=v.z+Math.cos(v.yaw)*Math.cos(v.p)*v.d;
  const y=W.ground(v.x,v.z)+v.focus+Math.sin(v.p)*v.d;
  assert.ok(Math.abs(offset(x,z)-3.592)<.001);
  assert.equal(hedgeLift(x,z),.15);
  assert.equal(hedgeLift(x,z-2),0);
  assert.equal(hedgeLift(x,z+1),.095);
  assert.ok(Math.abs(y-W.ground(x,z)-hedgeLift(x,z)-1.52)<.001);
  assert.ok(W.ground(x+39,z+.15)-W.ground(x,z)>2);
  assert.ok(hedgeBlocked({x,z,k:0})&&!hedgeBlocked({x,z,k:4}));
  assert.equal(hedgeLook('#elsewhere',W.ground),undefined);
});

test('hedge collisions stay outside the path and roadway',()=>{
  assert.equal(walls.length,13*4);
  for(const [x,z,X,Z] of walls){
    assert.ok(W.roadGap(x,z)>.2);
    const a=offset(x,z),b=offset(X,Z);
    assert.ok(Math.min(a,b)>4.01||Math.max(a,b)<3.33);
    assert.ok(Math.min(a,b)>2.3&&Math.max(a,b)<5.7);
  }
  const cars=items.filter(t=>t.k===4);
  assert.equal(cars.length,5);
  const [silver,dark,rear]=cars;
  assert.equal(silver.parkModel,2);
  assert.ok(silver.c.every(c=>c>.18&&c<.24)&&dark.c.every(c=>c<.06));
  assert.ok(Math.sin(silver.s)<-.99&&Math.sin(dark.s)<-.99&&Math.sin(rear.s)>.99);
  for(const [i,{x,z}] of cars.entries()){
    assert.ok(offset(x,z)+.92<2.3);
    if(i)assert.ok(x-cars[i-1].x>5);
  }
  const trees=items.filter(t=>t.k===0);
  assert.equal(trees.filter(t=>offset(t.x,t.z)>4.8).length,7);
  assert.equal(trees.filter(t=>offset(t.x,t.z)<-3).length,5);
  assert.ok(trees.every(({x,z})=>W.roadGap(x,z)>.8));
  assert.ok(hedgeBlocked({x:-50,z:-558.35,k:0}));
  // The bay east of the photo row relocates this verge behind the kerb.
  assert.ok(hedgeBlocked({x:-20,z:-558.21,k:0}));
  assert.ok(!hedgeBlocked({x:-20,z:-562.21,k:0}));
  assert.ok(!hedgeBlocked({x:10,z:-558.21,k:0}));
});

test('pavers and plant meshes fit the batch budget and the globes flank the gate',()=>{
  let n=0;
  for(const b of Object.values(batches)){
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
    assert.ok(b.I.subarray(0,b.ni).every(index=>index<b.nv));
    n+=b.nv;
  }
  assert.ok(n>10000&&n<55000);
  const lamps=[],walls=[];
  walkFurniture({...W,box(){},cyl(){},ball:(...p)=>lamps.push(p),solid:(...p)=>walls.push(p)});
  assert.equal(lamps.length,2);
  assert.ok(lamps[0][1]<walls[0][0]&&lamps[1][1]>walls[0][0]);
  assert.ok(offset(...walls[0])>5.6);
});

test('a changed survey skips the paving and furniture',()=>{
  const roads=W.roads.with(599,{...W.roads[599],w:6});
  assert.deepEqual(hedgeWalk({roads}),[]);
  walkFurniture({roads});
});

test('folded leaves have bounded vein coordinates and normalized surface normals',()=>{
  const b=batches.white;
  assert.ok(b.nv>40000);
  for(let i=0;i<b.nv;i++){
    const [x,y,z]=b.N.subarray(i*4,i*4+3);
    assert.ok(Math.abs(Math.hypot(x,y,z)-127)<1);
    for(const q of b.U.subarray(2*i,2*i+2))assert.ok(q>=0&&q<=1);
  }
});

test('only the two brackets light the hedge near the side passage',async()=>{
  const {MeshStandardMaterial}=await import('../lib/three.module.min.js');
  const mats={},night=[],local={};
  for(const m of ['hedge','plain','white','lane','qianseLeaves'])mats[m]=new MeshStandardMaterial({vertexColors:true});
  const park=mats.qianseLeaves;
  hedgeWalk({...W,mats,night,walls:[],buf:k=>local[k]??=new W.Buf()});
  assert.notEqual(mats.walkLeaves,park);
  assert.equal(mats.walkLeaves.map.image.width,256);
  assert.equal(mats.walkBlade.map.image.width,64);
  assert.equal(mats.walkSedge.map.image.width,256);
  assert.ok(local.walkSedge.nv>5000);
  assert.ok(Object.values(local).reduce((n,b)=>n+b.nv,0)<55000);
  assert.ok(night.every(([m])=>m!==park&&m.emissiveIntensity===0));
  for(const key of ['walkLeaves','walkBlade','hedgeFlags']){
    const b=local[key];
    let peak=0;
    for(let i=0;i<b.nv;i++){
      const value=b.C[i*4+3];
      if(b.P[i*3]>-50)assert.equal(value,0);
      peak=Math.max(peak,value);
    }
    assert.ok(peak>4000&&peak<65535,key);
  }
});

test('the opposite arch, sign plate and uphill lamp clear the path and roadway',()=>{
  const boxes=[],solids=[],poles=[],plate=new W.Buf();
  walkFurniture({...W,box:(...args)=>boxes.push(args),solid:(...args)=>solids.push(args),
    cyl:(...args)=>poles.push(args),ball(){},buf:()=>plate});
  const gate=solids.filter(([x,z])=>offset(x,z)<0);
  assert.equal(gate.length,2);
  // Protect the approach to the walk-up at (-46.2,-565.1), including
  // its clear width and the whole height of the gate at rider level.
  for(const [x,z,w] of gate)assert.ok(Math.abs(x+46.2)-w/2>1);
  for(const [,x,y,z,w,h,d] of boxes){
    if(offset(x,z)>=0||Math.abs(z+559)>1||y>W.ground(x,z)+1.8)continue;
    assert.ok(Math.abs(x+46.2)-w/2>1);
  }
  assert.ok(hedgeBlocked({x:-45.3,z:-558.9,k:2}));
  for(const [x,z,w,d] of solids){
    for(const a of [-.5,.5])for(const b of [-.5,.5]){
      const u=offset(x+a*w,z+b*d);
      assert.ok(u<-2.3||u>4.01);
      assert.ok(W.roadGap(x+a*w,z+b*d)>.2);
    }
  }
  const pitched=boxes.filter(([,x,,z,w,,,,,,angle])=>offset(x,z)<0&&w>1.5&&angle);
  assert.ok(pitched.some(q=>q[10]<0)&&pitched.some(q=>q[10]>0));
  assert.ok(poles.some(([,x,,z,,height])=>height>4&&offset(x,z)<-2.3));
  assert.equal(plate.nv,6);
  assert.equal(plate.ni,6);
  for(let i=0;i<plate.nv;i++){
    const [x,y,z]=plate.P.subarray(i*3,i*3+3);
    const u=offset(x,z);
    assert.ok(u>2.3&&u<3.33);
    assert.ok(y-W.ground(x,z)>1.8);
  }
});

test('the portrait crop keeps the near path, uphill exit and both lamps in frame',()=>{
  const v=hedgeLook('#hedgewalk',W.ground),aspect=959/1280;
  const hfov=2*Math.atan(Math.tan(Math.PI*v.minHorizontalFov/360)/aspect);
  const c=new PerspectiveCamera(Math.max(v.fov,180*hfov/Math.PI),aspect,.1,9000);
  const y=W.ground(v.x,v.z)+v.focus;
  c.position.set(v.x+v.d*Math.cos(v.p)*Math.sin(v.yaw),y+v.d*Math.sin(v.p),
    v.z+v.d*Math.cos(v.p)*Math.cos(v.yaw));
  c.lookAt(v.x,y,v.z);c.updateMatrixWorld();
  const project=(x,y,z)=>{
    const p=new Vector3(x,y,z).project(c);
    return [(1+p.x)*959/2,(1-p.y)*640];
  };
  const flag=d=>{
    const x=-69.45+d,z=-555.3+(x+84)*.7/183.7+3.67;
    return project(x,W.ground(x,z)+.15,z);
  };
  const globes=[];
  walkFurniture({...W,box(){},cyl(){},ball:(_,x,y,z)=>globes.push(project(x,y,z)),solid(){}});
  const close=([x,y],u,v)=>assert.ok(Math.abs(x-u)<14&&Math.abs(y-v)<12);
  close(flag(3),545,1145);
  close(flag(29),510,693);
  close(globes[0],713,615);
  close(globes[1],674,634);
});

test('the uphill photo line fits a rider through all eight cross hedges',()=>{
  for(const [x,z,a,b] of walls)for(const u of [offset(x,z),offset(a,b)]){
    assert.ok(Math.abs(u-3.592)>.62,'allow room for the rider through the staggered beds');
  }
});

test('the near trunk joins its crown above the flags and the hatch trim stays at the kerb',async()=>{
  const {MeshStandardMaterial}=await import('../lib/three.module.min.js');
  const mats={},local={};
  for(const m of ['hedge','plain','white','lane'])mats[m]=new MeshStandardMaterial({vertexColors:true});
  const row=hedgeWalk({...W,mats,night:[],walls:[],buf:k=>local[k]??=new W.Buf()});
  const trunk=row.find(t=>t.k===0&&t.lift>2);
  const centre=W.ground(trunk.x,trunk.z)+trunk.lift-.08;
  const vertices=key=>{
    const b=local[key];
    assert.ok(b.nv>0&&b.I.subarray(0,b.ni).every(i=>i<b.nv));
    return Array.from({length:b.nv},(_,i)=>Array.from(b.P.subarray(i*3,i*3+3)));
  };
  const bark=vertices('walkBark');
  const hatch=row.find(t=>t.k===4);
  assert.equal(mats.walkTrim.visible,true);
  hatch.taken=true;
  assert.equal(mats.walkTrim.visible,false);
  hatch.taken=false;
  assert.equal(mats.walkTrim.visible,true);
  assert.ok(bark.some(([x,y,z])=>y<W.ground(x,z)));
  assert.ok(bark.some(([x,y,z])=>Math.hypot(x-trunk.x,y-centre,z-trunk.z)<.27));
  assert.ok(bark.every(([x,,z])=>offset(x,z)>4.72));
  for(const [x,y,z] of vertices('walkCrown'))assert.ok(y-W.ground(x,z)>1.86);
  for(const [x,y,z] of vertices('walkTrim')){
    assert.ok(Math.hypot(x-hatch.x,z-hatch.z)<1.27&&offset(x,z)<2.33);
    const height=y-W.ground(x,z)-W.roadY(7);
    assert.ok(height>.955&&height<1.406);
  }
});
