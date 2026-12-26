import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf,ground,prepRoads,rng,roadGap,setData} from '../world.js';
import {villas} from '../garden-lane.js';
import {entranceSpan,gardenFrontage} from '../garden-frontages.js';
import data from '../data/world.json' with {type:'json'};

setData(data);
prepRoads();
const neighbours=villas.filter(v=>v.plan).map(v=>{
  const boxes=[],cells={},sprays=[];
  const buf=m=>cells[m]??=new Buf();
  // Pot leaves are indexed strips. Only the hedge shoots use atlas quads.
  const leaves=buf('dquFoliage');
  leaves.quad=(...args)=>{
    sprays.push(args);
    Buf.prototype.quad.apply(leaves,args);
  };
  const box=(m,x,y,z,w,h,d,c,ry,rx,rz)=>boxes.push({m,x,y,z,w,h,d,c,rz});
  gardenFrontage({ground,buf,rng,box,walls:[]},v,()=>{});
  return {v,boxes,cells,sprays,...entranceSpan(v,rng)};
});

test('opal lights sit on matched pier caps and leave the original split gate clear',()=>{
  assert.equal(neighbours.length,11);
  const finishes=new Set();
  let pairs=0;
  for(const {v,boxes,cells,gate,half,plinth,course} of neighbours){
    const piers=boxes.filter(b=>b.m==='plain'&&b.h>1.5);
    assert.equal(piers.length,2);
    for(const b of piers)assert.ok(Math.abs(Math.abs(b.x-gate)-b.w/2-half)<1e-6);
    const courses=boxes.filter(b=>b.c===plinth&&b.w>1);
    assert.equal(courses.length,2);
    for(const b of courses)assert.ok(Math.abs(b.y+b.h-ground(b.x,b.z)-course)<1e-6);
    finishes.add(plinth);
    const glass=cells.gateGlobe;
    if(!glass)continue;
    pairs++;
    const bases=boxes.filter(b=>b.m==='metal'&&b.w===.15&&b.d===.15);
    assert.equal(bases.length,2);
    const sides=new Set();
    for(let i=0;i<glass.nv;i++){
      const [x,y,z]=glass.P.subarray(3*i,3*i+3);
      const base=bases.find(b=>Math.abs(b.x-x)<.14);
      assert.ok(base&&y>base.y&&y<base.y+.29,v.style);
      assert.ok(Math.abs(x-gate)>half&&Math.abs(z-v.edge)<.14);
      sides.add(Math.sign(x-gate));
    }
    assert.equal(sides.size,2);
    assert.ok(glass.ni/3<=300);
  }
  assert.equal(pairs,3);
  assert.equal(finishes.size,4);
});

test('flowering stems meet along their folds and all clipped hedges clear the route',()=>{
  const rows=new Set();
  let patches=0;
  for(const {v,cells,sprays,gate,half} of neighbours){
    const hedge=cells.hedge;
    for(let i=0;i<hedge.nv;i++){
      const [x,,z]=hedge.P.subarray(3*i,3*i+3);
      assert.ok(roadGap(x,z)>.65&&Math.abs(x-gate)>half+.6,v.style);
    }
    if(!sprays.length)continue;
    rows.add(v.front);
    patches++;
    assert.ok(sprays.length*2<=60);
    for(let i=0;i<sprays.length;i+=2){
      const a=sprays[i],b=sprays[i+1];
      for(const k of [0,3]){
        assert.deepEqual(a[k],b[k]);
        assert.deepEqual(a[5][k],b[5][k]);
      }
      assert.notDeepEqual(a[4],b[4]);
      for(const [x,y,z] of [...a.slice(0,4),...b.slice(0,4)]){
        assert.ok((v.edge-z)*v.front>0&&Math.abs(x-gate)>half+1);
        assert.ok(y-ground(x,z)<2.2);
      }
    }
  }
  assert.equal(patches,4);
  assert.equal(rows.size,2);
});
