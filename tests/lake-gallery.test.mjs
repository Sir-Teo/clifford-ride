import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Matrix4,Mesh,Scene,MeshBasicMaterial,BufferGeometry,BufferAttribute} from '../lib/three.module.min.js';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import map from '../data/map.json' with {type:'json'};
import {lakeSites} from '../estate-annexes.js';
import {galleryLift,galleryVerge,lakeGallery} from '../lake-gallery.js';
import {lakeFloor,lakePaving} from '../lake-walk.js';
import {segmentDistance} from '../navigation.js';
import {parkingHeights,poseParkedCars} from '../parking-pose.js';

W.setData(data);W.prepRoads();
const road=W.roads[5],distance=(x,z,r)=>Math.min(...r.p.slice(1).map((b,i)=>segmentDistance(x,z,r.p[i],b)));
const fittings=()=>data.items.filter(([x,z])=>x>5100&&x<5900&&z>8050&&z<8700)
  .map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100}));
function draw(){
  const walls=[],edges=[],buffers={},signs=[],posts=[],noop=()=>{};
  let boxes=0;
  lakeGallery({...W,walls:edges,mats:{},put:noop,at:noop,cyl:noop,V:(...a)=>new Vector3(...a),
    box:(m,x,y,z,w,h)=>{boxes++;if(w===.142)posts.push([x,y+h,z])},beam:()=>boxes++,solid:(...a)=>walls.push(a),sign:(...a)=>signs.push(a),
    buf:m=>buffers[m]??=new W.Buf()});
  return {edges,walls,buffers,boxes,signs,posts};
}

test('three lines on the brick ramp join 713 to the north footway of 环湖南路',()=>{
  const items=fittings(),{walls,edges}=draw();
  galleryVerge(items);
  for(const u of [-.85,0,.85]){
    let prev;
    for(let i=0;i<=150;i++){
      const z=814.95+.2547*i-.32*u,x=548.38+.154*(z-831)+u;
      if(!i)assert.ok(distance(x,z,W.roads[713])<1);
      if(i===150)assert.ok(distance(x,z,road)<6.6&&distance(x,z,road)>4.5);
      const h=galleryLift(x,z),y=lakeFloor(x,z,W.ground,17);
      assert.ok(h>0&&lakePaving(x,z));
      assert.equal(y,W.ground(x,z)+h);
      if(i)assert.ok(Math.abs(y-prev)<.06,[u,x,z,y-prev].join());
      prev=y;
      for(const [X,Z,w,d,a=0] of [[534,833,23,16,.18],[555,824,9.5,13,.1],...walls]){
        const dx=x-X,dz=z-Z;
        assert.ok(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))>w/2+.3||
          Math.abs(dx*Math.sin(a)+dz*Math.cos(a))>d/2+.3);
      }
      for(const e of edges)assert.ok(segmentDistance(x,z,e,e.slice(2))>.3);
      for(const t of items)if(t.k!==2)assert.ok(Math.hypot(t.x-x,t.z-z)>(t.k===4?2.55:.51));
    }
  }
});

test('both parking rows face the bend and clear the public walk and all tree trunks',()=>{
  const items=fittings(),trees=items.filter(t=>t.k<2);
  galleryVerge(items);
  const cars=items.filter(t=>t.k===4&&galleryLift(t.x,t.z));
  assert.equal(cars.length,15);
  assert.equal(items.filter(t=>t.k<2).length,trees.length);
  for(const t of cars){
    const {x,z,s}=t,c=Math.cos(s),a=Math.sin(s);
    for(const u of [-.92,.92])for(const v of [-2.2,2.2]){
      const X=x+c*u+a*v,Z=z-a*u+c*v;
      assert.ok(distance(X,Z,road)>6.6);
      assert.ok(galleryLift(X,Z)>0);
    }
    for(const p of trees){
      const dx=p.x-x,dz=p.z-z;
      assert.ok(Math.abs(dx*c-dz*a)>1.3||Math.abs(dx*a+dz*c)>2.55);
    }
    for(const other of cars)if(other!==t)assert.ok(Math.hypot(other.x-x,other.z-z)>2.47);
  }
});

