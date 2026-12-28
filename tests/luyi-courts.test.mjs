import assert from 'node:assert/strict';
import test from 'node:test';
import * as W from '../world.js';
import data from '../data/world.json' with {type:'json'};
import roofs from '../data/compact.json' with {type:'json'};
import {compactLuyi} from '../luyi-compact.js';
import {luyiSiteIndex} from '../luyi-site.js';
import {tenthCourt,tenthGardens,tenthLane} from '../luyi-courts.js';

W.setData(data);
W.prepRoads();
const plans=Array.from(luyiSiteIndex(W.D,W).values());
const gates=rows=>Array.from(rows,l=>tenthCourt(l,W.ground)).filter(Boolean).sort((a,b)=>a.x-b.x);
const doors=gates(plans);

test('both renderers place forty gates along 十街 and keep the arch over each approach',()=>{
  assert.equal(doors.length,40);
  assert.deepEqual(gates(compactLuyi(roofs,W).houses.values()),doors);
  assert.equal(doors.filter(d=>d.north).length,20);
  for(const {x,y,z,north,e,left,right} of doors){
    assert.ok(x>=left&&x<=right);
    if(north){
      assert.ok(Math.abs(y-W.ground(x,z)-.056)<.001);
      assert.ok(z-e.z>4&&z-e.z<9);
    }else assert.equal(y,e.y);
  }
});

test('the planted screens, lanterns and two discs clear the lane',()=>{
  const mats={},cells={},walls=[],signs=[];
  const box=(m,x,y,z,w,h,d)=>{
    assert.ok(w>0&&h>0&&d>0&&Number.isFinite(y));
    for(const a of [x-w/2,x+w/2])for(const b of [z-d/2,z+d/2])assert.ok(W.roadGap(a,b)>.05,[a,b,m].join());
  };
  const plants=tenthGardens({...W,mats,box,cyl:()=>{},buf:k=>cells[k]??=new W.Buf(),
    sign:(...args)=>signs.push(args),solid:(...args)=>walls.push(args)},plans);
  assert.equal(signs.length,2);
  assert.ok(plants.length>75&&mats.courtScreen.transparent);
  assert.ok(cells.courtScreen.nv>800);
  for(const [x,z,w,d] of walls)for(const gate of doors){
    if(Math.abs(gate.z-z)>d/2+.08)continue;
    assert.ok(Math.abs(gate.x-x)-w/2>.65,[x,z,gate.x].join());
  }
});

test('the south kerb has thirteen vehicles and five scooters with room to ride both ways',()=>{
  const row=tenthLane();
  assert.equal(row.filter(q=>q.k===4).length,13);
  assert.equal(row.filter(q=>q.k===5).length,5);
  for(const {x,z,k} of row){
    const dz=Math.abs(z-(-213.4+(x+129.2)*.8/227.6));
    if(k===0){assert.ok(dz>3);continue}
    assert.ok(dz>1.5&&dz<2.25);
    if(k===4){
      for(const gate of doors.filter(d=>!d.north))assert.ok(Math.abs(gate.x-x)>3.3);
      for(const t of row)if(t.k===4&&t.x!==x)assert.ok(Math.abs(t.x-x)>5.4);
    }
  }
});
