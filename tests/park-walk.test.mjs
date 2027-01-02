import {PerspectiveCamera,Vector3} from '../lib/three.module.min.js';
import {parkBoughs} from '../qianse-boughs.js';
import {castContact,tortoise,rabbit} from '../park-animals.js';
import {parkAggregate} from '../park-paving.js';
import {northRoute} from '../qianse-brick.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {roadIndex,seg} from '../navigation.js';
import {qianseGrove} from '../qianse-grove.js';
import {inQiansePlaza} from '../qianse.js';
import {rideStart} from '../ride-starts.js';
import {parkCanopy,parkWalk,parkPaving,parkRoute,parkBranch,parkCentre,parkPlants,parkLook,parkLift} from '../park-walk.js';
import {cloudCover} from '../photo-views.js';

const [X,Z]=parkCentre;
W.setData(data);
W.prepRoads();
const batches={},walls=[];
parkWalk({...W,mats:null,walls,buf:name=>batches[name]??=new W.Buf()});

test('park meshes have finite vertices, indexed faces and the painted dome',()=>{
  for(const [name,b] of Object.entries(batches)){
    assert.ok(b.ni>0&&b.ni%3===0,name);
    assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv),name);
    assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite),name);
    assert.ok(b.U.subarray(0,b.nv*2).every(Number.isFinite),name);
  }
  const b=batches.scutes;
  assert.ok(b.U.subarray(0,b.nv*2).every(x=>x>=0&&x<=1));
  // Anchor each tile to its local terrain even where the plaza spans two grid triangles.
  const p=batches.parkStone;
  for(let i=0;i<p.nv*3;i+=3){
    const x=p.P[i],z=p.P[i+2];
    assert.ok(Math.abs(p.P[i+1]-W.ground(x,z)-parkLift(x,z))<.015);
  }
});

test('both figures are inside 千色园 and the walk joins 绿怡东路 to the plaza',()=>{
  const park=W.pts(data.areas[135][1]);
  const label=data.pois.find(([name])=>name==='千色园');
  assert.ok(W.inside(park,label[2],label[3]));
  for(const b of [batches.animalPaint,batches.scutes]){
    for(let i=0;i<b.nv*3;i+=3)assert.ok(W.inside(park,b.P[i],b.P[i+2]));
  }
  for(const [x,z] of walls)assert.ok(W.inside(park,x,z)&&!inQiansePlaza(x,z));
  const [x,z]=parkRoute[0],{r,e}=roadIndex(W.roads).nearRoad(x,z);
  assert.equal(r.n,'绿怡东路');
  assert.ok(e>1.7&&e<2.1);
  assert.equal(parkLift(x,z),W.roadY(r.c)+.11);
  assert.ok(inQiansePlaza(...parkRoute.at(-1)));
  for(const [x,z] of [...parkRoute,...parkBranch])assert.ok(parkPaving(x,z));
  assert.equal(parkPaving(337,390),false);
});

test('the bike clears trees and both animal footprints between the pads',()=>{
  const items=data.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}))
    .filter(t=>t.k<4&&t.x>95&&t.x<145&&t.z> -572&&t.z< -225);
  qianseGrove(items);
  parkPlants(items);
  for(const [x,z] of [...parkRoute,...parkBranch])for(const t of items)if(t.k!==2)
    assert.ok(Math.hypot(x-t.x,z-t.z)>1.12,`trunk at ${t.x}, ${t.z}`);
  const start=rideStart('#parkride');
  assert.ok(walls.length>=15);
  for(let d=0;d<46;d+=.1){
    const x=start.x+Math.sin(start.h)*d,z=start.z-Math.cos(start.h)*d;
    for(const [a,b,c,e]of walls)assert.ok(seg(x,z,[a,b],[c,e])[0]>.62);
    for(const t of items)if(t.k!==2)assert.ok(Math.hypot(x-t.x,z-t.z)>.52);
  }
});
test('the photo cameras are at standing height and see filtered daylight',()=>{
  for(const view of ['#brickwalk','#tortoise']){
    const {x,z,p,d,yaw,focus}=parkLook(view,W.ground);
    const u=x+d*Math.cos(p)*Math.sin(yaw),v=z+d*Math.cos(p)*Math.cos(yaw);
    const h=W.ground(x,z)+focus+d*Math.sin(p)-W.ground(u,v);
    assert.ok(parkPaving(u,v)&&h>1.5&&h<2.05);
    assert.ok(cloudCover(view)>0&&cloudCover(view)<cloudCover('#lakeview'));
  }
  assert.equal(cloudCover('#ride18'),0);
});

