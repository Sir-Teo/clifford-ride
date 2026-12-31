import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {foyerDoors,doorstep,makeFoyer} from '../school-entries.js';

function build(compact){
  const prior=globalThis.document,words=[];
  const g=new Proxy({fillText(text){words.push(text)}},{get:(obj,k)=>obj[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{return {room:makeSchoolRoom(W=>makeFoyer(W,'sports'),compact),words}}
  finally{if(prior)globalThis.document=prior;else delete globalThis.document}
}

for(const compact of [true,false])test('Recreation Center kit and five clear routes, compact='+compact,()=>{
  const {room,words}=build(compact);
  const meshes=room.scene.children.filter(o=>o.isMesh);
  const sheets=meshes.map(o=>o.material.map?.image).filter(Boolean);
  try{
    assert.equal(meshes.length,6);
    assert.equal(sheets.length,2);
    assert.ok(sheets.some(image=>image.width===640&&image.height===608));
    for(const word of ['COUGARS','26','08','BADMINTON'])assert.ok(words.includes(word),word);
    const count=meshes.reduce((n,m)=>n+m.geometry.index.count/3,0);
    assert.ok(count<4700,String(count));
    // Sight through each neckline from both directions. The shoulder
    // straps sit below the hanger, and each hem folds out at the centre.
    for(let i=0;i<5;i++){
      const y=.96+i%2*.036,z=-5.386-.078*i;
      for(const side of [-1,1]){
        const hit=(x,h)=>new Raycaster(new Vector3(-1.87+x,y+h,z+side*.038),
          new Vector3(0,0,-side),0,.07).intersectObjects(meshes,false)[0]?.point.z;
        assert.equal(hit(0,.588),undefined);
        for(const s of [-1,1]){
          assert.ok(Math.abs(hit(s*.11,.588)-z)<.004);
          assert.ok(hit(0,.035)-hit(s*.17,.035)>.025);
        }
      }
    }
    // The ball rests in the middle pan. Check both outer seats from
    // above so that a flipped or missing triangle cannot expose the rail.
    const height=z=>new Raycaster(new Vector3(1.994,1,z),new Vector3(0,-1,0),0,.6)
      .intersectObjects(meshes,false)[0].point.y;
    for(const side of [-1,1]){
      const z=-5.03+side*.535;
      for(const [x,y,width] of [[1.95,.48,.237],[2.095,.72,.224]]){
        const ray=new Raycaster(new Vector3(x,y,z+side*.26),new Vector3(0,0,-side),0,.06);
        assert.ok(Math.abs(ray.intersectObjects(meshes,false)[0].distance-(.26-width))<.001);
      }
      assert.ok(Math.abs(height(z)-.482)<.001);
      assert.ok(height(z+.18)>height(z)+.014);
      assert.ok(height(z-.18)>height(z)+.014);
    }
    assert.ok(Math.abs(height(-5.03)-(.482+.212))<.005);
    const [floor]=room.floors;
    assert.equal(floor.safe(-1.87,-5.03),false,'kit rail');
    assert.equal(floor.safe(1.98,-5.03),false,'three-seat bench');
    for(const x of [-1.25,0,1.25]){
      for(let j=0;j<80;j++)assert.ok(floor.safe(x,-.91-.1*j),[x,j].join(','));
    }
    for(const d of foyerDoors('sports')){
      const p={x:0,z:-1.77};
      const walk=(x,z)=>{
        const dx=(x-p.x)/80,dz=(z-p.z)/80;
        for(let i=0;i<80;i++)floor.move(p,dx,dz);
      };
      // Walk along the central aisle, then approach the door across its mat.
      const a=doorstep(d,.49);
      walk(0,a.z);walk(a.x,a.z);
      assert.ok(Math.hypot(p.x-a.x,p.z-a.z)<.001,d.id);
      walk(0,a.z);walk(0,-.61);
      assert.ok(Math.hypot(p.x,p.z+.61)<.001,d.id+' return');
    }
  }finally{room.dispose()}
  for(const s of sheets)assert.equal(s.width*s.height,0);
});
