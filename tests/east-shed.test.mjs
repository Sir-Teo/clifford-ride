import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {eastShed,shedRing} from '../east-shed.js';

W.setData(data);
W.prepRoads();
const boxes=[],walls=[];
eastShed({box:(...p)=>boxes.push(p),ground:W.ground,walls});

test('shed matches the 2025 blue and pale roof edges and stays off the mapped roads',()=>{
  const pixels=[[702,277],[818,321],[767,455],[651,411]];
  for(const [i,[x,z]] of shedRing.entries()){
    const [u,v]=pixels[i];
    assert.ok(Math.hypot(x-803.69-.27492*u,z+926.6-.27351*v)<.6);
    assert.ok(x<1035&&z< -800&&W.roadGap(x,z)>25);
  }
  for(const [,x,y,z,w,h,d,,...rot] of boxes){
    assert.ok([x,y,z,w,h,d,...rot].every(Number.isFinite));
    assert.ok(Math.min(w,h,d)>0&&x<1035&&z< -800);
  }
  const skins=boxes.filter(([m,,,,w,,d])=>m==='metal'&&w>15&&d>18);
  assert.equal(skins.length,3);
  assert.equal(skins[0][9],-skins[1][9]);
  assert.ok(skins[2][10]>0&&skins[2][7]!==skins[0][7]);
});

test('walls follow the hall and the seven separate bases without blocking the open bays',()=>{
  const bases=boxes.filter(([m,,,,w])=>m==='plain'&&w===.51);
  assert.equal(bases.length,7);
  assert.equal(walls.length,4*(1+bases.length));
  for(let i=0;i<walls.length;i+=4){
    const ring=walls.slice(i,i+4).map(p=>p.slice(0,2));
    ring.forEach((p,j)=>{
      assert.deepEqual(walls[i+j].slice(2),ring[(j+1)%4]);
      assert.ok(W.inside(shedRing,...p));
    });
    if(!i)continue;
    const [,x,y,z,,h]=bases[i/4-1];
    assert.ok(W.inside(ring,x,z));
    assert.ok(y<W.ground(x,z)&&y+h>W.ground(x,z));
  }
  assert.ok(Math.abs(bases[0][2]-bases.at(-1)[2])>1);
});
