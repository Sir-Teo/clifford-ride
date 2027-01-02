import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {villas} from '../garden-lane.js';
import {gables,villaGables} from '../villa-gables.js';
import {villaGarages} from '../villa-garages.js';

W.setData(data);W.prepRoads();
const ends=villas.filter(v=>v.road);

test('every end house over 学院路 from 十七街 on has its own openings',()=>{
  assert.deepEqual(ends.map(v=>v.row),Object.keys(gables).map(Number));
  for(const v of ends)for(const [k,o,y,w=.72] of gables[v.row]){
    assert.ok(Math.abs(o)+(k==='p'?.1:w/2)<v.depth/2-.1,v.row+k+o);
    // A detached house has only two floors on the street side.
    if(v.width<15&&(k==='p'||y>6))assert.ok(v.front*o<.45,v.row+k+o);
  }
});

test('openings lie on the outer face and stay light',()=>{
  for(const compact of [true,false]){
    let tris=0;
    villaGables({...W,compact,buf:()=>({quad(...q){
      tris+=2;
      assert.ok(q.slice(0,4).flat().every(Number.isFinite));
      assert.ok(ends.some(v=>q[0][0]>v.x+v.width/2-.13&&q[0][0]<v.x+v.width/2+.4));
    }}),box(m,...b){tris+=12;assert.ok(b.slice(0,6).every(Number.isFinite)&&b.slice(3,6).every(s=>s>0))}});
    assert.ok(tris<2400,String(tris));
  }
});

test('garages and ground-floor rooms of the side yards never overlap',()=>{
  const rows=[...villaGarages].sort((a,b)=>a[0]-b[0]);
  rows.forEach(([a,b],i)=>assert.ok(b>a&&(!i||a>=rows[i-1][1]-.001)));
});
