import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeDining,diningViews} from '../school-dining.js';
import {walkingStart} from '../school-walk.js';

function build(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement(){
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
    return {getContext:()=>g,labels};
  }};
  try{return makeSchoolRoom(makeDining,compact)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false])test('sports day dining room, compact='+compact,()=>{
  const {floors,scene,dispose}=build(compact);
  try{
    const f=floors[0],meshes=scene.children.filter(o=>o.isMesh);
    assert.equal(diningViews.length,6);
    assert.ok(meshes.length<=9);
    assert.ok(meshes.reduce((s,m)=>s+m.geometry.index.count/3,0)<38000);
    const atlas=meshes.find(m=>m.material.map?.image.labels?.join('').includes('文明用餐'));
    assert.ok(atlas&&atlas.material.map.image.labels.includes('牛奶'));

    // Sightlines in the 852 × 480 frame at 03:42. The near table corner,
    // the first steel cup and a hanging blue fixture fall in distinct rows.
    const camera=new PerspectiveCamera(60,852/480,.035,91);
    function view(i){
      const [x,y,z,a,b,fov]=diningViews[i];
      camera.position.set(x,y,z);
      camera.rotation.set(b*Math.PI/180,-a*Math.PI/180,0,'YXZ');
      camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
    const hit=(u,v)=>{
      const ray=new Raycaster();
      ray.setFromCamera({x:u/426-1,y:1-v/240},camera);
      return ray.intersectObjects(meshes,false)[0];
    };
    view(0);
    const edge=new Vector3(4.52,.774,16.235).project(camera);
    assert.ok(Math.hypot(426*(1+edge.x)-248,240*(1-edge.y)-359)<22);
    const cup=hit(444,279).point;
    assert.ok(cup.y>.78&&cup.y<.92&&Math.abs(cup.z-15.455)<.065);
    assert.ok(hit(435,154).point.z<.26);
    assert.ok(hit(760,104).point.x>7.25);
    view(2);
    assert.equal(hit(294,259).object,atlas,'milk carton');
    view(3);
    const tap=hit(449,258).point;
    assert.ok(tap.x< -7&&Math.abs(tap.z-10.713)<.6);

    // Follow the actual floor grid from the south exit around both rows
    // of chairs. Wide cross aisles must connect the service and window sides.
    for(const v of diningViews){
      const start=walkingStart(floors,v);
      assert.deepEqual([start.x,start.z],[v[0],v[2]]);
    }
    const p={x:0,z:17.55};
    const go=(x,z)=>{
      const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.105);
      for(let i=steps;i;i--)f.move(p,(x-p.x)/i,(z-p.z)/i);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.002,'route to '+[x,z]);
    };
    const stop=i=>go(diningViews[i][0],diningViews[i][2]);
    stop(5);go(0,.72);go(-6.31,.72);stop(4);
    go(-6.31,8.98);stop(3);go(6.082,8.98);stop(1);stop(2);
    go(6.01,17.43);stop(0);go(0,17.43);go(0,17.55);
    for(const x of [-4.92,-2.38,2.38,4.92])for(const z of [3.28,12.97]){
      for(const s of [-1,0,1])assert.ok(!f.safe(x+.58*s,z));
    }
    assert.ok(!f.safe(-7.39,10.72)&&!f.safe(-7,4.32));
  }finally{dispose()}
});