test('warm light reaches the path and both figures, leaving the ends in shade',()=>{
  const mesh=batches.parkStone;
  let peak=0,end=0;
  for(let i=0;i<mesh.nv;i++){
    const alpha=mesh.C[i*4+3]/65535;
    peak=Math.max(peak,alpha);
    if(mesh.P[i*3+2]<Z-55||mesh.P[i*3+2]>-277)end=Math.max(end,alpha);
  }
  assert.ok(peak>.25&&peak<.95);
  assert.equal(end,0);
  const paint=batches.animalPaint,lit=[0,0];
  for(let i=0;i<paint.nv;i++){
    const side=Number(paint.P[3*i]>X);
    lit[side]=Math.max(lit[side],paint.C[i*4+3]/65535);
  }
  assert.ok(lit.every(f=>f>.25&&f<1));
  assert.ok(batches.scutes.C.some((v,i)=>i%4===3&&v>5000));
  assert.ok(batches.walkLens.C.subarray(0,batches.walkLens.nv*4).every((v,i)=>i%4!==3||v===65535));
});

test('park planting stays separate from the uphill clipped hedge',()=>{
  assert.ok(batches.qianseLeaves.nv>10000);
  assert.equal(batches.walkLeaves,undefined);
});

test('the tortoise paint, dark markings and orange inner ears retain their distinct pigments',()=>{
  const b=batches.animalPaint;
  let teal=0,dark=0,ochre=0;
  for(let i=0;i<b.nv;i++){
    const r=b.C[i*4]/32768,g=b.C[i*4+1]/32768,blue=b.C[i*4+2]/32768;
    if(b.P[i*3]<X){
      if(r<.08&&g>.14&&blue>.095)teal++;
      if(r<.02&&g<.04&&blue<.03)dark++;
    }else if(r>.5&&g<.4&&blue<.05)ochre++;
  }
  assert.ok(teal>1500&&dark>150&&ochre>100);
});

test('the front shell clears the feet and the pad reaches around the brow',()=>{
  const b=batches.scutes;
  let low=Infinity,high=0;
  for(let i=0;i<b.nv*3;i+=3){
    const y=b.P[i+1]-W.ground(b.P[i],b.P[i+2]);
    low=Math.min(low,y);high=Math.max(high,y);
  }
  assert.ok(low>.86&&low<1.1&&high>2.2&&high<2.34);
  const pads=batches.walkPlaster;
  let edges=0;
  for(let i=0;i<pads.nv*3;i+=3){
    const [x,y,z]=pads.P.subarray(i,i+3);
    if(z>Z-.44&&z<Z-.1&&x>X-2.65&&x<X-1.55&&Math.abs(y-W.ground(x,z)-.129)<.001)edges++;
  }
  assert.ok(edges>6,'green lobe in front of the casting');
});

test('the brickwalk grate has two raised flanges and leaves on the near approach',()=>{
  const iron=batches.walkIron,leaves=batches.qianseLeaves;
  let flanges=0,channel=0,fallen=0;
  for(const b of [iron,leaves])for(let i=0;i<b.nv*3;i+=3){
    const [x,y,z]=b.P.subarray(i,i+3);
    if(z< -342||z> -339)continue;
    const h=y-W.ground(x,z);
    if(b===iron&&x>120&&x<121){
      if(Math.abs(h-.088)<.0001)flanges++;
      if(Math.abs(h-.073)<.0001)channel++;
    }
    if(b===leaves&&x>119&&x<120.05&&h>.1&&h<.156)fallen++;
  }
  assert.ok(flanges>=140&&channel>=70&&fallen>=70);
});

test('the two walks share repeatable, mipmapped aggregate with independent grain and stain scales',()=>{
  const a=parkAggregate(W.rng),b=parkAggregate(W.rng);
  assert.deepEqual(a.image.data,b.image.data);
  assert.equal(a.image.data.byteLength,256*256*4);
  assert.ok(a.generateMipmaps);
  let grain=0,stain=0;
  for(let i=4;i<a.image.data.length;i+=4){
    const v=a.image.data;
    grain+=Math.abs(v[i]-v[i-4]);stain+=Math.abs(v[i+1]-v[i-3]);
  }
  assert.ok(grain>stain*4&&stain>0);
});

