import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {fitEqu,equPoint} from '../equ-site.js';
import {rowDoors} from '../equ-row.js';
import {drawTerraceFences,glazedVerge,terraceFences} from '../equ-gardens.js';

W.setData(data);

test('E区 ring bands meet the pickets between piers and keep the door openings clear',()=>{
  let total=0;
  for(const s of fitEqu(W.ground).filter(s=>s.side&&!glazedVerge(s))){
    const doors=rowDoors(s,W.ground),spans=terraceFences(s,doors);
    const walls=[],faces=[],rails=[];
    drawTerraceFences({ground:W.ground,walls,lin:W.lin,mats:{cquIron:true},
      box:(m,x,y,z,w,h)=>{if(m==='metal')rails.push(y+h/2)},
      buf(m){
        assert.equal(m,'cquIron');
        return {quad:(...args)=>faces.push(args)};
      }
    },s,doors);
    assert.equal(faces.length,spans.length*2);
    assert.equal(rails.length,spans.length);
    assert.equal(walls.length,spans.length);
    for(const [i,{l,r,d}] of spans.entries()){
      assert.deepEqual(walls[i],[...equPoint(s,l,d),...equPoint(s,r,d)]);
      const [a,b,c,e,,uv]=faces[2*i],[A,B,C,D,,UV]=faces[2*i+1];
      assert.deepEqual([e,c],[A,B]);
      assert.deepEqual([uv[3],uv[2]],UV.slice(0,2));
      const pairs=uv[1][0];
      assert.ok(pairs>0&&Number.isInteger(pairs));
      assert.equal(UV[2][0],pairs);
      const width=Math.hypot(a[0]-b[0],a[2]-b[2]);
      assert.ok(Math.abs(width-(r-l-.19))<1e-6);
      assert.ok(Math.abs((e[1]-a[1])*128/58-width/pairs)<1e-6);
      const bar=D[1]-(D[1]-A[1])*31.5/198;
      assert.ok(Math.abs(rails[i]-bar)<1e-6);
      assert.equal(C[1],D[1]);
      total++;
    }
  }
  assert.equal(total,234);
});
