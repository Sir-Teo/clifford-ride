import test from 'node:test';
import assert from 'node:assert/strict';
import {makeFitness,fitnessViews} from '../school-fitness.js';
import {makeSchoolRoom} from '../school-room.js';

for(const compact of [true,false])test('pulley close-up in the clear west aisle, compact='+compact,()=>{
  const saved=globalThis.document,gradient={addColorStop(){}};
  const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    const {scene,dispose,floors:[floor]}=makeSchoolRoom(makeFitness,compact);
    const meshes=scene.children.filter(o=>o.isMesh);
    const p=meshes.find(m=>m.material.isMeshPhongMaterial).geometry.attributes.position;
    const [x,,z]=fitnessViews[6];
    assert.ok(floor.safe(x,z));
    for(let t=.1;t<=4.5;t+=.08)assert.ok(floor.safe(-3.991,t));
    let wheels=0;
    for(let i=0;i<p.count;i++){
      if(Math.abs(p.getX(i)+2.66)<.03&&p.getY(i)>1.6&&p.getY(i)<2.08&&p.getZ(i)>2.966&&p.getZ(i)<3.684)wheels++;
    }
    assert.ok(wheels>1000);
    assert.ok(meshes.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<21000);
    dispose();
  }finally{if(saved)globalThis.document=saved;else delete globalThis.document}
});