test('the exposed north margin has low leaves and the cord stays clear of the bicycle',()=>{
  const leaves=batches.qianseLeaves,iron=batches.walkIron;
  assert.ok(!parkPaving(X-.65,Z-4.5));
  assert.ok(parkPaving(X+.48,Z-4.5));
  let lowLeaves=0,cord=0;
  for(let i=0;i<leaves.nv*3;i+=3){
    const x=leaves.P[i],z=leaves.P[i+2],h=leaves.P[i+1]-W.ground(x,z);
    if(x>X-2.5&&x<X-.65&&z>Z-5&&z<Z-4&&h>.12&&h<.36)lowLeaves++;
  }
  for(let i=0;i<iron.nv*3;i+=3){
    const x=iron.P[i],z=iron.P[i+2],h=iron.P[i+1]-W.ground(x,z);
    if(x<X&&x>X-4.5&&z>Z-6.2&&z<Z-2.2&&h>.2&&h<.38){
      cord++;
      for(const [a,b] of parkRoute)assert.ok(Math.hypot(x-a,z-b)>.8);
    }
  }
  assert.ok(lowLeaves>600&&cord>=100);
});

test('the two red discs and outcrop leave the entire walk clear',()=>{
  const metal=batches.walkIron,red=[0,0];
  for(let i=0;i<metal.nv;i++){
    const x=metal.P[i*3],y=metal.P[i*3+1],z=metal.P[i*3+2];
    if(z<Z+8||z>Z+10||y-W.ground(x,z)<.77||metal.C[4*i]<9000)continue;
    if(metal.C[i*4+1]*2>metal.C[i*4])continue;
    red[+(x>X)]++;
  }
  assert.ok(red.every(n=>n>=150),'red marker on each side');
  for(const [x,z] of parkRoute)for(const [a,b,c,d] of walls){
    if(b<Z+8||b>Z+13)continue;
    assert.ok(seg(x,z,[a,b],[c,d])[0]>1.25,'backdrop clips path');
  }
});

// Use the supplied portrait dimensions. Check the silhouettes projected
// from the actual meshes, including the slope and horizontal fov limit.
function portrait(hash){
  const {x,z,p,d,yaw,focus,fov,minHorizontalFov}=parkLook(hash,W.ground);
  const aspect=959/1280;
  const vMin=360/Math.PI*Math.atan(Math.tan(minHorizontalFov*Math.PI/360)/aspect);
  const camera=new PerspectiveCamera(Math.max(fov,vMin),aspect,.05,120);
  camera.position.set(x+d*Math.cos(p)*Math.sin(yaw),W.ground(x,z)+focus+d*Math.sin(p),
    z+d*Math.cos(p)*Math.cos(yaw));
  camera.rotation.set(-p,yaw,0,'YXZ');
  camera.updateMatrixWorld();
  return (x,y,z)=>{
    const v=new Vector3(x,y,z).project(camera);
    return [(1+v.x)*479.5,(1-v.y)*640,v.z];
  };
}

test('the brick loop is paved, has room to ride, and the figures stay outside the portrait',()=>{
  const project=portrait('#brickwalk');
  const park=W.pts(data.areas[135][1]);
  for(let i=1;i<northRoute.length;i++){
    const [a,b]=northRoute[i-1],[x,z]=northRoute[i];
    assert.ok(Math.hypot(a-x,b-z)<.71);
    assert.ok(W.inside(park,x,z));
    for(const [u,v,w,h] of walls)assert.ok(seg(x,z,[u,v],[w,h])[0]>.61);
    for(let j=0;j<4;j++)assert.ok(parkPaving(x+(a-x)*j/4,z+(b-z)*j/4));
  }
  for(const b of [batches.animalPaint,batches.scutes])
    for(let i=0;i<b.nv*3;i+=3)assert.ok(project(b.P[i],b.P[i+1],b.P[i+2])[2]>1);
  // Approximate centre of the curved brick ribbon at four distances.
  for(const [d,u,v] of [[3,360,1275],[6,361,964],[9,260,870],[14,406,795]]){
    const [x,z]=northRoute.find(([x,z])=>x>115&&Math.abs(z+336+d)<.25);
    const [a,b]=project(x,W.ground(x,z)+parkLift(x,z),z);
    assert.ok(Math.abs(a-u)<24&&Math.abs(b-v)<22,`brick centre ${a}, ${b}`);
  }
});

