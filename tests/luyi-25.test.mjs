import test from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {fifteenAxis,fifteenEdge} from '../cuiyi-fifteen.js';
import {luyi25} from '../luyi-25.js';

W.setData(data);
W.prepRoads();
const p=W.pts(W.D.buildings[843][4]),before=structuredClone(p);
const mesh={},parts=[],solids=[],signs=[];
const {lo,top}=luyi25({ground:W.ground,lin:W.lin,buf:m=>mesh[m]??=new W.Buf(),
  box:(...a)=>parts.push(a),solid:(...a)=>solids.push(a),sign:(...a)=>signs.push(a)},p);

test('No. 25 keeps the mapped apartment footprint, four lit levels and low parapet',()=>{
  assert.deepEqual(p,before);
  assert.deepEqual(p,[[-87.4,-458.8],[-108.6,-458.8],[-108.6,-440.3],[-87.4,-440.3]]);
  const grades=p.map(([x,z])=>W.ground(x,z));
  assert.ok(lo>Math.max(...grades)&&parts[0][2]<Math.min(...grades));
  assert.ok(top-lo>13&&top-lo<13.5);
  for(const [,x,y,z,w,h,d] of parts){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
    assert.ok(y+h<=top+1e-6);
  }
  for(const b of Object.values(mesh))assert.ok(b.P.subarray(0,b.nv*3).every(Number.isFinite));
  const floors=new Set(),lights=new Set(),glass=mesh.dquPane;
  for(let i=0;i<glass.nv;i+=4){
    floors.add(Math.floor((glass.P[3*i+1]-lo)/3.1));
    lights.add(glass.C[4*i+3]);
  }
  assert.deepEqual([...floors],[0,1,2,3]);
  assert.ok(lights.size>=50&&mesh.rail.nv>=6*4);
  assert.ok(parts.length*12+Object.values(mesh).reduce((s,b)=>s+b.ni/3,0)<3200);
});

test('South door opens between piers, level treads connect to a graded path stopping at the kerb',()=>{
  assert.equal(signs.length,1);
  const [text,x,,z,rotation]=signs[0];
  assert.equal(text,'25');
  assert.equal(rotation,0);
  assert.ok(z> -440.3&&x===-98);
  assert.equal(solids.length,2);
  for(const [u,,w] of solids)assert.ok(Math.abs(x-u)-w/2>=.95);
  const stairs=parts.filter(a=>a[4]===2.84);
  assert.ok(stairs.length>=4);
  let edge=-440.3,level=lo;
  for(const [,,y,z,,h,d] of stairs){
    assert.ok(Math.abs(z-d/2-edge)<1e-5);
    edge=z+d/2;
    const next=y+h;
    assert.ok(level-next>=-1e-6&&level-next<.18);
    level=next;
  }
  const path=mesh.pave;
  assert.ok(Math.abs(path.P[2]-edge)<1e-4);
  let minGap=Infinity;
  for(let i=0;i<path.nv;i++){
    const [a,h,b]=path.P.subarray(3*i,3*i+3);
    assert.ok(Math.abs(h-W.ground(a,b)-.065)<1e-4);
    minGap=Math.min(minGap,fifteenAxis(a)-fifteenEdge(a)-b);
  }
  assert.ok(minGap>.04&&minGap<.12);
});

test('the west grille sits under the rainshelf with an opening through the planted border',()=>{
  const bars=parts.find(([m,x,,z,w,h])=>m==='metal'&&x< -108.8&&z===-449.55&&w===.068&&h===2.68);
  const rain=parts.find(([,x,,z,w])=>x< -109&&z===-449.55&&w===3.36);
  assert.ok(bars&&rain);
  assert.ok(rain[2]>bars[2]+bars[5]&&rain[1]<bars[1]);
  const shrubs=parts.filter(([m])=>m==='hedge');
  assert.equal(shrubs.length,8);
  for(const [,x,,z,,,d] of shrubs)assert.ok(x<rain[1]&&Math.abs(z-rain[3])-d/2>1.15);
});
