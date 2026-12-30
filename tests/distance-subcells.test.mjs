import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {distantTrees} from '../distance.js';

test('all 64 distant tree cells select independently and survive full mask invalidation',()=>{
  const scene=new T.Scene(),shape=new T.BoxGeometry(2,5,2);
  const a=Array.from({length:64},(_,i)=>({x:30+(i%8)*78,z:30+(i>>3)*78}));
  const select=distantTrees(scene,{n:a.length,a,
    m:a.flatMap(({x,z})=>new T.Matrix4().makeTranslation(x,0,z).elements),
    c:a.flatMap((_,i)=>[i,0,0])},[shape,new T.MeshStandardMaterial()]);
  const [mesh]=scene.children,all={intersectsBox:()=>true};
  const ids=()=>Array.from({length:mesh.visible?mesh.count:0},(_,i)=>mesh.instanceColor.getX(i));
  select(0,0,'ride',0,1000,true);
  for(const [i,{x,z}] of a.entries()){
    select.cull({intersectsBox:b=>b.containsPoint(new T.Vector3(x,0,z))});
    assert.deepEqual(ids(),[i]);
  }
  select.cull(all);
  assert.deepEqual(ids(),a.map((_,i)=>i));
  // All bits set in a full tile is -1. Changing the near distance must
  // still remove the first tree even though every cell faces the camera.
  select(0,0,'ride',50,1000,true);
  select.cull(all);
  assert.deepEqual(ids(),a.slice(1).map((_,i)=>i+1));
  select(0,0,'air',50);
  assert.equal(mesh.count,64);
});
