import assert from 'node:assert/strict';
import test from 'node:test';
import {Scene,Raycaster,Vector3,PerspectiveCamera} from '../lib/three.module.min.js';
import {teachingWalk,secondaryLayer} from '../school-teaching-walk.js';
import {names} from '../school-entries.js';
import {compass} from '../school-inside.js';
import {studyDoors,north,south} from '../school-secondary-hall.js';
import {highX as X,highZ,hallDepth} from '../secondary-stair.js';
import {campusLayout} from '../campus-layout.js';
import data from '../data/world.json' with {type:'json'};

const Z=highZ+hallDepth;
const point=(u,v)=>new Vector3(X-u,38.245,Z-v);
const title='Science gallery · 科创长廊';
function check(compact,run){
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  const scene=new Scene(),hall=teachingWalk(scene,()=>33,compact,secondaryLayer);
  try{run(scene,hall)}
  finally{
    hall.update(0,0,0,0,0);
    if(previous)globalThis.document=previous;else delete globalThis.document;
  }
}

const polygon=campusLayout(data).buildings[5776][4];
function within(x,z){
  let inBlock=false;
  for(let i=0,j=polygon.length-2;i<polygon.length;j=i,i+=2){
    const a=polygon[i]/10,b=polygon[i+1]/10,c=polygon[j]/10,d=polygon[j+1]/10;
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inBlock=!inBlock;
  }
  return inBlock;
}

for(const compact of [true,false]){
  test('The science gallery fits the mapped east wing and clears all four sills, compact='+compact,()=>check(compact,(scene,hall)=>{
    const visit=(u,v)=>hall.update(X-u,Z-v,38.245,0,0);
    visit(0,14);
    assert.equal(scene.getObjectByName(title),undefined);
    visit(6.63,-7.27);
    const back=new PerspectiveCamera(70,1.52,.04,100);
    back.position.copy(point(6.63,-7.27));
    back.lookAt(point(-2.4,-6.91));
    hall.enclosed(back);
    assert.ok(scene.getObjectByName(title)?.visible,'open view through both CA and gallery doors');
    back.lookAt(point(10,-7.27));
    hall.enclosed(back);
    assert.ok(!scene.getObjectByName(title).visible,'gallery hidden behind the lens');
    visit(0,-6.91);
    const gallery=scene.getObjectByName(title);
    assert.ok(gallery);
    const tris=gallery.children.reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(gallery.children.length<=6&&tris<6000,String(tris));
    const verify=group=>{
      group.updateMatrixWorld();
      const v=new Vector3();
      for(const mesh of group.children)if(mesh.isMesh){
        const pos=mesh.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
          if(!within(v.x,v.z))assert.fail(group.name+' outside footprint at '+[v.x,v.z]);
        }
      }
    };
    verify(gallery);
    const sight=(a,b)=>{
      scene.updateMatrixWorld(true);
      const ray=new Raycaster(a,b.clone().sub(a).normalize(),.02,a.distanceTo(b));
      ray.layers.set(secondaryLayer);
      const hits=ray.intersectObjects(scene.children,true);
      if(hits.length)assert.fail(hits[0].object.parent.name+' obstruction '+hits[0].point.toArray());
    };
    for(const d of studyDoors){
      const p=hall.arrival(null,0,d.id);
      hall.update(p.x,p.z,38.245,0,0);
      const room=hall.location(p);
      assert.equal(room.id,d.id);
      verify(scene.getObjectByName(room.labels.slice(0,2).join(' · ')));
      for(const delta of [-.34,.34]){
        const a=point(d.x+delta,d.z-.84),b=point(d.x+delta,d.z+.84);
        sight(a,b);sight(b,a);
      }
    }
    visit(-12.2,-7.69);
    const camera=new PerspectiveCamera(75,1.48,.05,50);
    camera.position.copy(point(-12.2,-7.69));
    camera.lookAt(point(-12.2,-5.18));
    hall.enclosed(camera);
    assert.ok(gallery.visible);
    assert.equal(scene.children.filter(g=>g.visible&&g.children.some(m=>m.isMesh&&m.visible)).length,1);
    for(let i=0;i<=420;i++){
      const x=-i*.05;
      visit(x,-6.91);
      assert.ok(hall.pass(X-x,Z+6.91),'aisle '+x);
      assert.ok(hall.pass(X-x,Z+6.91,38.245));
    }
    for(const v of [north-.84,south+.84])assert.equal(hall.pass(X+12.2,Z-v),false,'project table');
    visit(0,16);
    assert.equal(scene.getObjectByName(title),undefined);
  }));
  test('A view from the dining aisle keeps the opposite lab until the camera turns, compact='+compact,()=>check(compact,(scene,hall)=>{
    const lab=names('lab').slice(0,2).join(' · ');
    const camera=new PerspectiveCamera(65,1.5,.04,100);
    camera.position.copy(point(-18.82,-20));
    camera.lookAt(point(-17.1,north));
    const frame=()=>{
      hall.update(camera.position.x,camera.position.z,camera.position.y,0,0);
      hall.enclosed(camera);
      return scene.getObjectByName(lab);
    };
    const first=frame();
    assert.ok(first?.visible,'lab seen through both sills');
    let disposed=0;
    first.children[0].geometry.addEventListener('dispose',()=>disposed++);
    for(let i=0;i<4;i++)assert.ok(frame()===first,'reused the visible lab');
    assert.equal(disposed,0);
    camera.lookAt(point(-18.82,-28));
    frame();
    assert.equal(frame(),undefined);
    assert.equal(disposed,1);
  }));
  test('Compass from the Secondary camera positions clears both stair flights, compact='+compact,()=>check(compact,(_,hall)=>{
    let angle;
    const dial=new Proxy({rotate(a){angle=a}},{get:(o,k)=>o[k]??(()=>{})});
    for(const [id,shots] of Object.entries(hall.branches)){
      for(const [index,[x,,z,h]] of shots.entries()){
        // These three camera positions look down from over a desk.
        if(id==='lab'&&[2,3].includes(index)||id==='secondary'&&index===4)continue;
        const p={x,z,h:h*Math.PI/180,dx:0,dz:0};
        const path=new Set(),label=id+' '+(index+1);
        for(let i=0;i<1400;i++){
          hall.update(p.x,p.z,38.245,0,0);
          const room=hall.location(p);
          if(!room)break;
          if(i===0)assert.ok(hall.pass(p.x,p.z),label+' start');
          path.add(room.studies?'gallery':room.stairs?'stairs':room.id);
          compass(dial,room,false);
          p.h+=angle;
          p.dx=.056*Math.sin(p.h);p.dz=-.056*Math.cos(p.h);
          p.x+=p.dx;p.z+=p.dz;
          assert.ok(hall.pass(p.x,p.z),label+' blocked '+[p.x,p.z]);
        }
        assert.deepEqual([...path],[id,'gallery','high','stairs'],label);
        assert.ok(Math.abs(p.x-X)<.63&&p.z<highZ,label+' reaches the square');
      }
    }
  }));
}
