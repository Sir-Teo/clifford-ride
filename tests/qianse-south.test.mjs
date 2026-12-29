import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import {edgeVerge,sections,eastKerb} from '../qianse-edge.js';
import {southPaving,southOpening,southWalk,southBelt} from '../qianse-south.js';
import {parkPaving,parkLift} from '../park-walk.js';
import {cascadeFloor} from '../qianse-cascade.js';
import {seg} from '../navigation.js';

W.setData(data);
W.prepRoads();
const walls=[],pave=new W.Buf(),stone=new W.Buf(),boxes=[];
southWalk({ground:W.ground,walls,box:(...args)=>boxes.push(args),buf:m=>m==='pave'?pave:stone});

test('the diagonal entrance ends at the western edge of the shelter path',()=>{
  const [a,b]=southOpening;
  assert.ok(sections.some(([,end])=>end===a)&&sections.some(([start])=>start===b));
  assert.ok(!sections.some(([start,end])=>start<b&&end>a));
  for(const offset of [-.65,0,.65]){
    for(let i=0;i<=60;i++){
      const x=eastKerb(a)+4.08*i/60,z=(a+b)/2-4.08*.58*i/60+offset;
      assert.ok(parkPaving(x,z)&&walls.every(w=>seg(x,z,w.slice(0,2),w.slice(2))[0]>.5));
    }
  }
  for(let z=-83.8;z< -21.5;z+=.13)assert.ok(parkPaving(111.68,z));
  for(const x of [110.68,111.68,112.57])
    assert.ok(Math.abs(cascadeFloor(x,-21.5)-W.ground(x,-21.5)-parkLift(x,-21.5))<.09);
});

test('the flags follow the walkable surface, using the existing paving and tile batches',()=>{
  assert.ok(pave.ni>0&&stone.ni>0&&(pave.ni+stone.ni)/3+12*boxes.length<470);
  for(let i=0;i<pave.nv*3;i+=3){
    const [x,y,z]=pave.P.slice(i,i+3);
    assert.ok(Math.abs(y-W.ground(x,z)-parkLift(x,z))<.002,[x,y,z].join());
  }
});

test('no trunks or beds in the passage or through walk, seeded items keep their indices',()=>{
  const items=W.D.items.map(([x,z,k,s])=>({x:x/10,z:z/10,k,s:s/100})),slots=items.slice();
  edgeVerge(items);
  assert.ok(slots.every((t,i)=>t===items[i]));
  const extra=southBelt();
  assert.ok(extra.length<=36&&extra.every(t=>t.azimuth!=null&&t.stretch&&t.c));
  const garden=W.pts(data.areas[135][1]);
  for(const t of extra)assert.ok(W.inside(garden,t.x,t.z));
  for(const {x,z,k} of [...items,...extra])if(k<3)assert.ok(!southPaving(x,z),[x,z].join());
});