test('photo 4 frames the rabbit on the left and crops the painted shell on the right',()=>{
  const project=portrait('#tortoise');
  for(const [b,xMin,yMin,xMax] of [[batches.animalPaint,58,676,251],[batches.scutes,681,636,null]]){
    let l=Infinity,t=Infinity,r=-Infinity;
    for(let i=0;i<b.nv*3;i+=3){
      if(b===batches.animalPaint&&b.P[i]<X)continue;
      const [x,y]=project(b.P[i],b.P[i+1],b.P[i+2]);
      l=Math.min(x,l);t=Math.min(t,y);r=Math.max(x,r);
    }
    assert.ok(Math.abs(l-xMin)<33&&Math.abs(t-yMin)<25,`top left ${l}, ${t}`);
    assert.ok(xMax===null?r>959:Math.abs(r-xMax)<18);
  }
});

test('the high fork casts over the path with headroom for the rider',()=>{
  for(const compact of [false,true]){
    const meshes={};
    parkCanopy({...W,mats:{gardenSpray:true},buf:key=>meshes[key]??=new W.Buf()},compact);
    let overhead=0;
    for(const b of Object.values(meshes)){
      assert.ok(b.I.subarray(0,b.ni).every(i=>i<b.nv));
      assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
      for(let i=0;i<b.nv*3;i+=3){
        const [x,y,z]=b.P.subarray(i,i+3);
        if(Math.abs(x-X)<1.1&&z>Z-5&&z<Z+2){
          assert.ok(y-W.ground(x,z)>3.25);
          overhead++;
        }
      }
    }
    assert.ok(overhead>1500);
  }
});

test('the forked trees keep the approach, north loop and gate clear in both profiles',()=>{
  for(const compact of [false,true]){
    const meshes={};
    parkBoughs({...W,mats:{gardenSpray:true},buf:key=>meshes[key]??=new W.Buf()},compact);
    let trunks=0,twigs=0,faces=0;
    for(const b of Object.values(meshes)){
      faces+=b.ni/3;
      for(let i=0;i<b.nv*3;i+=3){
        const [x,y,z]=b.P.subarray(i,i+3);
        const height=y-W.ground(x,z);
        if(z< -340&&z> -350&&x<118&&height<1.2)trunks++;
        if(z< -340&&z> -344&&x>121&&height>1.5&&height<3.2)twigs++;
        if(height>2.4)continue;
        for(const [u,v] of [...parkRoute,...parkBranch])assert.ok(Math.hypot(x-u,z-v)>.76);
      }
    }
    assert.ok(trunks>100&&twigs>150);
    assert.ok(faces<(compact?9000:13000));
  }
});

test('the pad darkens around the turned head, front toes and rabbit feet',()=>{
  function light(model,x,z){
    const s=model.ratio*Math.sin(model.turn),c=model.ratio*Math.cos(model.turn);
    return castContact(model,c*x+s*z,s*x-c*z);
  }
  for(const [model,front] of [[tortoise,2.06],[rabbit,1.49]]){
    const row=[0,.18,.39,.76].map(d=>light(model,0,front+d));
    assert.ok(row[0]<.12&&row[3]>.95);
    assert.ok(row.every((sample,i)=>!i||sample>row[i-1]));
  }
  for(const side of [-1,1]){
    assert.ok(light(tortoise,side*1.66,side>0?1.17:1.33)<.15);
    assert.ok(light(rabbit,side*.697,-.78)<.15);
    assert.ok(light(rabbit,side*.607,.657)<.15);
    assert.ok(light(tortoise,side*2.42,1.17)>.8);
  }
});

test('four brick courses share a filtered panel of 24 slats, including the wide end bar',()=>{
  const {data,width,height}=parkAggregate(W.rng).image,slats=[];
  let open=true;
  for(let y=0;y<height;y++){
    const value=data[4*y*width+3];
    assert.equal(data[4*(y*width+width-1)+3],value);
    if(value&&open)slats.push(0);
    if(value)slats[slats.length-1]++;
    open=value===0;
  }
  assert.equal(slats.length,24);
  assert.ok(slats.slice(1).every(width=>width>=5&&width<slats[0]));
});