test('the double-sided gable spans three pairs of columns above the shop walk',()=>{
  const {buffers:{plain,pave},walls,boxes,signs}=draw();
  assert.equal(plain.ni,12);
  assert.equal(pave.nv,18*7+(31+24)*3+110);
  assert.equal(pave.ni,(17*4+53*2)*6+300);
  assert.equal(walls.filter(w=>w[2]===.16).length,6);
  assert.ok(boxes<80&&pave.ni<1500);
  assert.ok(signs.some(([text])=>text.join('')==='老朋茶餐厅'));
  for(let i=0;i<plain.nv*3;i+=3){
    const [x,y,z]=plain.P.subarray(i,i+3);
    assert.ok(y-lakeFloor(x,z,W.ground,17)>2.65);
  }
  for(let i=0;i<pave.ni-300;i+=3){
    const [a,b,c]=pave.I.subarray(i,i+3).map(v=>3*v),p=pave.P;
    assert.ok((p[b+2]-p[a+2])*(p[c]-p[a])>(p[b]-p[a])*(p[c+2]-p[a+2]));
  }
});

test('the east return stays on the same bricks on the map and underfoot',()=>{
  const {buffers:{pave}}=draw();
  const [,ring]=map.D.sitePlans.find(([k,p])=>k==='court'&&W.inside(p,556.647,850.3352));
  for(const [x,z] of ring){
    assert.ok(Array.from({length:18*7},(_,i)=>i*3).some(j=>Math.hypot(x-pave.P[j],z-pave.P[j+2])<.008));
  }
  for(const [x,z] of [[556.24,850.122],[556.647,850.3352],[557.5606,850.2406]]){
    assert.ok(W.inside(ring,x,z));
    assert.equal(galleryLift(x,z),.279);
  }
});

test('the mapped awning fits the two pitches and clears the east tiled roof',()=>{
  const {buffers:{plain,metal},posts}=draw();
  const plans=map.D.sitePlans.filter(([k])=>k==='awningSun'||k==='awningShade');
  assert.equal(plans.length,2);
  for(let j=0;j<8;j++){
    const [x,,z]=plain.P.subarray(j*3,j*3+3);
    assert.ok(plans[j>>2][1].some(([u,v])=>Math.hypot(u-x,v-z)<.008));
  }
  // The southwest corner of the east shop used to pierce the sheet.
  const [x,z,w,d,a]=lakeSites.find(([x])=>x===555);
  const X=x-(w/2+1.2)*Math.cos(a)+(d/2+1.2)*Math.sin(a);
  const Z=z+(w/2+1.2)*Math.sin(a)+(d/2+1.2)*Math.cos(a);
  assert.ok(W.inside(plans[1][1],X,Z));
  const at=i=>new Vector3().fromArray(plain.P,i*3);
  const A=at(4),n=at(5).sub(A).cross(at(6).sub(A)).normalize();
  assert.ok(n.y>.9);
  assert.ok(new Vector3(X,W.ground(x,z)+3.82,Z).sub(A).dot(n)>.025);
  // All six post tops enter the framing without piercing the sheet.
  assert.equal(posts.length,6);
  for(const [x,y,z] of posts){
    const i=W.inside(plans[0][1],x,z)?0:4;
    const a=at(i),normal=at(i+1).sub(a).cross(at(i+2).sub(a)).normalize();
    const gap=a.sub(new Vector3(x,y,z)).dot(normal);
    assert.ok(gap>.028&&gap<.06);
  }
  // Three open faces per rib. Check the sides and underside on both slopes.
  assert.equal(metal.nv,27+16+56+26*12);
  for(let j=99;j<metal.nv;j+=4){
    const p=i=>new Vector3().fromArray(metal.P,(j+i)*3);
    const normal=new Vector3().fromArray(metal.N,j*4);
    assert.ok(p(1).sub(p(0)).cross(p(2).sub(p(0))).normalize().dot(normal)>126);
  }
});

test('compact scooters follow the sloped brick triangles in the car contact pass',()=>{
  const {buffers:{pave}}=draw(),scene=new Scene(),mats={pave:new MeshBasicMaterial()};
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(pave.P,3));
  g.setIndex(new BufferAttribute(pave.I,1));
  scene.add(new Mesh(g,mats.pave));
  const items=fittings();
  galleryVerge(items);
  const a=[{x:0,z:0,s:0},...items.filter(t=>t.fitTyres)];
  assert.equal(a.length,9);
  const m=new Float32Array(a.length*16);
  a.forEach(({x,z,s},i)=>new Matrix4().makeRotationY(s).setPosition(x,18,z).toArray(m,16*i));
  const first=m.slice(0,16);
  poseParkedCars({a:[],m:[]},[],scene,mats,W.ground,{a,m},true);
  assert.deepEqual(m.slice(0,16),first);
  for(let i=1;i<a.length;i++)for(const d of [-.56,.62]){
    const v=new Vector3(0,.005892,d).applyMatrix4(new Matrix4().fromArray(m,i*16));
    const [h]=parkingHeights([v.x],[v.z],scene,mats,W.ground);
    assert.ok(Math.abs(h-v.y)<.003);
  }
});

