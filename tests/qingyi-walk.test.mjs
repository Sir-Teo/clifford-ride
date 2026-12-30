import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {qiNorthMarker,qiNorthLift,seventhGate} from '../qingyi-north.js';
import {gardenCar} from '../garden-cars.js';
import {poseParkedCars,parkingHeights} from '../parking-pose.js';
import * as T from '../lib/three.module.min.js';

W.setData(data);
W.prepRoads();
const road=W.roads[77];
const [x,z,tx,tz]=W.at(road,0);
const local=(a,b)=>[(a-x)*tx+(b-z)*tz,(b-z)*tx-(a-x)*tz];

test('both striped feet sit on the passage and leave three metres between them',()=>{
  const boxes=[],walls=[];
  qiNorthMarker({...W,box:(...q)=>boxes.push(q),solid:(...q)=>walls.push(q)});
  assert.equal(boxes.length,10);
  assert.equal(walls.length,2);
  const stations=[];
  for(const [a,b,w,l] of walls){
    const [d,v]=local(a,b);
    assert.ok(v>3.82&&Math.abs(d-48.51)+l/2<2.35);
    stations.push(d);
    let y=W.ground(a,b)+.117-.047;
    for(const [,X,Y,Z,width,h,depth] of boxes.filter(t=>t[1]===a&&t[3]===b)){
      assert.ok(Math.abs(y-Y)<.0001&&width<=w+.002&&depth<=l+.002);
      y+=h;
    }
    assert.ok(Math.abs(y-W.ground(a,b)-.703)<.001);
  }
  assert.ok(stations[1]-stations[0]-.339>3.2);
  qiNorthMarker({roads:[],box:assert.fail});
});

for(const compact of [false,true])test('青怡路 right cover follows the road triangles and gridded bays face the drive, compact='+compact,()=>{
  const scene=new T.Scene();
  const all=W.roads.slice();
  for(const k of ['road','lane','pave','kerb','paint','plain','laneIron'])W.mats[k]=new T.MeshBasicMaterial();
  try{
    W.roads.splice(0,W.roads.length,road);
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{ W.roads.splice(0,W.roads.length,...all); }
  const X=[],Z=[],Y=[];
  let panels=0,area=0;
  for(const mesh of scene.children){
    const grid=mesh.material===W.mats.shanPaver;
    if(!grid&&mesh.material!==W.mats.laneIron)continue;
    const {position:p}=mesh.geometry.attributes;
    if(grid){
      const I=mesh.geometry.index.array;
      for(let i=0;i<I.length;i+=3){
        const a=I[i],b=I[i+1],c=I[i+2];
        const m=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-
          (p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))/2;
        assert.ok(m>1e-5);
        panels+=m;
      }
    }
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getZ(i),[d,v]=local(a,b);
      if(grid){
        assert.ok(d>=8.99&&d<86.61&&Math.abs(v)>3.819&&Math.abs(v)<9.421);
      }else{
        assert.ok(Math.abs(d-26.52)<.461&&Math.abs(v-1.49)<.461);
        X.push(a);Z.push(b);Y.push(p.getY(i));
      }
    }
    if(!grid){
      const idx=mesh.geometry.index.array;
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i],b=idx[i+1],c=idx[i+2];
        area+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-
          (p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))/2;
      }
    }
  }
  // 37 complete bays plus the two rounded ends of different radii.
  const extra=(1.86+1.54)*5.6-(1.86**2+1.54**2)*(1-4.5*Math.sin(Math.PI/18));
  assert.ok(Math.abs(panels-(37*3.1*5.6+extra))<.01,panels);
  assert.ok(Math.abs(area-.92**2)<.0001,area);
  const heights=parkingHeights(X,Z,scene,W.mats,W.ground);
  Y.forEach((h,i)=>assert.ok(Math.abs(h-heights[i]-.009)<.0001,[i,h,heights[i]].join()));
});

