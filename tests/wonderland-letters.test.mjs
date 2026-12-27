import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {wonderlandLetters,letterVerge} from '../wonderland-letters.js';
W.setData(data);
W.prepRoads();

test('18 separate extrusions face the two carriageways and stay behind the sidewalk',()=>{
  const letters=[],walls=[];
  const items=wonderlandLetters({...W,box(){},solid:(...a)=>walls.push(a),
    put(m,geo,matrix,tint){
      geo.applyMatrix4(matrix);
      geo.computeBoundingBox();
      const {position,normal}=geo.attributes;
      assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite));
      for(let i=0;i<position.count;i++)
        assert.ok(W.roadGap(position.getX(i),position.getZ(i))>2.1);
      const {min,max}=geo.boundingBox;
      assert.ok(max.y-min.y>1.94&&max.y-min.y<2.1);
      letters.push([min.x,tint,position.count]);
    }});
  assert.equal(letters.length,18);
  assert.equal(walls.length,1);
  assert.equal(new Set(letters.map(a=>a[1])).size,6);
  assert.ok(letters.slice(1).every(([x],i)=>x<letters[i][0]));
  assert.ok(letters.reduce((s,g)=>s+g[2],0)<9000);
  assert.ok(items.every(t=>W.roadGap(t.x,t.z)>4&&t.k<3));
  assert.deepEqual(wonderlandLetters({roads:[]}),[]);
});

test('lamp and trees retain their order without intersecting the letters',()=>{
  let n=0;
  for(const [a,b,k,c]of data.items){
    const t={x:a/10,z:b/10,k,s:c/100};
    letterVerge(t,W.roads[288]);
    if(t.x===a/10)continue;
    n++;
    assert.ok(W.roadGap(t.x,t.z)>1.56);
    assert.equal(k,t.k);
  }
  assert.equal(n,14);
});
