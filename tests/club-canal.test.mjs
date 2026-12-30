import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,inside,lin} from '../world.js';
import {clubPool} from '../club-pool.js';
import {walkTop} from '../club-water.js';

function build(compact){
  const cells={},mats={},signs=[];
  clubPool({compact,buf:k=>cells[k]??=new Buf(),lin,mats,walls:[],sign:(...s)=>signs.push(s),
    cyl(){},beam(){},box(){},ball(){}});
  return {cells,mats,labels:signs.filter(([,x])=>x>760&&x<768).map(s=>s.slice(0,7))};
}

test('both terraces have a real escalator opening and the same entrance signs',()=>{
  const detailed=build(false),mobile=build(true);
  assert.deepEqual(mobile.labels,detailed.labels);
  assert.ok(mobile.labels.some(([s])=>s.includes('通往地铁站')));
  assert.ok(mobile.mats.clubGlass.transparent&&!mobile.mats.clubGlass.depthWrite);
  for(const b of [mobile.cells.plain,detailed.cells.clubPavers]){
    const paving=[];
    for(let i=0;i<b.ni;i+=3){
      const p=Array.from(b.I.subarray(i,i+3),j=>b.P.subarray(3*j,3*j+3));
      if(p.every(v=>Math.abs(v[1]-walkTop)<.001))paving.push(p.map(([x,,z])=>[x,z]));
    }
    for(const z of [-835.7,-830,-825.3])for(const x of [761.49,761.58,764,766.45,766.52])
      assert.equal(paving.some(p=>inside(p,x,z)),x<761.53||x>766.47,[x,z].join());
  }
  const {clubGlass,metal,white}=mobile.cells;
  assert.equal(clubGlass.ni/3,14,'two sides, rear and four descending guards');
  const has=(b,x,y,z)=>{
    for(let i=0;i<b.nv;i++)
      if(Math.hypot(b.P[i*3]-x,b.P[i*3+1]-y,b.P[i*3+2]-z)<.001)return true;
    return false;
  };
  for(const s of [-1,1]){
    assert.ok(has(clubGlass,764+s*2.67,walkTop+.48,-823.43));
    assert.ok(has(clubGlass,764+s*3.04,42.32,-823.43));
    assert.ok(has(white,764+s*3.32,42.8,-822.795));
    for(const d of [-1,1]){
      const x=764+s*1.18+d*1.04;
      assert.ok(has(metal,x,walkTop,-825.24)&&has(metal,x,33.76,-834.31));
      assert.ok(has(clubGlass,x,walkTop+.96,-825.24)&&has(clubGlass,x,34.72,-834.31));
    }
  }
});