test('the numbered green plate hangs from its own post, inside the apartment garden',()=>{
  const calls=[],letters=[],trees=[],walls=[];
  const env={...W,box(){},cyl(){},sign:(...q)=>calls.push(q),
    buf:()=>new W.Buf(),solid:(...q)=>walls.push(q)};
  seventhGate(env,trees);
  assert.equal(trees.length,6);
  assert.equal(calls.length,2);
  assert.ok(Math.abs(calls[1][4]-calls[0][4]-Math.PI)<1e-8);
  for(const [,x,,z,,w,h,opts] of calls){
    assert.ok(w/h>1.7&&opts.streetPlate&&W.inside(W.pts(data.estate[0]),x,z));
    opts.draw({scale(){},fillRect(){},fillText:t=>letters.push(t)},240,160);
    assert.deepEqual(letters.splice(0),['青怡','7','GREENARY','STREET','街']);
  }
  for(const [x,z] of walls){
    const [d,v]=local(x,z);
    assert.ok(v>9&&Math.abs(d-48.51)>2.6);
  }
  for(const {x,z} of trees){
    assert.equal(qiNorthLift(x,z),0);
    assert.ok(W.inside(W.pts(data.estate[0]),x,z));
  }
});

for(const compact of [false,true])test('the rack truck backs onto the road with four supported tyres, compact='+compact,()=>{
  const trucks=W.D.qiNorth.cars.filter(t=>W.D.qiBays.paint.get(t)?.vehicle==='flatbed');
  assert.equal(trucks.length,1);
  const [X,Z,,theta]=trucks[0],paint=W.D.qiBays.paint.get(trucks[0]);
  const x=X/10,z=Z/10,s=theta/100,body=gardenCar(paint.vehicle);
  const bounds=new T.Box3().setFromObject(body);
  assert.ok(bounds.max.y>2.35&&Math.abs(bounds.min.y)<.0001&&bounds.min.z> -2.6&&bounds.max.z<2.6);
  const scene=new T.Scene(),all=W.roads.slice();
  try{
    W.roads.splice(0,W.roads.length,road);
    W.makeRoads([],compact);
    W.flush(scene);
  }finally{ W.roads.splice(0,W.roads.length,...all); }
  const m=new Float32Array(16);
  new T.Matrix4().makeRotationY(s).setPosition(x,0,z).toArray(m);
  poseParkedCars({a:[{x,z,s,...paint}],m},[],scene,W.mats,W.ground);
  const matrix=new T.Matrix4().fromArray(m),P=[];
  const {half,front,rear}=paint.axles;
  for(const u of [-half,half])for(const v of [rear,front])P.push(new T.Vector3(u,0,v).applyMatrix4(matrix));
  const H=parkingHeights(P.map(p=>p.x),P.map(p=>p.z),scene,W.mats,W.ground);
  for(const [i,p] of P.entries())assert.ok(Math.abs(p.y-H[i])<.004&&H[i]-W.ground(p.x,p.z)>.125);
  for(const mesh of body.children){
    const a=mesh.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
      const p=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(matrix);
      assert.equal(qiNorthLift(p.x,p.z),.143);
    }
  }
});

test('six lanterns retain their stem and tapered glass between the metal collars',()=>{
  const cells={},collars=[];
  seventhGate({...W,box(){},sign(){},solid(){},cyl:(...a)=>collars.push(a),
    details:{batch:m=>cells[m]??=new W.Buf(false)}},[]);
  const lower=collars.filter(a=>a[4]===.093);
  assert.equal(lower.length,6);
  for(const [m,n,r,R] of [['metal',7,.038,.038],['white',5,.059,.098]]){
    const {nv,ni,P,I}=cells[m];
    assert.equal(nv,6*n*2);
    assert.equal(ni/3,6*n*2);
    for(let i=0;i<nv;i++){
      const j=Math.floor(i/(2*n)),[,x,y,z]=lower[j];
      const stem=j%3===1?.33:.215;
      const height=m==='metal'?(i%2?-stem:0):(i%2?.068:.229);
      assert.ok(Math.abs(P[i*3+1]-y-height)<.0001);
      assert.ok(Math.abs(Math.hypot(P[i*3]-x,P[i*3+2]-z)-(i%2?r:R))<.0001);
    }
    for(let i=0;i<ni;i+=3){
      const j=Math.floor(i/(6*n)),[,x,,z]=lower[j];
      const [a,b,c]=Array.from(I.slice(i,i+3),k=>new T.Vector3().fromArray(P,3*k));
      assert.ok(b.sub(a).cross(c.sub(a)).dot(new T.Vector3(a.x-x,0,a.z-z))>0);
    }
  }
});
