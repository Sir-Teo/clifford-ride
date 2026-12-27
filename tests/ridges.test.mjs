import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {setData,ground} from '../world.js';
import {gardenLook} from '../garden-lane.js';
import {ridgeRows,ridgeStep} from '../data/ridges.js';
import {outerHeights} from '../data/outer-heights.js';
import {coverBase64,coverCodes} from '../data/landcover.js';
import {outerDistricts} from '../outer-districts.js';
import {distantRidges,lowlandPlane,landCoverTexture} from '../ridges.js';
import data from '../data/world.json' with {type:'json'};

setData(data);
const sky={land:{value:landCoverTexture()},sd:{value:new T.Vector3()},rain:{value:0},star:{value:0}};
const scene=new T.Scene();
scene.fog=new T.FogExp2(0xb4cad6,.0005);
const hills=distantRidges(scene,sky);
const {index,attributes:{position:p,normal:n}}=hills.geometry;

test('one relief mesh shares the sky state without a second shadow pass',()=>{
  assert.equal(scene.children.length,1);
  assert.equal(hills.castShadow,false);
  assert.equal(hills.receiveShadow,false);
  assert.equal(hills.material.uniforms.haze.value,scene.fog.color);
  for(const [id,key] of [['lightDir','sd'],['rain','rain'],['night','star']])
    assert.equal(hills.material.uniforms[id],sky[key]);
  assert.ok(index.array instanceof Uint16Array);
  assert.ok(index.count/3<32000);
});

test('the outer grid keeps every source height outside the street DEM and shares seams',()=>{
  const [left,right,north,south]=data.box;
  const heights=new Map();
  for(const [row,start,...values] of ridgeRows){
    for(const [i,y] of values.entries()){
      const x=(i+start)*ridgeStep,z=row*ridgeStep,k=x+','+z;
      assert.ok(y>20&&Math.hypot(x,z)<=10500);
      assert.ok(x<left||x>right||z<north||z>south);
      assert.ok(!heights.has(k));
      heights.set(k,y);
    }
  }
  assert.equal(heights.size,12574);
  const seen=new Set();
  for(let i=0;i<p.count;i++){
    const k=p.getX(i)+','+p.getZ(i);
    assert.ok(!seen.has(k));
    seen.add(k);
    assert.ok(n.getY(i)>0);
    assert.equal(p.getY(i),heights.get(k)??9);
    heights.delete(k);
  }
  assert.equal(heights.size,0);
  // Every triangle covers one half-cell in projection, facing upwards.
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    const area=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
      (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
    assert.equal(area,ridgeStep*ridgeStep);
  }
});

test('the 175 m summit lies in the opening behind the school, west of the road',()=>{
  const v=gardenLook('#schoolside');
  const camera=new T.PerspectiveCamera(v.fov,4/3,1,9000);
  const reach=v.d*Math.cos(v.p),height=ground(v.x,v.z)+v.focus;
  camera.position.set(v.x+reach*Math.sin(v.yaw),height+v.d*Math.sin(v.p),v.z+reach*Math.cos(v.yaw));
  camera.lookAt(v.x,height,v.z);
  camera.updateMatrixWorld();
  const peak=new T.Vector3();
  let found=false;
  for(let i=0;i<p.count;i++){
    if(p.getX(i)!==-1845||p.getZ(i)!==5895)continue;
    peak.fromBufferAttribute(p,i);
    assert.equal(peak.y,175);
    assert.ok(Math.abs(peak.distanceTo(camera.position)-6825)<10);
    peak.project(camera);
    assert.ok(peak.z<1);
    // Screen position in the supplied 1280 by 960 view.
    assert.ok(Math.abs((peak.x+1)*640-914)<3);
    assert.ok(Math.abs((1-peak.y)*480-454)<3);
    found=true;
  }
  assert.ok(found);
});

test('the 40 m WorldCover cells keep north at the top and forest on both summits',()=>{
  const bytes=atob(coverBase64);
  assert.equal(bytes.length,512*512/2);
  const texture=sky.land.value;
  assert.equal(texture.flipY,false);
  assert.equal(texture.generateMipmaps,true);
  assert.equal(texture.image.width,512);
  assert.equal(texture.image.height,512);
  const counts={};
  for(let i=0;i<512*512;i++){
    const n=bytes.charCodeAt(i>>1),code=coverCodes[i%2?n&15:n>>4];
    counts[code]=(counts[code]??0)+1;
  }
  assert.deepEqual(counts,{10:70112,30:10031,40:20204,50:129595,60:6864,80:25334,90:4});
  const colour=(x,z)=>{
    const start=4*(Math.floor(256+z/40)*512+Math.floor(256+x/40));
    return [...texture.image.data.slice(start,start+4)];
  };
  for(const p of [[-1845,5895],[-2700,1935]])assert.deepEqual(colour(...p),colour(10220,-10220));
  assert.notDeepEqual(colour(-10220,-10220),colour(10220,-10220));
});

test('the ground under the relief, the hills and the outer blocks share one valley texture',()=>{
  const s=new T.Scene();
  s.fog=scene.fog;
  const plane=lowlandPlane(s,sky),districts=outerDistricts(s,sky);
  for(const mesh of [plane,...districts.children,hills]){
    const {uniforms}=mesh.material;
    assert.equal(uniforms.land,sky.land);
    assert.equal(uniforms.rain,sky.rain);
    assert.equal(uniforms.haze.value,s.fog.color);
    assert.equal(mesh.castShadow,false);
    assert.equal(mesh.receiveShadow,false);
  }
  assert.equal(plane.position.y,-3.5);
  assert.equal(plane.geometry.index.count,6);
  assert.ok(districts.children.length>1);
  for(const m of districts.children)assert.equal(m.geometry.index.count,30);
});

test('the outer blocks preserve the two GHSL fields and stay outside the playable streets',()=>{
  const bytes=Buffer.from(outerHeights,'base64');
  assert.equal(bytes.length,200*200*2);
  assert.deepEqual([...bytes.subarray(0,2)],[2,25]);
  assert.deepEqual([...bytes.subarray(-2)],[3,6]);
  const districts=outerDistricts(scene,sky);
  const [left,right,north,south]=data.box;
  const used=new Set();
  for(const {geometry:g} of districts.children){
    const a=g.attributes.cell;
    assert.equal(g.instanceCount,a.count);
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),z=a.getY(i),height=a.getZ(i),cover=a.getW(i);
      assert.ok(x+50<=left||x-50>=right||z+50<=north||z-50>=south);
      assert.ok(x*x+z*z<=9800**2);
      const index=2*((x+9950)/100+(z+9950)*2);
      assert.ok(Number.isInteger(index)&&!used.has(index));
      used.add(index);
      assert(g.boundingSphere.containsPoint(new T.Vector3(x-50,-3.6,z-50)));
      assert(g.boundingSphere.containsPoint(new T.Vector3(x+50,height+7,z+50)));
      assert.equal(height,bytes[index+1]/2);
      assert.ok(height>=2&&cover>0&&cover<=1);
      assert.ok(Math.abs(cover-Math.min(1,bytes[index]*.25/height))<1e-6);
    }
  }
  assert.equal(used.size,19118);
});