test('both gallery boards face the road above the hedge, with the arrow on the west',()=>{
  const {buffers:{metal,hedge}}=draw();
  for(let i=0;i<27;i++){
    const [x,y,z]=metal.P.subarray(i*3,i*3+3);
    const j=(i<15?2:3)*34*3,X=hedge.P[j],Z=hedge.P[j+2];
    assert.ok(Math.hypot(x-X,z-Z)<.45);
    assert.ok(y-W.ground(X,Z)>1.32&&y-W.ground(X,Z)<2.55);
  }
  const [tip,a,b]=Array.from(metal.I.subarray(18,21),i=>new Vector3().fromArray(metal.P,3*i));
  assert.ok(tip.x<a.x&&tip.x<b.x);
  assert.ok(a.sub(tip).cross(b.sub(tip)).z>0);
});

test('the walk follows the visible kerb around every rounded hedge end',()=>{
  const {buffers:{hedge,pave},edges}=draw();
  assert.equal(edges.length,50);
  assert.equal(hedge.nv,5*34);
  assert.equal(hedge.ni/3,150);
  for(let j=0;j<5;j++){
    const centre=j*34*3,x=hedge.P[centre],z=hedge.P[centre+2];
    const ring=edges.slice(j*10,j*10+10);
    for(let i=0;i<=10;i++){
      const p=centre+3+3*i*3,q=3*(pave.nv-110+22*j+2*i);
      const [X,h,Z]=hedge.P.subarray(p,p+3);
      const [a,b,c,d]=ring[i%10];
      assert.ok(Math.hypot(a-X,b-Z)<.0001);
      assert.deepEqual([c,d],ring[(i+1)%10].slice(0,2));
      const r=Math.hypot(a-x,b-z);
      assert.ok(r<2.771&&r>2.12);
      assert.ok(Math.abs(Math.hypot(c-a,d-b)-(i%5===4?3.94:1.6*Math.sin(Math.PI/8)))<1e-6);
      assert.ok(Math.abs(h-W.ground(X,Z)-.85)<.001);
      assert.deepEqual(hedge.P.subarray(p+3,p+6),pave.P.subarray(q,q+3));
      assert.ok(pave.P[q+4]<W.ground(X,Z));
      assert.ok(pave.P[q+1]-W.ground(X,Z)>galleryLift(X,Z)+.08);
    }
  }
  for(const b of [hedge,pave])for(let i=b===hedge?0:b.ni-300;i<b.ni;i+=3){
    const p=j=>new Vector3().fromArray(b.P,b.I[i+j]*3);
    const n=p(1).sub(p(0)).cross(p(2).sub(p(0))).normalize();
    assert.ok(n.dot(new Vector3().fromArray(b.N,b.I[i]*4).normalize())>.9);
  }
});

test('display stands stay on the west side of the covered walk before the scooters',()=>{
  const {buffers:{metal},walls}=draw();
  const items=fittings();
  galleryVerge(items);
  const stands=walls.filter(w=>w[2]===.81);
  assert.equal(stands.length,2);
  for(const [i,[x,z,w,d,a]] of stands.entries()){
    for(const side of [-1,1])for(const edge of [-1,1]){
      const X=x+Math.cos(a)*side*w/2+Math.sin(a)*edge*d/2;
      const Z=z-Math.sin(a)*side*w/2+Math.cos(a)*edge*d/2;
      assert.equal(galleryLift(X,Z),.121);
      assert((X-548.38)*Math.cos(.153)-(Z-831)*Math.sin(.153)<-1.72);
      assert(items.filter(t=>t.fitTyres).every(t=>Math.hypot(t.x-X,t.z-Z)>1.2));
    }
    for(let j=i?43:27;j<(i?99:43);j++){
      const [X,Y,Z]=metal.P.subarray(j*3,j*3+3);
      const depth=(X-x)*Math.sin(a)+(Z-z)*Math.cos(a);
      assert(depth>.0415&&depth<.07);
      assert(Y>W.ground(x,z)+.13&&Y<W.ground(x,z)+1.8);
    }
  }
});
