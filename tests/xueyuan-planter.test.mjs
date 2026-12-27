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

test('the rounded planter encloses the mapped tree and two shrubs behind both pavements',()=>{
  assert.ok(walls.length>8);
  for(const [i,[x,z,X,Z]] of walls.entries()){
    assert.deepEqual([X,Z],walls[(i+1)%walls.length].slice(0,2));
    const d=Math.hypot(X-x,Z-z);
    for(const [a,b] of [[248.4,-583.3],[249.5,-583.2],[249.5,-578.9]]){
      assert.ok(((a-x)*(Z-z)-(b-z)*(X-x))/d>.3);
    }
  }
  const items=W.D.items.filter(([x,z,k])=>x>=2480&&x<=2501&&z>=-5837&&z<=-5781&&k<3);
  assert.deepEqual(items.map(v=>v.slice(0,3)),[[2484,-5833,0],[2495,-5832,2],[2495,-5789,2]]);
  for(const {q} of faces)for(const [x,,z] of q){
    assert.ok(W.roadGap(x,z)>2.1);
    assert.ok(x<250.1); // School fence at 250.5, garage ribs beyond.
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
