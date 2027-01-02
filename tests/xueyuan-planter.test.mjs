import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {Vector3} from '../lib/three.module.min.js';
import {xueyuanPlanter} from '../xueyuan-planter.js';

W.setData(data);
W.prepRoads();
const walls=[],faces=[];
xueyuanPlanter({...W,walls,mats:{bquTile:{}},buf:material=>({
  quad(a,b,c,d,n,uv,color){faces.push({material,q:[a,b,c,d],n,uv,color})}
})});

test('the rounded planter encloses the banyan between 学院路 and the turning lane',()=>{
  assert.ok(walls.length>8);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    assert.deepEqual([X,Z],walls[(i+1)%walls.length].slice(0,2));
    const d=Math.hypot(X-x,Z-z);
    for(const [a,b] of [[249.9,-572.2],[249.7,-569.3],[249.7,-574.3]]){
      assert.ok(((a-x)*(Z-z)-(b-z)*(X-x))/d>.3);
    }
  }
  for(const {q} of faces)for(const [x,,z] of q){
    assert.ok(W.roadGap(x,z)>1.3);
    assert.ok(x<251.6); // The turning lane starts at 251.8.
  }
});

test('mosaic and foliage follow the ground with outward-facing, non-degenerate triangles',()=>{
  const heights=new Set();
  for(const {material,q,n,uv,color} of faces){
    assert.ok([...q.flat(),...uv.flat(),...color].every(Number.isFinite));
    for(const [x,y,z] of q){
      const h=y-W.ground(x,z);
      if(material==='bquTile')heights.add(Math.round(h*10));
      else assert.ok(material==='hedge'&&h>.59&&h<1);
    }
    const [a,b,c,d]=q.map(p=>new Vector3(...p));
    for(const [p,r] of [[b,c],[c,d]]){
      assert.ok(p.clone().sub(a).cross(r.clone().sub(a)).dot(new Vector3(...n))>1e-5);
    }
  }
  assert.ok(Math.min(...heights)<=0&&Math.max(...heights)===6);
});
