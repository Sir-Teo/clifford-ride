import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.module.min.js';
import {spatialHash} from '../navigation.js';
import {coverRoads,coverCount} from '../ground-cover.js';

test('cover includes all possible kerb and villa margins in a patch, even at negative grid boundaries',()=>{
  for(const c of [-26,-22,-2,2,22,26]){
    const index=spatialHash(24);
    const edge=(i,d)=>{
      const a=c+2+(2+d)/Math.SQRT2;
      const road=[[a,a],[a+5,a+5],{i,w:4}];
      index.put(c,c,c,c,road);
      return road;
    };
    const a=edge(1,2.15),b=edge(649,3.45);
    edge(1,2.2);edge(649,3.5);
    for(const u of [-2,1.99999])for(const v of [-2,1.99999])
      assert.equal(index.get(c+u,c+v),index.get(c,c));
    assert.deepEqual(coverRoads(index,c,c),[a,b]);
    assert.deepEqual(coverRoads(index,c+24,c+24),[]);
  }
});
test('only the latest live colour and matrix prefixes need uploading',()=>{
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),12);
  m.setColorAt(0,new T.Color());
  for(const n of [12,4,0,2,9]){
    const v=m.instanceMatrix.version;
    coverCount(m,n);
    assert.equal(m.count,n);
    assert.equal(m.instanceMatrix.version,v+Number(n>0));
    if(n)for(const b of [m.instanceColor,m.instanceMatrix])
      assert.deepEqual(b.updateRanges,[{start:0,count:n*b.itemSize}]);
  }
});
