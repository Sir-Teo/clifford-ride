import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../lib/three.module.min.js';
import {merge} from '../models.js';

test('indexed batches preserve every transformed corner and material channel',()=>{
  const a=new T.BoxGeometry(),b=new T.PlaneGeometry().toNonIndexed();
  b.deleteAttribute('uv');
  const transform=new T.Matrix4().makeRotationZ(.72).scale(new T.Vector3(3,2,.4)).setPosition(2,7,-3);
  const parts=[[a,transform,'#abcd12'],[b,null],[a,null,'#ffeeaa']];
  const before=a.attributes.position.array.slice();
  const expected={position:[],normal:[],uv:[],color:[]};
  for(const [src,m,c] of parts){
    const g=src.index?src.toNonIndexed():src.clone();
    if(m)g.applyMatrix4(m);
    for(const k of ['position','normal','uv'])expected[k].push(...(g.attributes[k]?.array??new Float32Array(g.attributes.position.count*2)));
    const col=new T.Color(c??'#fff');
    for(let i=0;i<g.attributes.position.count;i++)expected.color.push(...col.toArray());
  }
  for(const indexed of [true,false]){
    const g=merge(parts,indexed);
    if(indexed)assert.ok(g.index.count>g.attributes.position.count);
    const result=indexed?g.toNonIndexed():g;
    for(const [key,values] of Object.entries(expected))
      assert.deepEqual(result.attributes[key].array,Float32Array.from(values));
  }
  assert.deepEqual(before,a.attributes.position.array);
});