test('recessed grate turns through a quarter circle at both ends of the side entrance',()=>{
  const b=batches.parkStone;
  let flags=0,bricks=0,straight=0,curved=0,returns=0;
  for(let i=0;i<b.nv;i+=4){
    const u=b.U[2*i];
    if(u===-6){flags++;continue}
    if(u===-2){bricks++;continue}
    if(u!==-4)continue;
    const [x,y,z]=b.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-.087)<.0001);
    const span=b.U[2*(i+3)+1]-b.U[i*2+1];
    if(span===.25){straight++;continue}
    assert.equal(span,.0625);
    curved++;
    assert.ok(z< -341.9&&z> -345.5);
    const dz=Math.abs(b.P[3*i+5]-z);
    if(dz>.156)returns++;
  }
  assert.ok(flags>1000&&bricks>4000);
  assert.equal(straight,248);
  assert.equal(curved,32);
  assert.ok(returns>=4);
});

test('three southward street bearings locate the court at the north end of the same garden',()=>{
  // Approximate visible centres in the May 2017 panorama strips. Register
  // the Baidu station laterally to the 580 axis before comparing headings.
  const axis=z=>{
    const p=W.roads[580].p,i=p.findIndex(([,v])=>v<=z);
    const [x,a]=p[i-1],[y,b]=p[i];
    return x+(y-x)*(z-a)/(b-a);
  };
  const bearing=(z,m)=>Math.atan2(X-m.u-axis(z),z-Z-m.d)*180/Math.PI;
  for(const [z,shell,ears] of [[-519.53,154,144],[-513.34,144,135],[-503.06,117]]){
    assert.ok(Math.abs(bearing(z,tortoise)-shell)<3);
    if(ears)assert.ok(Math.abs(bearing(z,rabbit)-ears)<3);
  }
  // On the return bearing the shell is left of the rabbit. Both are north.
  assert.ok(bearing(-483.51,tortoise)<bearing(-483.51,rabbit)&&bearing(-483.51,rabbit)<90);
  const a=rideStart('#parkride'),b=rideStart('#brickride');
  assert.ok(a.z< -525&&b.z===-336&&Math.cos(a.h)<-.99&&Math.cos(b.h)>.99);
});

test('the whole mesh stays inside 千色园 past the gate, including both shoulders of the approach',async()=>{
  const {luyiGate}=await import('../luyi-gate.js');
  const gate=[],cells={},estate=W.pts(data.estate[0]),garden=W.pts(data.areas[135][1]);
  const {streetMouth}=await import('../hongfu-mouth.js');
  const site={...W,buf:m=>cells[m]??=new W.Buf(),solid:(...v)=>gate.push(v),box(){},cyl(){},sign(){},walls:[],items:[]};
  luyiGate(site);streetMouth(site);
  assert.ok(gate.some(([,z])=>z===-570));
  for(const b of Object.values(batches))for(let i=0;i<b.nv*3;i+=3){
    const x=b.P[i],z=b.P[i+2];
    assert.ok(z> -565.4&&W.inside(garden,x,z));
    if(z> -530||b!==batches.parkStone)continue;
    assert.ok(W.inside(estate,x,z));
    for(const [u,v,w,d] of gate)assert.ok(Math.abs(x-u)>w/2+.19||Math.abs(z-v)>d/2+.19);
  }
  for(const p of garden)assert.ok(W.inside(estate,...p));
  for(const line of [parkRoute,parkBranch]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i],length=Math.hypot(x-u,z-v);
      assert.ok(length>0&&length<1.16);
      assert.ok(Math.abs(W.ground(x,z)+parkLift(x,z)-W.ground(u,v)-parkLift(u,v))<.08*length);
      for(let k=0;k<4;k++)assert.ok(parkPaving(x+(u-x)*k/4,z+(v-z)*k/4));
    }
  }
  for(const q of [parkBranch[0],parkBranch.at(-1)])assert.ok(parkRoute.some(p=>Math.hypot(q[0]-p[0],q[1]-p[1])<.001));
});

test('pavers meet across the full width of the northern brick turn',()=>{
  const b=batches.parkStone;
  const edge=new Set();
  for(let i=0;i<b.nv*3;i+=3)if(Math.abs(b.P[i+2]+375)<.001&&b.P[i]>116.8&&b.P[i]<118.28)
    edge.add(b.P[i].toFixed(3));
  // The last paving row and the return have 12 and 10 subdivisions,
  // respectively. They share the endpoints and the middle joint.
  assert.equal(edge.size,21);
  assert.ok(edge.has('116.810')&&edge.has('118.270')&&edge.has('117.540'));
});
