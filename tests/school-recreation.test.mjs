import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../lib/three.module.min.js';
import {recreationWalk} from '../school-recreation.js';

for(const compact of [true,false])test('standing on the concert stage does not rebuild the dance studio, compact='+compact,()=>{
  const previous=globalThis.document,gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},
    {get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  try{
    const scene=new Scene(),hall=recreationWalk(scene,()=>30,compact);
    const {y}=hall.arrival(null,0,'stage'),studio='Dance · 舞蹈室';
    const update=(x,z,h=0)=>hall.update(x,z,y+1.62+h,0,0);
    update(275.61,-373.95);
    const original=scene.getObjectByName(studio);
    assert.ok(original);
    update(285.1,-363.7);
    assert.equal(original.children.length,0);
    // Checking the scene after update alone misses a mount immediately
    // followed by disposal. Observe every addition during the stage walk.
    const added=[];
    scene.addEventListener('childadded',({child})=>added.push(child.name));
    for(const x of [282.67,280.65,280.65,280.65,282.67])update(x,-358.5,hall.level(x,-358.5,y)-y);
    assert.ok(!added.includes(studio));
    update(275.61,-373.95);
    assert.equal(added.filter(name=>name===studio).length,1);
    assert.ok(scene.getObjectByName(studio));
    update(201,-373.95);
    assert.equal(scene.children.length,0);
  }finally{if(previous)globalThis.document=previous;else delete globalThis.document}
});
