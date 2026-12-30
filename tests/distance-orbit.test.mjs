import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {distantTrees} from '../distance.js';
import {streetVisibility} from '../instance-view.js';

test('low orbit retains offscreen casters and updates when only the sun moves',()=>{
  const scene=new T.Scene(),a=[30,200,480].map(x=>({x,z:30}));
  const trees=distantTrees(scene,{n:a.length,a,
    m:a.flatMap(({x,z})=>new T.Matrix4().makeTranslation(x,0,z).elements),
    c:a.flatMap(({x})=>[x,0,0])},[new T.BoxGeometry(2,5,2),new T.MeshStandardMaterial()]);
  const [mesh]=scene.children,pass=streetVisibility([],[trees]);
  const slice=x=>new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().makeOrthographic(x-10,x+10,50,-50,-100,100));
  const xs=()=>Array.from({length:mesh.visible?mesh.count:0},(_,i)=>mesh.instanceColor.getX(i));
  trees(0,0,'low',0,Infinity,true);
  pass.update(slice(30),slice(480));
  assert.deepEqual(xs(),[30,480]);
  pass.update(slice(30),slice(200));
  assert.deepEqual(xs(),[30,200]);
  pass.update(slice(200),slice(200));
  assert.deepEqual(xs(),[200]);
  pass.update(slice(-500),slice(-100));
  assert.deepEqual(xs(),[]);
  trees(0,0,'air',0,Infinity,true);
  assert.deepEqual(xs(),[30,200,480]);
  trees(0,0,'ride',0,1000,true);
  pass.reset();
  pass.update(slice(30),slice(480));
  assert.deepEqual(xs(),[30]);
});
