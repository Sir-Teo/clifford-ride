import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeAlumni,makeFarAlumni} from '../school-stage.js';
import {seats} from '../school-assembly.js';

function props(compact){
  const before=globalThis.document,gradient={addColorStop(){}};
  globalThis.document={createElement:()=>{
    const labels=[];
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      fillText:text=>labels.push(text)},{get:(o,k)=>o[k]??(()=>{})});
    return {labels,getContext:()=>g};
  }};
  try{return makeSchoolRoom(makeAlumni,compact)}
  finally{if(before)globalThis.document=before;else delete globalThis.document}
}

for(const compact of [true,false]){
  test('folded place cards and capped bottles at each assembly seat, compact='+compact,()=>{
    const room=props(compact);
    try{
      const meshes=room.scene.children.filter(o=>o.isMesh);
      const cards=meshes.find(o=>o.material.map?.image.labels.includes('Alumni'));
      assert.deepEqual(cards.material.map.image.labels,['校友代表','Alumni']);
      const ray=new Raycaster();
      for(let i=-5;i<=5;i++){
        const x=i*.756;
        for(const d of [-1,1]){
          ray.set(new Vector3(x,1.7705,15.57+.28*d),new Vector3(0,0,-d));
          const hit=ray.intersectObjects(meshes,false)[0];
          assert.equal(hit.object,cards);
          assert.ok(Math.abs(hit.point.z-15.57-.0215*d)<.001);
        }
        ray.set(new Vector3(x-.205,2.22,15.495),new Vector3(0,-1,0));
        assert.ok(Math.abs(ray.intersectObjects(meshes,false)[0].point.y-1.905)<.001);
      }
      const triangles=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
      const pixels=meshes.reduce((n,m)=>{
        const img=m.material.map?.image;
        return n+(img?img.width*img.height:0);
      },0);
      assert.ok(triangles<(compact?14500:18000));
      assert.ok(meshes.length<=8&&pixels<=(compact?877312:1989632));
    }finally{room.dispose()}
  });

  test('the 84 blue chairs retain four feet, open handholds and a clear aisle, compact='+compact,()=>{
    const room=makeSchoolRoom(W=>{
      W.plane('plain',0,0,24,17,12);
      seats(W);
    },compact);
    try{
      const [floor]=room.floors;
      const meshes=room.scene.children.filter(o=>o.isMesh);
      const ray=new Raycaster(),view=(x,y,z)=>{
        ray.set(new Vector3(x,y,z+.4),new Vector3(0,0,-1));
        return ray.intersectObjects(meshes,false);
      };
      for(const s of [-1,1])for(let j=0;j<6;j++){
        const z=21.884+.924*j;
        for(let i=0;i<7;i++){
          const x=s*(1.643+.562*i);
          assert.ok(!floor.safe(x,z));
          ray.far=.37;
          assert.equal(view(x,.736,z).length,0);
          const lip=view(x+.09,.424,z);
          assert.equal(lip.length,1);
          assert.ok(Math.abs(lip[0].point.z-z-.221)<.00001);
          for(const y of [.655,.81])assert.ok(view(x,y,z).length);
          ray.far=.7;
          for(const d of [-1,1])assert.equal(view(x+.183*d,.211,z).length,2);
        }
        for(const x of [0,.92,5.91])assert.ok(floor.safe(s*x,z));
      }
      const [mesh]=meshes;
      assert.equal(meshes.length,1);
      assert.ok(mesh.geometry.index.count/3<(compact?10000:12400));
      assert.ok(mesh.geometry.attributes.position.count<(compact?17600:20000));
    }finally{room.dispose()}
  });

  test('the far assembly reuses both screens with a single untextured batch, compact='+compact,()=>{
    const near=props(compact),far=makeSchoolRoom(makeFarAlumni,compact,[]);
    try{
      const distant=far.scene.children.filter(o=>o.isMesh);
      assert.equal(distant.length,1);
      const [{geometry:g,material:m}]=distant;
      assert.ok(g.index.count/3<1000&&!m.map);
      const screens=near.scene.children.filter(o=>o.material?.map?.image.width>500);
      assert.equal(screens.length,2);
      const ray=new Raycaster();
      // Look from the back of the court and both touchlines.
      for(const x of [-14,0,14])for(const o of screens){
        const at=o.geometry.boundingBox.getCenter(new Vector3());
        const eye=new Vector3(x,1.62,34);
        ray.set(eye,at.sub(eye).normalize());
        assert.equal(ray.intersectObjects([...screens,...distant],false)[0].object,o);
      }
      // Apron, pots, water, curtains and the dark ceiling inset occupy
      // the same planes in both models as the viewer moves up the aisle.
      const objects=near.scene.children.filter(o=>o.isMesh);
      for(const [x,y,depth] of [[0,.625,17.11],[.02,1.137,16.742],[-.205,1.88,15.495],
        [-1.75,5.25,15.282],[.969,5.72,15.389]]){
        ray.set(new Vector3(x,y,34),new Vector3(0,0,-1));
        for(const meshes of [objects,distant]){
          const p=ray.intersectObjects(meshes,false)[0].point;
          assert.ok(Math.abs(p.z-depth)<.155,[x,y,p.z]);
        }
      }
      ray.set(new Vector3(.287,4,17.3),new Vector3(0,1,0));
      for(const meshes of [objects,distant]){
        const p=ray.intersectObjects(meshes,false)[0].point;
        assert.ok(Math.abs(p.y-6.59)<.01);
      }
    }finally{near.dispose();far.dispose()}
  });
}
